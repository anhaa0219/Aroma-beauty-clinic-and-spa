// Server-only: QPay payment flow for online bookings and shop orders (orderId PRD-...)
//   booking (AwaitingPayment, slot held) → invoice → customer pays → Pending + paid → eBarimt issued
import { after } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import {
  sendBookingCustomerEmail,
  sendBookingSalonEmails,
  sendProductOrderCustomerEmail,
  sendProductOrderSalonEmails,
} from '@/lib/bookingEmails';
import Booking from '@/models/Booking';
import ProductOrder from '@/models/ProductOrder';
import { cancelInvoice, createEbarimt, createInvoice, findPaidPayment, isQpaySandbox } from '@/lib/qpay';
import { giftExpiry } from '@/lib/gift';
import { paymentToken, safeEqual } from '@/lib/session';
import { takeFromStock } from '@/lib/shopService';

// Shop orders share the payment fields and statuses of bookings
const isShopOrder = (orderId) => orderId.startsWith('PRD-');
const modelFor = (orderId) => (isShopOrder(orderId) ? ProductOrder : Booking);

const fail = (status, error) => ({ status, body: { success: false, error } });

// What the customer's browser may see about its booking (no admin note, no internal ids)
export const publicBooking = (b) => ({
  orderId: b.orderId,
  customerName: b.customerName,
  customerEmail: b.customerEmail,
  items: b.items,
  people: b.people,
  serviceName: b.serviceName,
  summary: b.summary,
  delivery: b.delivery,
  gift: b.gift && {
    to: b.gift.to,
    message: b.gift.message,
    amount: b.gift.amount,
    expiresAt: b.gift.expiresAt,
    ...(b.payment?.status === 'paid' && { code: b.gift.code }),
  },
  date: b.date,
  time: b.time,
  endTime: b.endTime,
  durationMinutes: b.durationMinutes,
  price: b.price,
  status: b.status,
  holdUntil: b.holdUntil,
  payment: b.payment && {
    status: b.payment.status,
    paidAt: b.payment.paidAt,
    simulated: b.payment.simulated,
  },
  ebarimt: b.ebarimt && {
    type: b.ebarimt.type,
    register: b.ebarimt.register,
    status: b.ebarimt.status,
    qrData: b.ebarimt.qrData,
    lottery: b.ebarimt.lottery,
  },
});

const validToken = (orderId, token) =>
  typeof orderId === 'string' && typeof token === 'string' && safeEqual(token, paymentToken(orderId));

// Absolute URL QPay calls when the invoice is paid (must be reachable from the internet)
function callbackUrl(orderId) {
  const site = (process.env.SITE_URL || 'https://aromaspa.mn').replace(/\/$/, '');
  return `${site}/api/payments/qpay/callback?orderId=${encodeURIComponent(orderId)}&token=${paymentToken(orderId)}`;
}

/**
 * The QR/bank links for a booking's invoice (created once, then reused).
 */
export async function getOrCreateInvoice({ orderId, token }) {
  if (!validToken(orderId, token)) return fail(404, 'Захиалга олдсонгүй');
  await connectToDatabase();
  let booking = await modelFor(orderId).findOne({ orderId }).lean();
  if (!booking?.payment) return fail(404, 'Захиалга олдсонгүй');

  if (booking.payment.status === 'paid') return { status: 200, body: { success: true, paid: true, booking: publicBooking(booking) } };
  if (booking.status !== 'AwaitingPayment' || new Date(booking.holdUntil) <= new Date()) {
    return fail(410, 'Төлбөр төлөх хугацаа дууссан. Дахин захиална уу.');
  }

  if (!booking.payment.invoiceId) {
    const invoice = await createInvoice({
      orderId,
      amount: booking.price,
      description: `Aroma Spa ${orderId}: ${booking.summary || booking.serviceName}`,
      callbackUrl: callbackUrl(orderId),
      lines: [
        ...(booking.items || []).map((l) => ({ description: l.name || l.serviceName, quantity: l.quantity, unitPrice: l.price, taxCode: l.taxCode, kind: !isShopOrder(orderId) ? 'treatment' : booking.gift ? 'gift' : 'product' })),
        ...(booking.delivery?.fee ? [{ description: 'Хүргэлт', quantity: 1, unitPrice: booking.delivery.fee, kind: 'delivery' }] : []),
      ],
      taxCustomer: booking.ebarimt?.type === 'COMPANY' ? booking.ebarimt.register : undefined,
    });
    // Only the first request stores its invoice; a parallel duplicate is cancelled
    booking = await modelFor(orderId).findOneAndUpdate(
      { orderId, 'payment.invoiceId': { $exists: false } },
      {
        $set: {
          'payment.invoiceId': invoice.invoiceId,
          'payment.qrText': invoice.qrText,
          'payment.shortUrl': invoice.shortUrl,
          'payment.urls': invoice.urls,
        },
      },
      { returnDocument: 'after' }
    ).lean();
    if (!booking) {
      cancelInvoice(invoice.invoiceId).catch(() => {});
      booking = await modelFor(orderId).findOne({ orderId }).lean();
    }
  }

  return {
    status: 200,
    body: {
      success: true,
      paid: false,
      holdUntil: booking.holdUntil,
      amount: booking.price,
      qrText: booking.payment.qrText,
      shortUrl: booking.payment.shortUrl,
      urls: booking.payment.urls || [],
      canSimulate: process.env.NODE_ENV !== 'production' && isQpaySandbox(),
    },
  };
}

// QPay asks merchants to verify payments after their callback, not by constant polling.
// The browser polls OUR server every few seconds (a cheap DB read); QPay itself is asked only
//   - when its callback arrives, or the hold runs out (always),
//   - when the customer presses "Төлбөр шалгах" (at most every 5 s),
//   - as a safety net in case the callback is lost (at most every 30 s).
const FORCED_CHECK_GAP_MS = 5_000;
const SAFETY_CHECK_GAP_MS = 30_000;

// Claims the right to call QPay now (atomic, so parallel requests don't all hit QPay)
async function claimQpayCheck(orderId, gapMs) {
  const now = new Date();
  const claimed = await modelFor(orderId).updateOne(
    {
      orderId,
      $or: [{ 'payment.checkedAt': { $exists: false } }, { 'payment.checkedAt': { $lte: new Date(now - gapMs) } }],
    },
    { $set: { 'payment.checkedAt': now } }
  );
  return claimed.modifiedCount === 1;
}

/**
 * Is the booking's invoice paid? If so, confirm the booking and issue the eBarimt.
 * source: 'callback' (QPay told us) | 'manual' (customer pressed check) | 'poll' (browser background)
 */
export async function settlePayment({ orderId, token, simulate = false, source = 'callback' }) {
  if (!validToken(orderId, token)) return fail(404, 'Захиалга олдсонгүй');
  await connectToDatabase();
  let booking = await modelFor(orderId).findOne({ orderId }).lean();
  if (!booking?.payment) return fail(404, 'Захиалга олдсонгүй');

  if (booking.payment.status !== 'paid' && booking.payment.invoiceId) {
    let paid = null;
    if (simulate) {
      if (process.env.NODE_ENV === 'production' || !isQpaySandbox()) return fail(403, 'Not allowed');
      paid = { paymentId: `SANDBOX-${Date.now()}`, amount: booking.price, paidAt: new Date(), simulated: true };
    } else {
      const holdOver = new Date(booking.holdUntil) <= new Date();
      const askQpay =
        source === 'callback' ||
        holdOver ||
        (await claimQpayCheck(orderId, source === 'manual' ? FORCED_CHECK_GAP_MS : SAFETY_CHECK_GAP_MS));
      if (askQpay) paid = await findPaidPayment(booking.payment.invoiceId);
    }

    if (paid && paid.amount >= booking.price) {
      const late = new Date(booking.holdUntil) <= new Date();
      // Atomic: only one of (polling, callback) flips it to paid
      const updated = await modelFor(orderId).findOneAndUpdate(
        { orderId, 'payment.status': 'unpaid' },
        {
          $set: {
            // The customer paid, so the booking stands even if the hold ran out (flagged for the admin)
            ...(['AwaitingPayment', 'Expired'].includes(booking.status) && { status: 'Pending' }),
            'payment.status': 'paid',
            'payment.paymentId': paid.paymentId,
            'payment.paidAmount': paid.amount,
            'payment.paidAt': paid.paidAt ? new Date(paid.paidAt) : new Date(),
            ...(booking.gift && { 'gift.expiresAt': giftExpiry(paid.paidAt || new Date(), booking.gift.months) }),
            ...(late && { 'payment.paidLate': true }),
            ...(paid.simulated && { 'payment.simulated': true }),
            // Claimed together with the payment, so nobody else asks for the same receipt
            ...(booking.ebarimt && !paid.simulated && claimReceipt()),
          },
          $unset: { holdUntil: 1 },
        },
        { returnDocument: 'after' }
      ).lean();
      if (updated) {
        booking = updated;
        if (isShopOrder(orderId)) await takeFromStock(updated).catch((e) => console.error('Stock update error:', orderId, e));
        if (booking.ebarimt?.status === 'issuing') booking = await requestEbarimt(booking);
        const settled = booking;
        // Once per order, without delaying the customer
        after(() => afterPayment(settled).catch((e) => console.error('After payment error:', orderId, e)));
      }
      else booking = await modelFor(orderId).findOne({ orderId }).lean();
    }
  }

  if (booking.payment.status === 'paid') {
    // The success page keeps asking until the receipt is there
    if (receiptPending(booking)) after(() => retryEbarimts().catch((e) => console.error('eBarimt retry error:', e)));
    return { status: 200, body: { success: true, paid: true, booking: publicBooking(booking) } };
  }

  // Unpaid and the hold ran out → release the slot
  if (booking.status === 'AwaitingPayment' && new Date(booking.holdUntil) <= new Date()) {
    booking = await expireBooking(booking);
  }
  return {
    status: 200,
    body: { success: true, paid: false, expired: booking.status === 'Expired', booking: publicBooking(booking) },
  };
}

// Asks QPay for the tax receipt of a paid order whose ebarimt.status we just set to 'issuing'
async function requestEbarimt(booking) {
  const { orderId, ebarimt: e } = booking;
  let update;
  try {
    const receipt = await createEbarimt({
      paymentId: booking.payment.paymentId,
      receiverType: e.type,
      receiver: e.type === 'COMPANY' ? e.register : booking.customerPhone,
    });
    update = {
      $set: {
        'ebarimt.status': 'issued',
        'ebarimt.receiptId': receipt.id,
        'ebarimt.qrData': receipt.qrData,
        'ebarimt.lottery': receipt.lottery,
        'ebarimt.issuedAt': new Date(),
      },
      $unset: { 'ebarimt.error': 1 },
    };
  } catch (error) {
    console.error('eBarimt error:', orderId, error);
    const message = String(error.message).slice(0, 300);
    update = {
      $set: {
        'ebarimt.status': 'failed',
        'ebarimt.error': message,
        'ebarimt.nextTryAt': new Date(Date.now() + retryGap(e.attempts || 0, message)),
      },
    };
  }
  if (!notActivated(update.$set['ebarimt.error'])) update.$inc = { 'ebarimt.attempts': 1 };
  return modelFor(orderId).findOneAndUpdate({ orderId }, update, { returnDocument: 'after' }).lean();
}

const MINUTE = 60_000;
const EBARIMT_MAX_ATTEMPTS = 40;
// QPay answers this until it has activated eBarimt for the salon: keep trying for as long as it takes
const notActivated = (error) => /EBARIMT_NOT_ENABLED/.test(error || '');
const claimReceipt = () => ({
  'ebarimt.status': 'issuing',
  'ebarimt.triedAt': new Date(),
  'ebarimt.nextTryAt': new Date(Date.now() + 10 * MINUTE), // in case this attempt dies halfway
});
const retryGap = (attempts, error) => (notActivated(error) ? 10 : attempts < 2 ? 0.25 : attempts < 4 ? 1 : attempts < 10 ? 10 : 60) * MINUTE;

/**
 * Tries again for receipts QPay couldn't issue yet; the customer's email goes out as soon as one succeeds.
 * Called after payments, while a customer waits on the success page and while the admin is open.
 */
export async function retryEbarimts() {
  await connectToDatabase();
  const due = () => ({
    status: { $ne: 'Cancelled' }, // no receipt (and no confirmation email) for a cancelled order
    'payment.status': 'paid',
    'payment.simulated': { $ne: true },
    'ebarimt.status': { $in: ['pending', 'issuing', 'failed'] },
    'ebarimt.nextTryAt': { $not: { $gt: new Date() } },
    $or: [{ 'ebarimt.attempts': { $not: { $gte: EBARIMT_MAX_ATTEMPTS } } }, { 'ebarimt.error': /EBARIMT_NOT_ENABLED/ }],
  });
  for (const Model of [Booking, ProductOrder]) {
    for (let n = 0; n < 5; n++) {
      const order = await Model.findOneAndUpdate(due(), { $set: claimReceipt() }, { returnDocument: 'after' }).lean();
      if (!order) break;
      const result = await requestEbarimt(order);
      if (result.ebarimt.status === 'issued') await sendCustomerEmail(result);
      else if (notActivated(result.ebarimt.error)) return; // the others would get the same answer
    }
  }
}

const receiptPending = (order) => !!order.ebarimt && !order.payment.simulated && order.ebarimt.status !== 'issued';

const sendCustomerEmail = (order) => (isShopOrder(order.orderId) ? sendProductOrderCustomerEmail : sendBookingCustomerEmail)(order);

// The salon hears at once. The customer gets a single email that carries the receipt, so it waits for the receipt.
async function afterPayment(order) {
  await (isShopOrder(order.orderId) ? sendProductOrderSalonEmails : sendBookingSalonEmails)(order);
  if (!receiptPending(order)) return sendCustomerEmail(order);
  if (notActivated(order.ebarimt.error)) return;
  // A short hiccup at QPay or the tax office: try once more without needing anyone's browser
  await new Promise((resolve) => setTimeout(resolve, 20_000));
  await retryEbarimts();
}

async function expireBooking(booking) {
  const expired = await modelFor(booking.orderId).findOneAndUpdate(
    { orderId: booking.orderId, status: 'AwaitingPayment', 'payment.status': 'unpaid' },
    { $set: { status: 'Expired' } },
    { returnDocument: 'after' }
  ).lean();
  if (expired?.payment?.invoiceId) cancelInvoice(expired.payment.invoiceId).catch(() => {});
  return expired || booking;
}

// Tidy up holds whose time ran out (they already stopped occupying workers at holdUntil)
export async function expireStaleHolds() {
  await connectToDatabase();
  const findStale = (Model) =>
    Model.find({ status: 'AwaitingPayment', holdUntil: { $lte: new Date() } })
      .select('orderId payment holdUntil status')
      .limit(50)
      .lean();
  const stale = (await Promise.all([findStale(Booking), findStale(ProductOrder)])).flat();
  for (const b of stale) {
    // Last look at QPay first: a payment may have arrived without its callback
    try {
      const paid = b.payment?.invoiceId && (await findPaidPayment(b.payment.invoiceId));
      if (paid) {
        await settlePayment({ orderId: b.orderId, token: paymentToken(b.orderId) });
        continue;
      }
    } catch {
      /* QPay unreachable — expire now; a late payment still settles via callback */
    }
    await expireBooking(b);
  }
}
