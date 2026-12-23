const WEEKDAYS_MN = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];

const parseDate = (dateString) => {
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

// Pure Y-M-D math, independent of the browser's timezone
export const addDays = (dateString, days) => {
  const dt = parseDate(dateString);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
};

// "10-р сарын 1, Пүрэв"
export const formatDateMn = (dateString) => {
  const dt = parseDate(dateString);
  return `${dt.getUTCMonth() + 1}-р сарын ${dt.getUTCDate()}, ${WEEKDAYS_MN[dt.getUTCDay()]}`;
};

const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// In the visitor's language: "10-р сарын 1, Пүрэв" | "Thursday, October 1"
export const formatDate = (dateString, lang) => {
  if (lang !== 'en') return formatDateMn(dateString);
  const dt = parseDate(dateString);
  return `${WEEKDAYS_EN[dt.getUTCDay()]}, ${MONTHS_EN[dt.getUTCMonth()]} ${dt.getUTCDate()}`;
};

export const formatMoney = (amount) => `₮${(amount || 0).toLocaleString()}`;
