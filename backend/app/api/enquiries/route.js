import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, corsHeaders } from '@/lib/db';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

export async function GET() {
  const db = getDatabase();
  return NextResponse.json(db.enquiries || [], { headers: corsHeaders() });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const db = getDatabase();

    const newEnquiry = {
      ...body,
      id: body.id || `ENQ-${Math.floor(200 + Math.random() * 800)}`,
      date: body.date || new Date().toISOString().split('T')[0],
      status: body.status || 'New'
    };

    db.enquiries = [newEnquiry, ...(db.enquiries || [])];
    saveDatabase(db);

    return NextResponse.json(newEnquiry, { status: 201, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create enquiry' }, { status: 500, headers: corsHeaders() });
  }
}
