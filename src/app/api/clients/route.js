import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, corsHeaders, nextId, addNotification } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

export async function GET(request) {
  if (!isAdminRequest(request)) return unauthorized();
  const db = await getDatabase();
  return NextResponse.json(db.clients || [], { headers: corsHeaders() });
}

export async function POST(request) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const body = await request.json();
    const db = await getDatabase();
    
    const newClient = {
      ...body,
      id: nextId(db.clients, 'CL'),
      registeredDate: body.registeredDate || new Date().toISOString().split('T')[0],
      history: body.history || [{ date: new Date().toISOString().split('T')[0], action: 'Client Registered', notes: 'Initial intake' }]
    };

    addNotification(db, { type: 'client', title: 'Client registered', message: `${newClient.name} · ${newClient.requiredService || 'Service not set'}`, tab: 'clients', refId: newClient.id });
    db.clients = [newClient, ...(db.clients || [])];
    await saveDatabase(db);

    return NextResponse.json(newClient, { status: 201, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create client' }, { status: 500, headers: corsHeaders() });
  }
}
