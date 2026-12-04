import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';

// Dismiss notifications once the admin has seen them: { ids: [...] } or { all: true }.
// Seen notifications are deleted so the bell only lists what is still new.
export async function POST(request) {
  if (!isAdminRequest(request)) return unauthorized();
  let body = {};
  try { body = await request.json(); } catch {}

  const db = await getDatabase();
  const ids = new Set(Array.isArray(body.ids) ? body.ids : []);
  db.notifications = body.all ? [] : (db.notifications || []).filter(n => !ids.has(n.id));
  await saveDatabase(db);
  return NextResponse.json({ ok: true });
}
