// The cancellation rule and what is stored about giving money back.
// The money itself is returned by the staff (QPay merchant or a bank transfer); the site only keeps track.
import { CANCEL_FREE_HOURS } from '@/lib/schedule';

/** Is it still early enough for the whole amount back? Ulaanbaatar is always UTC+8. */
export const isEarlyCancel = ({ date, time }, now = Date.now()) =>
  new Date(`${date}T${time}:00+08:00`).getTime() - now >= CANCEL_FREE_HOURS * 3_600_000;

/** The fields to set when a paid order is cancelled. giveBack: does the customer get the money back? */
export const cancelFields = (order, giveBack) => ({
  status: 'Cancelled',
  cancelledAt: new Date(),
  refund: { status: giveBack ? 'due' : 'none', amount: giveBack ? order.payment.paidAmount || order.price : 0 },
});
