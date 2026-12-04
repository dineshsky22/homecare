import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, addNotification } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';

const STATUSES = ['Active', 'Completed', 'Cancelled'];

// Update an assignment's status. Completing or cancelling frees the staff member.
export async function PUT(request, { params }) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const { id } = await params;
    const { status } = await request.json();
    if (!STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const db = await getDatabase();
    const asg = (db.assignments || []).find(a => a.id === id);
    if (!asg) return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });

    asg.status = status;
    const today = new Date().toISOString().split('T')[0];

    if (status === 'Completed' || status === 'Cancelled') {
      const staff = (db.staff || []).find(s => s.id === asg.staffId);
      if (staff) {
        staff.availability = 'Available';
        staff.currentAssignment = 'None';
      }
      const client = (db.clients || []).find(c => c.id === asg.clientId);
      if (client) {
        client.history = client.history || [];
        client.history.push({ date: today, action: `Assignment ${status}`, notes: `${asg.id}: ${asg.staffName} (${asg.serviceType})` });
      }
    }

    addNotification(db, { type: 'assignment_done', title: `Assignment ${status.toLowerCase()}`, message: `${asg.staffName} · ${asg.clientName}`, tab: 'assignments', refId: asg.id });
    await saveDatabase(db);
    return NextResponse.json(asg);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to update assignment' }, { status: 500 });
  }
}
