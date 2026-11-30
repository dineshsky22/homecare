import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, corsHeaders } from '@/lib/db';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

export async function GET() {
  const db = getDatabase();
  return NextResponse.json(db.assignments || [], { headers: corsHeaders() });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const db = getDatabase();

    const newAssignment = {
      ...body,
      id: body.id || `ASG-${Math.floor(300 + Math.random() * 700)}`,
      status: body.status || 'Active'
    };

    // Update staff availability
    const staffIndex = db.staff.findIndex(s => s.id === newAssignment.staffId);
    if (staffIndex !== -1) {
      db.staff[staffIndex].availability = 'Assigned';
      db.staff[staffIndex].currentAssignment = `${newAssignment.clientId} (${newAssignment.clientName})`;
    }

    // Update client status & history
    const clientIndex = db.clients.findIndex(c => c.id === newAssignment.clientId);
    if (clientIndex !== -1) {
      db.clients[clientIndex].status = 'Active';
      db.clients[clientIndex].history = db.clients[clientIndex].history || [];
      db.clients[clientIndex].history.push({
        date: newAssignment.startDate || new Date().toISOString().split('T')[0],
        action: 'Staff Assigned',
        notes: `Assigned: ${newAssignment.staffName} for ${newAssignment.serviceType}`
      });
    }

    db.assignments = [newAssignment, ...(db.assignments || [])];
    saveDatabase(db);

    return NextResponse.json(newAssignment, { status: 201, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create assignment' }, { status: 500, headers: corsHeaders() });
  }
}
