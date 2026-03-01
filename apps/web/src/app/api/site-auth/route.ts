import { NextResponse } from 'next/server';
import { SignJWT } from 'jose';

export async function POST(request: Request) {
  const { password } = await request.json();
  const sitePassword = process.env.SITE_PASSWORD;
  const jwtSecret = process.env.JWT_SECRET;

  if (!sitePassword || !jwtSecret) {
    return NextResponse.json({ error: 'Site auth not configured' }, { status: 500 });
  }

  if (password !== sitePassword) {
    return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
  }

  const secret = new TextEncoder().encode(jwtSecret);
  const token = await new SignJWT({ siteAuth: true })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('30d')
    .sign(secret);

  const response = NextResponse.json({ ok: true });
  response.cookies.set('site-auth', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
  });
  return response;
}
