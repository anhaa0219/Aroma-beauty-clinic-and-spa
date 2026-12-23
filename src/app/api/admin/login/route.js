import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, ADMIN_MAX_AGE_SECONDS, createAdminToken } from '@/lib/adminAuth';

export async function POST(req) {
  try {
    const { username, password } = await req.json();

    const admins = [
      [process.env.ADMIN_USERNAME, process.env.ADMIN_PASSWORD],
      [process.env.ADMIN2_USERNAME, process.env.ADMIN2_PASSWORD],
    ];
    const isAdmin = admins.some(([u, p]) => u && p && username === u && password === p);

    if (isAdmin) {
      // Signed token instead of a static value, so the cookie can't be forged
      const cookieStore = await cookies();
      cookieStore.set(ADMIN_COOKIE, createAdminToken(), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: ADMIN_MAX_AGE_SECONDS,
        path: '/',
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: 'Нэр эсвэл нууц үг буруу байна' }, { status: 401 });
  } catch (error) {
    console.error('Login API Error:', error);
    return NextResponse.json({ success: false, error: 'Алдаа гарлаа. Дахин оролдоно уу.' }, { status: 500 });
  }
}
