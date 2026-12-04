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

    const index = db.services.findIndex(s => s.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404, headers: corsHeaders() });
    }

    db.services[index] = { ...db.services[index], ...body };
    await saveDatabase(db);

    return NextResponse.json(db.services[index], { headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to update service' }, { status: 500, headers: corsHeaders() });
  }
}
