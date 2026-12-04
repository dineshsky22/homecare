import { NextResponse } from 'next/server';
import { getDatabase, saveDatabase, corsHeaders, nextId, addNotification } from '@/lib/db';
import { isAdminRequest, unauthorized } from '@/lib/auth';

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

export async function GET(request) {
  if (!isAdminRequest(request)) return unauthorized();
  const db = await getDatabase();
  return NextResponse.json(db.enquiries || [], { headers: corsHeaders() });
}

const clean = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Public website bookings: only accept known fields, never trust status/priority/id from the browser
function publicBooking(body, services) {
  const name = clean(body.name, 80);
  const phone = clean(body.phone, 20);
  const serviceInterested = clean(body.serviceInterested, 60);
  if (!name) return { error: 'Name is required' };
  if (phone.replace(/\D/g, '').length < 10) return { error: 'Valid phone number is required' };
  if (!services.some(s => s.name === serviceInterested)) return { error: 'Please choose a valid service' };

  const preferredDate = /^\d{4}-\d{2}-\d{2}$/.test(body.preferredDate || '') ? body.preferredDate : '';
  const area = clean(body.area, 120);
  return {
    data: {
      name,
      phone,
      email: clean(body.email, 120),
      serviceInterested,
      message: clean(body.message, 1000),
      area,
      preferredDate,
      followUpDate: preferredDate,
      priority: 'Medium',
      source: 'Website Booking',
      notes: `Booked from website${area ? ` · Area: ${area}` : ''}${preferredDate ? ` · Preferred start: ${preferredDate}` : ''}`,
    },
  };
}

export async function POST(request) {
  try {
    const body = await request.json();
    const db = await getDatabase();
    const isAdmin = isAdminRequest(request);

    let fields = body;
    if (!isAdmin) {
      const { data, error } = publicBooking(body, db.services || []);
      if (error) return NextResponse.json({ error }, { status: 400, headers: corsHeaders() });
      fields = data;
    }

    const newEnquiry = {
      ...fields,
      id: nextId(db.enquiries, 'ENQ'),
      date: (isAdmin && body.date) || new Date().toISOString().split('T')[0],
      status: (isAdmin && body.status) || 'New'
    };

    addNotification(db, isAdmin
      ? { type: 'enquiry', title: 'Enquiry logged', message: `${newEnquiry.name} · ${newEnquiry.serviceInterested}`, tab: 'enquiries', refId: newEnquiry.id }
      : { type: 'booking', title: 'New website booking', message: `${newEnquiry.name} booked ${newEnquiry.serviceInterested}${newEnquiry.area ? ` · ${newEnquiry.area}` : ''}`, tab: 'enquiries', refId: newEnquiry.id });
    db.enquiries = [newEnquiry, ...(db.enquiries || [])];
    await saveDatabase(db);

    return NextResponse.json(newEnquiry, { status: 201, headers: corsHeaders() });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create enquiry' }, { status: 500, headers: corsHeaders() });
  }
}
