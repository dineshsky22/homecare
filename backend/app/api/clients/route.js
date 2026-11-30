import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, corsHeaders } from '@/lib/db';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

export async function GET() {
  const db = getDatabase();
  return NextResponse.json(db.clients || [], { headers: corsHeaders() });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const db = getDatabase();
    
    const newClient = {
      ...body,
      id: body.id || `CL-${Math.floor(100 + Math.random() * 900)}`,
      registeredDate: body.registeredDate || new Date().toISOString().split('T')[0],
      history: body.history || [{ date: new Date().toISOString().split('T')[0], action: 'Client Registered', notes: 'Initial intake' }]
    };

    db.clients = [newClient, ...(db.clients || [])];
    saveDatabase(db);

    return NextResponse.json(newClient, { status: 201, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create client' }, { status: 500, headers: corsHeaders() });
  }
}
