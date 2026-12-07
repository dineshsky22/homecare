import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const SESSION_COOKIE = 'hc_session';
const SESSION_MAX_AGE = 60 * 60 * 12; // 12 hours

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('SESSION_SECRET is missing or too short. Set it in .env.local');
  }
  return secret;
}

function sign(value) {
  return crypto.createHmac('sha256', getSecret()).update(value).digest('base64url');
}

function safeEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

// Checks the submitted credentials against ADMIN_USERNAME / ADMIN_PASSWORD
export function checkCredentials(username, password) {
  const u = process.env.ADMIN_USERNAME;
  const p = process.env.ADMIN_PASSWORD;
  if (!u || !p) return false;
  // Evaluate both so timing does not reveal which one was wrong
  const userOk = safeEqual(username || '', u);
  const passOk = safeEqual(password || '', p);
  return userOk && passOk;
}

// Token format: base64url(JSON payload).signature
export function createSessionToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ u: username, role: 'admin', exp: Date.now() + SESSION_MAX_AGE * 1000 })
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (data.role !== 'admin' || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  // Secure cookies are only stored by browsers over HTTPS. Set COOKIE_SECURE=false
  // when serving production over plain HTTP (e.g. http://<ip>:<port>).
  secure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === 'true'
    : process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_MAX_AGE,
};

// For server components (page.jsx)
export async function getAdminSession() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

// For API route handlers
export function isAdminRequest(request) {
  return Boolean(verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value));
}

export function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
