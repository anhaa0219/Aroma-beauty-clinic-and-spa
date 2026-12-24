// Shop helpers safe for both browser and server (products themselves live in the database)
export const discountPercent = (p) => (p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);

export const MAX_PRODUCT_QUANTITY = 10;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/** settings: { deliveryFee, freeDeliveryFrom }. Free from a certain amount on, when the staff set one. */
export const deliveryFeeFor = (settings, subtotal) =>
  settings.freeDeliveryFrom > 0 && subtotal >= settings.freeDeliveryFrom ? 0 : settings.deliveryFee;
