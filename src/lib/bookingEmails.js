// Emails sent once an online booking is paid: a confirmation for the customer (if they left an
// email) and a notice for the salon. Configure in .env (and in Vercel):
//   SALON_NOTIFY_EMAIL = address that should hear about new bookings (several: separate with commas)
import QRCode from 'qrcode';
import { salonInfo } from '@/lib/data';
import { formatDateMn, formatMoney } from '@/lib/formatters';
import { formatPhone } from '@/lib/loyalty';
import { sendEmail } from '@/lib/mailer';

const escapeHtml = (v) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function render(title, intro, rows, receipt) {
  const text = [title, '', intro, '', ...rows.map(([k, v]) => `${k}: ${v}`), ...(receipt ? ['', receipt.text] : [])].join('\n');
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#13343b">
      <p style="font-size:13px;letter-spacing:2px;color:#b8860b;margin:0">AROMA BEAUTY CLINIC &amp; SPA</p>
      <h1 style="font-size:20px;margin:12px 0 4px">${escapeHtml(title)}</h1>
      <p style="margin:0 0 16px;color:#5b7479">${escapeHtml(intro)}</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:8px 12px 8px 0;color:#5b7479;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td style="padding:8px 0;font-weight:bold">${escapeHtml(v)}</td></tr>`
        )
        .join('')}</table>${receipt?.html || ''}
    </div>`;
  return { text, html, attachments: receipt?.attachments };
}

// The tax receipt as part of an email: QR (embedded and attached) and lottery number
async function receiptPart(order) {
  const e = order.ebarimt;
  if (!e) return null;
  if (e.status !== 'issued' || !e.qrData) {
    const text = order.payment.simulated
      ? 'Туршилтын төлбөр тул и-баримт үүсгээгүй.'
      : 'И-баримт бэлтгэгдэж байна. Гармагц энэ хаягаар илгээнэ.';
    return { text, html: `<p style="margin:20px 0 0;padding-top:16px;border-top:1px solid #dbe7e9;font-size:13px;color:#5b7479">${text}</p>` };
  }
  const png = await QRCode.toBuffer(e.qrData, { width: 440, margin: 2 });
  const rows = [
    e.type === 'COMPANY' && ['Байгууллага', [e.companyName, e.register].filter(Boolean).join(', ')],
    e.lottery && ['Сугалааны дугаар', e.lottery],
  ].filter(Boolean);
  const hint = e.type === 'COMPANY' ? 'Баримт байгууллагын регистр дээр бүртгэгдсэн.' : 'QR кодыг e-barimt аппаар уншуулж бүртгүүлнэ үү.';
  return {
    text: ['И-БАРИМТ', ...rows.map(([k, v]) => `${k}: ${v}`), hint].join('\n'),
    html: `
      <div style="margin-top:20px;padding-top:20px;border-top:1px solid #dbe7e9;text-align:center">
        <p style="margin:0 0 12px;font-size:16px;font-weight:bold">И-баримт</p>
        <img src="cid:ebarimt-qr" alt="И-баримтын QR код" width="220" height="220" style="display:inline-block">
        ${rows.map(([k, v]) => `<p style="margin:12px 0 0;font-size:13px;color:#5b7479">${escapeHtml(k)}<br><b style="font-size:18px;color:#13343b">${escapeHtml(v)}</b></p>`).join('')}
        <p style="margin:12px 0 0;font-size:12px;color:#5b7479">${hint}</p>
      </div>`,
    attachments: [{ filename: `ebarimt-${order.orderId}.png`, content: png.toString('base64'), content_id: 'ebarimt-qr' }],
  };
}

const safeReceiptPart = (order) =>
  receiptPart(order).catch((error) => {
    console.error('Receipt email part error:', order.orderId, error);
    return null; // the confirmation itself still goes out
  });

// SALON_NOTIFY_EMAIL (comma-separated) overrides the salon's own address
const salonEmails = () => (process.env.SALON_NOTIFY_EMAIL || salonInfo.details.email).split(',').map((e) => e.trim()).filter(Boolean);

async function settle(jobs) {
  for (const r of await Promise.allSettled(jobs)) {
    if (r.status === 'rejected') console.error('Order email error:', r.reason?.message);
  }
}

// Never throws: a failed email must not affect a paid booking
export async function sendBookingPaidEmails(booking) {
  const when = `${formatDateMn(booking.date)}, ${booking.time} – ${booking.endTime}`;
  const common = [
    ['Үйлчилгээ', booking.serviceName],
    ['Цаг', when],
    ['Хүний тоо', booking.people],
    ['Төлсөн', formatMoney(booking.payment.paidAmount)],
    ['Захиалгын дугаар', booking.orderId],
  ];
  const jobs = [];

  if (booking.customerEmail) {
    const receipt = await safeReceiptPart(booking);
    const title = 'Таны захиалга баталгаажлаа';
    jobs.push(
      sendEmail({
        to: booking.customerEmail,
        subject: `${title}: ${when}`,
        ...render(title, `Сайн байна уу, ${booking.customerName}. Таныг хүлээж байна.`, [
          ...common,
          ['Хаяг', salonInfo.details.location],
          ['Утас', salonInfo.details.bookingPhone],
        ], receipt),
      })
    );
  }

  for (const to of salonEmails()) {
    jobs.push(
      sendEmail({
        to,
        subject: `Шинэ захиалга: ${when}`,
        ...render(
          'Шинэ захиалга орж ирлээ',
          booking.payment.paidLate
            ? 'АНХААР: төлбөр хугацаа дууссаны дараа орж ирсэн. Энэ цаг давхцаагүй эсэхийг шалгана уу.'
            : 'Төлбөр QPay-ээр төлөгдсөн.',
          [['Нэр', booking.customerName], ['Утас', formatPhone(booking.customerPhone)], ...common]
        ),
      })
    );
  }

  await settle(jobs);
}

// The same for a paid shop order
export async function sendProductOrderPaidEmails(order) {
  const common = [
    ['Бараа', order.summary],
    ...(order.delivery
      ? [['Хүргэх хаяг', order.delivery.address], ['Хүргэлт', order.delivery.fee ? formatMoney(order.delivery.fee) : 'Үнэгүй']]
      : [['Авах', 'Салон дээрээс']]),
    ['Төлсөн', formatMoney(order.payment.paidAmount)],
    ['Захиалгын дугаар', order.orderId],
  ];
  const jobs = [];
  if (order.customerEmail) {
    const receipt = await safeReceiptPart(order);
    const title = 'Таны захиалга баталгаажлаа';
    jobs.push(
      sendEmail({
        to: order.customerEmail,
        subject: `${title}: ${order.orderId}`,
        ...render(title, order.delivery
          ? `Сайн байна уу, ${order.customerName}. Бид тантай утсаар холбогдож барааг хүргэж өгнө.`
          : `Сайн байна уу, ${order.customerName}. Захиалгын дугаараа хэлээд бараагаа салон дээрээс аваарай.`, [
          ...common,
          ...(order.delivery ? [] : [['Салоны хаяг', salonInfo.details.location]]),
          ['Утас', salonInfo.details.bookingPhone],
        ], receipt),
      })
    );
  }
  for (const to of salonEmails()) {
    jobs.push(
      sendEmail({
        to,
        subject: `Бүтээгдэхүүний шинэ захиалга: ${order.orderId}`,
        ...render('Бүтээгдэхүүний шинэ захиалга', [
          'Төлбөр QPay-ээр төлөгдсөн.',
          order.delivery ? 'ХҮРГЭЛТТЭЙ захиалга.' : 'Үйлчлүүлэгч салон дээрээс авна.',
          order.payment.paidLate && 'АНХААР: төлбөр хугацаа дууссаны дараа орж ирсэн, үлдэгдлээ шалгана уу.',
        ].filter(Boolean).join(' '), [
          ['Нэр', order.customerName],
          ['Утас', formatPhone(order.customerPhone)],
          ['Имэйл', order.customerEmail || '-'],
          ...common,
        ]),
      })
    );
  }
  await settle(jobs);
}

// A receipt that was issued only after the confirmation had gone out
export async function sendEbarimtEmail(order) {
  if (!order.customerEmail) return;
  const receipt = await safeReceiptPart(order);
  if (!receipt) return;
  await settle([
    sendEmail({
      to: order.customerEmail,
      subject: `И-баримт: ${order.orderId}`,
      ...render('Таны и-баримт', `Сайн байна уу, ${order.customerName}. Захиалгын тань и-баримт гарлаа.`, [
        ['Захиалгын дугаар', order.orderId],
        ['Төлсөн', formatMoney(order.payment.paidAmount)],
      ], receipt),
    }),
  ]);
}
