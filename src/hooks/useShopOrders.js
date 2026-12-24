'use client';

import { useCallback, useEffect, useState } from 'react';

const REFRESH_MS = 30_000;

/** Paid product orders for the admin, refreshed by themselves. orders is null until loaded. */
export default function useShopOrders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await (await fetch('/api/admin/orders')).json();
      if (!data.success) throw new Error(data.error);
      setOrders(data.data);
      setError('');
    } catch {
      setError('Захиалга ачаалж чадсангүй. Хуудсаа дахин ачаална уу.');
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  const setStatus = async (orderId, status, extra) => {
    setSaving(orderId);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status, ...extra }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      setOrders((list) => list.map((o) => (o.orderId === orderId ? data.data : o)));
      setError('');
    } catch {
      setError('Хадгалж чадсангүй. Дахин оролдоно уу.');
    } finally {
      setSaving('');
    }
  };

  return { orders, error, saving, setStatus };
}
