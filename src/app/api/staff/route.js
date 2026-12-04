import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, corsHeaders, nextId } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

export async function GET(request) {
  if (!isAdminRequest(request)) return unauthorized();
  const db = await getDatabase();
  return NextResponse.json(db.staff || [], { headers: corsHeaders() });
}

export async function POST(request) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const body = await request.json();
    const db = await getDatabase();

    const newStaff = {
      ...body,
      id: nextId(db.staff, 'ST'),
      availability: body.availability || 'Available',
      rating: body.rating || 5.0
    };

    db.staff = [newStaff, ...(db.staff || [])];
    await saveDatabase(db);

    return NextResponse.json(newStaff, { status: 201, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create staff member' }, { status: 500, headers: corsHeaders() });
  }
}
