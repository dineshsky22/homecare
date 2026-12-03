import { NextResponse } from 'next/server';
import { checkCredentials, createSessionToken, SESSION_COOKIE, sessionCookieOptions } from '@/lib/auth';

export async function POST(request) {
  let body = {};
  try { body = await request.json(); } catch {}

  if (!checkCredentials(body.username, body.password)) {
    return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, createSessionToken(body.username), sessionCookieOptions);
  return res;
}
