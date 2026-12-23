'use client';

import { useEffect, useState } from 'react';

// What the checkout form stored in this browser for an order it created (see DetailsStep)
function readStoredOrder(orderId) {
  try {
    return {
      token: sessionStorage.getItem(`aroma:pay:${orderId}`) || '',
      order: JSON.parse(sessionStorage.getItem(`aroma:booking:${orderId}`) || 'null'),
    };
  } catch {
    return { token: '', order: null };
  }
}

export function storePaidOrder(orderId, order) {
  try {
    sessionStorage.setItem(`aroma:booking:${orderId}`, JSON.stringify(order));
    sessionStorage.removeItem(`aroma:pay:${orderId}`);
  } catch {
    /* private mode */
  }
}

// { token, order } from this browser; undefined on the first render, which must match the server's HTML
export function useStoredOrder(orderId) {
  const [stored, setStored] = useState(undefined);
  useEffect(() => {
    const id = setTimeout(() => setStored(readStoredOrder(orderId)), 0);
    return () => clearTimeout(id);
  }, [orderId]);
  return stored;
}
