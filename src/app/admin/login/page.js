'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ErrorNote, primaryButton } from '@/components/admin/ui';
import { Field, adminInput } from '@/components/admin/FormDialog';

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success) router.push('/admin');
      else setError(data.error || 'Нэвтэрч чадсангүй');
    } catch {
      setError('Сүлжээний алдаа. Дахин оролдоно уу.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={login} className="w-full max-w-sm space-y-5 rounded-3xl border border-border bg-card p-8">
        <div className="pb-2 text-center">
          <Image src="/logo-mark.png" alt="" width={408} height={380} priority className="mx-auto h-20 w-auto" />
          <h1 className="mt-4 text-2xl font-extrabold">Aroma админ</h1>
        </div>
        <Field label="Нэвтрэх нэр">
          <input name="username" type="text" required autoComplete="username" autoCapitalize="none" className={adminInput} value={username} onChange={(e) => setUsername(e.target.value)} />
        </Field>
        <Field label="Нууц үг">
          <input name="password" type="password" required autoComplete="current-password" className={adminInput} value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <ErrorNote>{error}</ErrorNote>
        <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>{busy ? 'Шалгаж байна…' : 'Нэвтрэх'}</button>
      </form>
    </main>
  );
}
