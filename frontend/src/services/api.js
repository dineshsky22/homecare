import { 
  initialClients, 
  initialStaff, 
  initialServices, 
  initialEnquiries, 
  initialAssignments,
  API_BASE_URL 
} from '../data/initialData';

// Helper to interact with LocalStorage as offline fallback & seamless sync
const loadFromStorage = (key, fallback) => {
  try {
    const data = localStorage.getItem(`homecare_${key}`);
    return data ? JSON.parse(data) : fallback;
  } catch (e) {
    return fallback;
  }
};

const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(`homecare_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error("Storage error:", e);
  }
};

export const apiService = {
  // Clients
  async getClients() {
    try {
      const res = await fetch(`${API_BASE_URL}/clients`);
      if (res.ok) {
        const data = await res.json();
        saveToStorage('clients', data);
        return data;
      }
    } catch (e) {
      // Backend not running, use LocalStorage/fallback
    }
    return loadFromStorage('clients', initialClients);
  },

  async addClient(client) {
    const clients = await this.getClients();
    const newClient = {
      ...client,
      id: client.id || `CL-${Math.floor(100 + Math.random() * 900)}`,
      registeredDate: client.registeredDate || new Date().toISOString().split('T')[0],
      history: client.history || [{ date: new Date().toISOString().split('T')[0], action: 'Client Registered', notes: 'Initial intake' }]
    };

    try {
      await fetch(`${API_BASE_URL}/clients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClient)
      });
    } catch (e) {}

    const updated = [newClient, ...clients];
    saveToStorage('clients', updated);
    return newClient;
  },

  async updateClient(id, updatedFields) {
    const clients = await this.getClients();
    const index = clients.findIndex(c => c.id === id);
    if (index !== -1) {
      clients[index] = { ...clients[index], ...updatedFields };
      try {
        await fetch(`${API_BASE_URL}/clients/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(clients[index])
        });
      } catch (e) {}
      saveToStorage('clients', clients);
      return clients[index];
    }
    return null;
  },

  async deleteClient(id) {
    let clients = await this.getClients();
    clients = clients.filter(c => c.id !== id);
    try {
      await fetch(`${API_BASE_URL}/clients/${id}`, { method: 'DELETE' });
    } catch (e) {}
    saveToStorage('clients', clients);
    return true;
  },

  // Staff
  async getStaff() {
    try {
      const res = await fetch(`${API_BASE_URL}/staff`);
      if (res.ok) {
        const data = await res.json();
        saveToStorage('staff', data);
        return data;
      }
    } catch (e) {}
    return loadFromStorage('staff', initialStaff);
  },

  async addStaff(member) {
    const staffList = await this.getStaff();
    const newStaff = {
      ...member,
      id: member.id || `ST-${String(staffList.length + 1).padStart(2, '0')}`,
      availability: member.availability || 'Available',
      rating: member.rating || 5.0,
      certifications: member.certifications || []
    };

    try {
      await fetch(`${API_BASE_URL}/staff`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStaff)
      });
    } catch (e) {}

    const updated = [newStaff, ...staffList];
    saveToStorage('staff', updated);
    return newStaff;
  },

  async updateStaff(id, updatedFields) {
    const staffList = await this.getStaff();
    const index = staffList.findIndex(s => s.id === id);
    if (index !== -1) {
      staffList[index] = { ...staffList[index], ...updatedFields };
      try {
        await fetch(`${API_BASE_URL}/staff/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(staffList[index])
        });
      } catch (e) {}
      saveToStorage('staff', staffList);
      return staffList[index];
    }
    return null;
  },

  // Services
  async getServices() {
    try {
      const res = await fetch(`${API_BASE_URL}/services`);
      if (res.ok) {
        const data = await res.json();
        saveToStorage('services', data);
        return data;
      }
    } catch (e) {}
    return loadFromStorage('services', initialServices);
  },

  async updateService(id, updatedFields) {
    const services = await this.getServices();
    const index = services.findIndex(s => s.id === id);
    if (index !== -1) {
      services[index] = { ...services[index], ...updatedFields };
      try {
        await fetch(`${API_BASE_URL}/services/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(services[index])
        });
      } catch (e) {}
      saveToStorage('services', services);
      return services[index];
    }
    return null;
  },

  // Enquiries
  async getEnquiries() {
    try {
      const res = await fetch(`${API_BASE_URL}/enquiries`);
      if (res.ok) {
        const data = await res.json();
        saveToStorage('enquiries', data);
        return data;
      }
    } catch (e) {}
    return loadFromStorage('enquiries', initialEnquiries);
  },

  async addEnquiry(enquiry) {
    const enquiries = await this.getEnquiries();
    const newEnquiry = {
      ...enquiry,
      id: enquiry.id || `ENQ-${Math.floor(200 + Math.random() * 800)}`,
      date: enquiry.date || new Date().toISOString().split('T')[0],
      status: enquiry.status || 'New'
    };

    try {
      await fetch(`${API_BASE_URL}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEnquiry)
      });
    } catch (e) {}

    const updated = [newEnquiry, ...enquiries];
    saveToStorage('enquiries', updated);
    return newEnquiry;
  },

  async updateEnquiry(id, updatedFields) {
    const enquiries = await this.getEnquiries();
    const index = enquiries.findIndex(e => e.id === id);
    if (index !== -1) {
      enquiries[index] = { ...enquiries[index], ...updatedFields };
      try {
        await fetch(`${API_BASE_URL}/enquiries/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(enquiries[index])
        });
      } catch (e) {}
      saveToStorage('enquiries', enquiries);
      return enquiries[index];
    }
    return null;
  },

  // Convert enquiry to client
  async convertEnquiryToClient(enquiryId) {
    const enquiries = await this.getEnquiries();
    const enq = enquiries.find(e => e.id === enquiryId);
    if (!enq) return null;

    const newClient = await this.addClient({
      name: enq.name,
      phone: enq.phone,
      email: enq.email || '',
      address: 'Address to be updated during initial home visit',
      emergencyContact: 'Pending',
      requiredService: enq.serviceInterested,
      status: 'Active',
      notes: `Converted from enquiry ${enq.id}. Note: ${enq.message || ''}`,
      history: [
        { date: new Date().toISOString().split('T')[0], action: 'Converted from Enquiry', notes: `Enquiry #${enq.id}` }
      ]
    });

    await this.updateEnquiry(enquiryId, { status: 'Converted' });
    return newClient;
  },

  // Assignments
  async getAssignments() {
    try {
      const res = await fetch(`${API_BASE_URL}/assignments`);
      if (res.ok) {
        const data = await res.json();
        saveToStorage('assignments', data);
        return data;
      }
    } catch (e) {}
    return loadFromStorage('assignments', initialAssignments);
  },

  async createAssignment(assignment) {
    const assignments = await this.getAssignments();
    const newAssignment = {
      ...assignment,
      id: assignment.id || `ASG-${Math.floor(300 + Math.random() * 700)}`,
      status: assignment.status || 'Active'
    };

    // Update staff availability and client history
    await this.updateStaff(assignment.staffId, {
      availability: 'Assigned',
      currentAssignment: `${assignment.clientId} (${assignment.clientName})`
    });

    const clients = await this.getClients();
    const client = clients.find(c => c.id === assignment.clientId);
    if (client) {
      const history = client.history || [];
      history.push({
        date: assignment.startDate || new Date().toISOString().split('T')[0],
        action: 'Staff Assigned',
        notes: `Assigned: ${assignment.staffName} for ${assignment.serviceType}`
      });
      await this.updateClient(assignment.clientId, { status: 'Active', history });
    }

    try {
      await fetch(`${API_BASE_URL}/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAssignment)
      });
    } catch (e) {}

    const updated = [newAssignment, ...assignments];
    saveToStorage('assignments', updated);
    return newAssignment;
  },

  async updateAssignmentStatus(id, newStatus) {
    const assignments = await this.getAssignments();
    const asg = assignments.find(a => a.id === id);
    if (asg) {
      asg.status = newStatus;
      if (newStatus === 'Completed' || newStatus === 'Cancelled') {
        await this.updateStaff(asg.staffId, {
          availability: 'Available',
          currentAssignment: 'None'
        });
      }
      saveToStorage('assignments', assignments);
      return asg;
    }
    return null;
  }
};
