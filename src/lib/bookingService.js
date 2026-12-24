// Server-only booking logic shared by the public site and the admin dashboard
import { connectToDatabase } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import {
  ACTIVE_STATUSES,
  ALL_SLOTS,
  PAYMENT_HOLD_MINUTES,
  WORKER_COUNT,
  computeSlots,
  describeItems,
  findService,
  isValidDate,
  normalizeItems,
  parseItems,
  salonNow,
  toMinutes,
  toTime,
} from '@/lib/schedule';
import { normalizeEmail, normalizePhone } from '@/lib/loyalty';
import { isBookedOnline } from '@/lib/serviceCategories';
import { listServices } from '@/lib/serviceStore';

// Anti-abuse: one phone or email can hold at most this many upcoming active (unpaid) online bookings
export const MAX_UPCOMING_PER_PHONE = 6;

// Bookings that occupy workers: active ones, plus online bookings still inside their payment hold
export const occupyingFilter = (now = new Date()) => ({
  $or: [{ status: { $in: ACTIVE_STATUSES } }, { status: 'AwaitingPayment', holdUntil: { $gt: now } }],
});

export const activeBookingsOn = (date) =>
  Booking.find({ date, ...occupyingFilter() })
    .select('orderId serviceId items time durationMinutes createdAt')
    .lean();

// Older versions had a unique {staffId, date, time} index, which would stop two
// clients from starting at the same time. Drop it once per server process.
let legacyIndexDropped = null;
const dropLegacyIndex = () =>
  (legacyIndexDropped ??= Booking.collection.dropIndex('staffId_1_date_1_time_1').catch(() => {}));

const fail = (status, error) => ({ status, body: { success: false, error } });

/**
 * Availability for every 30-min slot of a day.
 * itemsText: "trt-1:2,trt-5:1". Returns { status, body } for NextResponse.json.
 */
export async function getAvailability({ date, itemsText, graceMinutes = 0 }) {
  if (!isValidDate(date)) return fail(400, 'A valid date (YYYY-MM-DD) is required');
  const services = await listServices();
  const items = parseItems(itemsText, services);
  if (!items) return fail(400, `Choose 1–${WORKER_COUNT} treatments`);

  const order = describeItems(items, services);
  await connectToDatabase();
  const bookings = await activeBookingsOn(date);
  const slots = computeSlots({ date, lines: order.lines, bookings, graceMinutes });

  return {
    status: 200,
    body: {
      success: true,
      date,
      people: order.people,
      durationMinutes: order.durationMinutes,
      totalWorkers: WORKER_COUNT,
      slots,
    },
  };
}

/**
 * Create a group booking if enough workers are free for every treatment.
 * Names, durations and prices always come from our own data, never from the client.
 */
export async function createBooking({
  customerName: rawName,
  customerPhone: rawPhone,
  customerEmail: rawEmail,
  userId,
  items,
  date,
  time,
  source = 'online',
  note,
  requirePhone = true,
  graceMinutes = 0,
  awaitPayment = false, // online checkout: hold the slot while the customer pays with QPay
  ebarimt, // { type: 'CITIZEN' | 'COMPANY', register? } — already validated by the caller
}) {
  // Only plain strings are accepted (an object here could otherwise crash or alter a DB query)
  const text = (v) => (typeof v === 'string' ? v.trim() : '');
  const customerName = text(rawName).slice(0, 80);
  const phoneText = text(rawPhone);
  const emailText = text(rawEmail);

  if (!customerName || (requirePhone && !phoneText) || !items || !date || !time) {
    return fail(400, 'Missing required booking fields');
  }
  const customerPhone = phoneText ? normalizePhone(phoneText) : undefined;
  if (phoneText && !customerPhone) {
    return fail(400, 'Утасны дугаар буруу байна (8 оронтой Монгол дугаар)');
  }
  // The email links the booking to the customer's account (history + Loyalty Member)
  const customerEmail = emailText ? normalizeEmail(emailText) : undefined;
  if (emailText && !customerEmail) {
    return fail(400, 'Имэйл хаяг буруу байна');
  }

  const services = await listServices();
  const validItems = normalizeItems(items, services);
  if (!validItems || !isValidDate(date) || !ALL_SLOTS.includes(time)) {
    return fail(400, `Invalid treatments (max ${WORKER_COUNT} people), date or time`);
  }
  const order = describeItems(validItems, services);
  // Clinic treatments and those without a fixed price are booked by phone
  if (awaitPayment && !validItems.every((i) => isBookedOnline(findService(i.serviceId, services)))) {
    return fail(400, 'Энэ үйлчилгээг утсаар захиална уу.');
  }

  await connectToDatabase();
  await dropLegacyIndex();

  // Guest/online checkout has no login gate, so cap how many upcoming bookings one phone or email can hold
  const owners = [customerPhone && { customerPhone }, customerEmail && { customerEmail }].filter(Boolean);
  if (source === 'online' && owners.length) {
    const today = salonNow().date;
    const upcoming = await Booking.countDocuments({
      $and: [{ $or: owners }, occupyingFilter()],
      date: { $gte: today },
    });
    if (upcoming >= MAX_UPCOMING_PER_PHONE) {
      return fail(
        429,
        `Танд ${MAX_UPCOMING_PER_PHONE} идэвхтэй захиалга байна. Өмнөх захиалгаа ашигласны дараа дахин захиална уу.`
      );
    }
  }

  const isSlotFree = (bookings) =>
    computeSlots({ date, lines: order.lines, bookings, graceMinutes }).find((s) => s.time === time)?.available;
  const slotTaken = () => fail(409, 'This time slot is no longer available. Please choose another time.');

  if (!isSlotFree(await activeBookingsOn(date))) return slotTaken();

  const orderId = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
  const newBooking = await Booking.create({
    orderId,
    customerName,
    customerPhone,
    customerEmail,
    userId,
    source,
    note: text(note).slice(0, 300) || undefined,
    items: order.lines,
    people: order.people,
    serviceId: order.lines[0].serviceId,
    serviceName: order.summary,
    date,
    time,
    endTime: toTime(toMinutes(time) + order.durationMinutes),
    durationMinutes: order.durationMinutes,
    price: order.totalPrice,
    // Admin marks it Completed (with workers) or Cancelled. Online bookings start AwaitingPayment.
    status: awaitPayment ? 'AwaitingPayment' : 'Pending',
    ...(awaitPayment && {
      holdUntil: new Date(Date.now() + PAYMENT_HOLD_MINUTES * 60_000),
      payment: { method: 'qpay', status: 'unpaid' },
      ebarimt: ebarimt || { type: 'CITIZEN' },
    }),
  });

  // Guard against several clients grabbing the last free workers at the same moment:
  // if bookings saved before ours already fill the slot, roll ours back.
  const savedBefore = (b) => {
    const diff = new Date(b.createdAt) - new Date(newBooking.createdAt);
    return diff < 0 || (diff === 0 && b.orderId < orderId);
  };
  const earlier = (await activeBookingsOn(date)).filter((b) => b.orderId !== orderId && savedBefore(b));
  if (!isSlotFree(earlier)) {
    await Booking.deleteOne({ orderId });
    return slotTaken();
  }

  return { status: 201, body: { success: true, data: newBooking } };
}
