import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';
import { pushPublicKey } from '@/lib/alerts';

// Public VAPID key the browser needs to subscribe
export async function GET(request) {
  if (!isAdminRequest(request)) return unauthorized();
  const key = pushPublicKey();
  if (!key) return NextResponse.json({ error: 'Push is not configured on the server' }, { status: 503 });
  return NextResponse.json({ publicKey: key });
}

// Save this device's push subscription (idempotent per endpoint)
export async function POST(request) {
  if (!isAdminRequest(request)) return unauthorized();
  const sub = await request.json().catch(() => null);
  if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
    return NextResponse.json({ error: 'Invalid subscription' }, { status: 400 });
  }
  const db = await getDatabase();
  const clean = { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } };
  db.pushSubscriptions = [clean, ...(db.pushSubscriptions || []).filter(s => s.endpoint !== sub.endpoint)].slice(0, 50);
  await saveDatabase(db);
  return NextResponse.json({ ok: true });
}

// Remove this device (when the admin turns alerts off)
export async function DELETE(request) {
  if (!isAdminRequest(request)) return unauthorized();
  const { endpoint } = await request.json().catch(() => ({}));
  const db = await getDatabase();
  db.pushSubscriptions = (db.pushSubscriptions || []).filter(s => s.endpoint !== endpoint);
  await saveDatabase(db);
  return NextResponse.json({ ok: true });
}
