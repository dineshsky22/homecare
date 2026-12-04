import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, corsHeaders, nextId, addNotification } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

export async function GET(request) {
  if (!isAdminRequest(request)) return unauthorized();
  const db = await getDatabase();
  return NextResponse.json(db.assignments || [], { headers: corsHeaders() });
}

export async function POST(request) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const body = await request.json();
    const db = await getDatabase();

    const client = (db.clients || []).find(c => c.id === body.clientId);
    const member = (db.staff || []).find(s => s.id === body.staffId);
    if (!client || !member) {
      return NextResponse.json({ error: 'Pick a valid client and staff member' }, { status: 400, headers: corsHeaders() });
    }

    // Names and service always come from the saved records, not from the browser
    const newAssignment = {
      ...body,
      clientName: client.name,
      staffName: member.name,
      serviceType: body.serviceType || client.requiredService || '',
      id: nextId(db.assignments, 'ASG'),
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

    addNotification(db, { type: 'assignment', title: 'Staff assigned', message: `${newAssignment.staffName} → ${newAssignment.clientName} (${newAssignment.serviceType})`, tab: 'assignments', refId: newAssignment.id });
    db.assignments = [newAssignment, ...(db.assignments || [])];
    await saveDatabase(db);

    return NextResponse.json(newAssignment, { status: 201, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create assignment' }, { status: 500, headers: corsHeaders() });
  }
}
