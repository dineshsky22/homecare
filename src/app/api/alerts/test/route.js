import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, addNotification } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';

// Admin button "Send test notification": goes through the same path as a real booking alert
export async function POST(request) {
  if (!isAdminRequest(request)) return unauthorized();
  const db = await getDatabase();
  const note = addNotification(db, {
    type: 'booking',
    title: 'Test notification',
    message: 'Alerts are working on this device.',
    tab: 'dashboard',
  });
  await saveDatabase(db);
  return NextResponse.json({ ok: true, id: note.id, devices: (db.pushSubscriptions || []).length });
}
