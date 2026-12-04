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
    
    const index = db.clients.findIndex(c => c.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Client not found' }, { status: 404, headers: corsHeaders() });
    }

    db.clients[index] = { ...db.clients[index], ...body };
    await saveDatabase(db);

    return NextResponse.json(db.clients[index], { headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to update client' }, { status: 500, headers: corsHeaders() });
  }
}

export async function DELETE(request, { params }) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const { id } = await params;
    const db = await getDatabase();
    db.clients = db.clients.filter(c => c.id !== id);
    await saveDatabase(db);
    return NextResponse.json({ success: true }, { headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to delete client' }, { status: 500, headers: corsHeaders() });
  }
}
