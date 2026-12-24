'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { MAX_PRODUCT_QUANTITY } from '@/lib/products';

// The cart lives in this browser only: [{ id, quantity }]. Names, prices and stock always come from the server.
const KEY = 'aroma:cart';
const MAX_LINES = 20; // same as the server
const listeners = new Set();
let memory = '[]'; // used when the browser doesn't allow storage

function read() {
  try {
    return localStorage.getItem(KEY) || '[]';
  } catch {
    return memory;
  }
}

function parse(text) {
  try {
    const lines = JSON.parse(text);
    return Array.isArray(lines) ? lines.filter((l) => typeof l?.id === 'string' && Number.isInteger(l.quantity) && l.quantity > 0) : [];
  } catch {
    return [];
  }
}

function write(lines) {
  memory = JSON.stringify(lines);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    /* private mode: kept until the page is closed */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener('storage', listener); // changed in another tab
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

/** Lines of the cart; undefined on the first render, which must match the server's HTML. */
export function useCart() {
  const text = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => (text === null ? undefined : parse(text)), [text]);
}

export function setCartQuantity(id, quantity) {
  const lines = parse(read());
  const wanted = Math.min(MAX_PRODUCT_QUANTITY, quantity);
  if (wanted < 1) return write(lines.filter((l) => l.id !== id));
  if (lines.some((l) => l.id === id)) return write(lines.map((l) => (l.id === id ? { id, quantity: wanted } : l)));
  if (lines.length < MAX_LINES) write([...lines, { id, quantity: wanted }]);
}

export function addToCart(id, quantity, available) {
  const inCart = parse(read()).find((l) => l.id === id)?.quantity || 0;
  setCartQuantity(id, Math.min(available, inCart + quantity));
}

export const removeFromCart = (ids) => write(parse(read()).filter((l) => !ids.includes(l.id)));
