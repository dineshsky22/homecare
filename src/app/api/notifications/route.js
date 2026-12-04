import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';

// Unseen admin notifications (newest first)
export async function GET(request) {
  if (!isAdminRequest(request)) return unauthorized();
  const db = await getDatabase();
  return NextResponse.json((db.notifications || []).filter(n => !n.read).slice(0, 50));
}
