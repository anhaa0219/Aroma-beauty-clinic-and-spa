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

// The token stays: the success page uses it to ask for the receipt
export function storePaidOrder(orderId, order) {
  try {
    sessionStorage.setItem(`aroma:booking:${orderId}`, JSON.stringify(order));
  } catch {
    /* private mode */
  }
}

/** The order's eBarimt, asked for every few seconds until it has been issued. */
export function useEbarimt(order) {
  const [fresh, setFresh] = useState(null);
  const orderId = order?.orderId;
  const waiting =
    !!order?.ebarimt && order.payment?.status === 'paid' && !order.payment.simulated && (fresh || order.ebarimt).status !== 'issued';
  useEffect(() => {
    const token = waiting && readStoredOrder(orderId).token;
    if (!token) return;
    let asked = 0;
    const id = setInterval(async () => {
      if (++asked >= 24) clearInterval(id);
      try {
        const res = await fetch('/api/payments/qpay/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, token }),
        });
        const data = await res.json();
        if (data.booking?.ebarimt?.status !== 'issued') return;
        clearInterval(id);
        storePaidOrder(orderId, data.booking);
        setFresh(data.booking.ebarimt);
      } catch {
        /* asked again in a moment */
      }
    }, 10_000);
    return () => clearInterval(id);
  }, [waiting, orderId]);
  return { ebarimt: fresh || order?.ebarimt, waiting };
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
