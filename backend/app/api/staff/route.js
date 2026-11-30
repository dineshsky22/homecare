import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, corsHeaders } from '@/lib/db';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

export async function GET() {
  const db = getDatabase();
  return NextResponse.json(db.staff || [], { headers: corsHeaders() });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const db = getDatabase();

    const newStaff = {
      ...body,
      id: body.id || `ST-${String((db.staff?.length || 0) + 1).padStart(2, '0')}`,
      availability: body.availability || 'Available',
      rating: body.rating || 5.0
    };

    db.staff = [newStaff, ...(db.staff || [])];
    saveDatabase(db);

    return NextResponse.json(newStaff, { status: 201, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create staff member' }, { status: 500, headers: corsHeaders() });
  }
}
