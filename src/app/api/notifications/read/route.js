import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';

// Mark notifications as read: { ids: [...] } or { all: true }
export async function POST(request) {
  if (!isAdminRequest(request)) return unauthorized();
  let body = {};
  try { body = await request.json(); } catch {}

  const db = await getDatabase();
  const ids = new Set(Array.isArray(body.ids) ? body.ids : []);
  (db.notifications || []).forEach(n => {
    if (body.all || ids.has(n.id)) n.read = true;
  });
  await saveDatabase(db);
  return NextResponse.json({ ok: true });
}
