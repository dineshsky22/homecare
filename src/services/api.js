// CRM API client. The server (data/db.json) is the single source of truth:
// no mock data and no LocalStorage copies, so the admin always sees real, saved data.

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  // Session expired or logged out elsewhere: reload so the page shows the public/login view
  if (res.status === 401 && typeof window !== 'undefined') {
    window.location.reload();
    throw new Error('Session expired. Please log in again.');
  }

  let data = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

const today = () => new Date().toISOString().split('T')[0];

export const apiService = {
  // Clients
  getClients: () => request('/clients'),
  addClient: (client) => request('/clients', { method: 'POST', body: client }),
  updateClient: (id, fields) => request(`/clients/${id}`, { method: 'PUT', body: fields }),
  deleteClient: (id) => request(`/clients/${id}`, { method: 'DELETE' }),

  // Staff
  getStaff: () => request('/staff'),
  addStaff: (member) => request('/staff', {
    method: 'POST',
    body: { ...member, certifications: member.certifications || [] },
  }),
  updateStaff: (id, fields) => request(`/staff/${id}`, { method: 'PUT', body: fields }),

  // Services
  getServices: () => request('/services'),
  updateService: (id, fields) => request(`/services/${id}`, { method: 'PUT', body: fields }),

  // Enquiries
  getEnquiries: () => request('/enquiries'),
  addEnquiry: (enquiry) => request('/enquiries', { method: 'POST', body: enquiry }),
  updateEnquiry: (id, fields) => request(`/enquiries/${id}`, { method: 'PUT', body: fields }),

  async convertEnquiryToClient(enquiryId) {
    const enquiries = await this.getEnquiries();
    const enq = enquiries.find(e => e.id === enquiryId);
    if (!enq) throw new Error('Enquiry not found');

    const newClient = await this.addClient({
      name: enq.name,
      phone: enq.phone,
      email: enq.email || '',
      address: enq.area ? `${enq.area} (full address to be updated on home visit)` : 'Address to be updated during initial home visit',
      emergencyContact: 'Pending',
      requiredService: enq.serviceInterested,
      status: 'Active',
      notes: `Converted from enquiry ${enq.id}. Note: ${enq.message || ''}`,
      history: [{ date: today(), action: 'Converted from Enquiry', notes: `Enquiry #${enq.id}` }],
    });

    await this.updateEnquiry(enquiryId, { status: 'Converted' });
    return newClient;
  },

  // Assignments (the server also updates staff availability and client history)
  getAssignments: () => request('/assignments'),
  createAssignment: (assignment) => request('/assignments', { method: 'POST', body: assignment }),
  updateAssignmentStatus: (id, status) => request(`/assignments/${id}`, { method: 'PUT', body: { status } }),

  // Notifications (admin bell)
  getNotifications: () => request('/notifications'),
  sendTestAlert: () => request('/alerts/test', { method: 'POST' }),
  markNotificationsRead: (ids) => request('/notifications/read', { method: 'POST', body: ids ? { ids } : { all: true } }),
};
