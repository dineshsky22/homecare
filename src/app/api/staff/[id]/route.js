import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, corsHeaders } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

export async function PUT(request, { params }) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const { id } = await params;
    const body = await request.json();
    const db = await getDatabase();
    
    const index = db.staff.findIndex(s => s.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Staff member not found' }, { status: 404, headers: corsHeaders() });
    }

    db.staff[index] = { ...db.staff[index], ...body };
    await saveDatabase(db);

    return NextResponse.json(db.staff[index], { headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to update staff' }, { status: 500, headers: corsHeaders() });
  }
}
