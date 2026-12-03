import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  Edit3, 
  History, 
  CheckCircle, 
  Clock, 
  X,
  FileText,
  AlertCircle
} from 'lucide-react';

export default function ClientManagement({ 
  clients, 
  onAddClient, 
  onUpdateClient,
  onAssignStaffClick 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [historyModalClient, setHistoryModalClient] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    emergencyContact: '',
    requiredService: 'Patient Care',
    status: 'Active',
    notes: ''
  });

  const openAddModal = () => {
    setSelectedClient(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      address: '',
      emergencyContact: '',
      requiredService: 'Patient Care',
      status: 'Active',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (client) => {
    setSelectedClient(client);
    setFormData({
      name: client.name,
      phone: client.phone,
      email: client.email,
      address: client.address,
      emergencyContact: client.emergencyContact,
      requiredService: client.requiredService,
      status: client.status,
      notes: client.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert('Please fill in Client Name and Phone number');
      return;
    }

    if (selectedClient) {
      onUpdateClient(selectedClient.id, formData);
    } else {
      onAddClient(formData);
    }
    setIsModalOpen(false);
  };

  const filteredClients = clients.filter(c => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.address.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesService = serviceFilter === 'All' || c.requiredService === serviceFilter;
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesService && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Client Directory & Intake</h2>
          <p className="text-xs text-slate-500">Manage client profiles, service requirements, and assignment history</p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-sm transition-all cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Register New Client
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input 
            type="text" 
            placeholder="Search by name, phone, ID, or area..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500 focus:bg-white transition-all"
          />
        </div>

        <div>
          <select 
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500 text-slate-700 cursor-pointer"
          >
            <option value="All">All Services</option>
            <option value="Patient Care">Patient Care</option>
            <option value="Home Care">Home Care</option>
            <option value="Child Care">Child Care</option>
            <option value="Cooking">Cooking</option>
          </select>
        </div>

        <div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500 text-slate-700 cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending Assignment</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Client Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
        {filteredClients.map((client) => (
          <div 
            key={client.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-teal-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              {/* Card top */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-100 text-teal-700 font-bold flex items-center justify-center text-sm">
                    {client.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{client.name}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs font-mono text-slate-400">{client.id}</span>
                      <span className="text-xs text-slate-300">•</span>
                      <span className="text-xs text-slate-500">Reg: {client.registeredDate}</span>
                    </div>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  client.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                  client.status === 'Pending' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                  'bg-slate-100 text-slate-600'
                }`}>
                  {client.status}
                </span>
              </div>

              {/* Service Required Tag */}
              <div className="mb-4 inline-block">
                <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-teal-600/10 text-teal-800 border border-teal-200/70">
                  Required Service: {client.requiredService}
                </span>
              </div>

              {/* Details List */}
              <div className="space-y-2 text-xs text-slate-600 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-medium text-slate-700">{client.phone}</span>
                </div>
                {client.email && (
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{client.email}</span>
                  </div>
                )}
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{client.address}</span>
                </div>
                <div className="flex items-center gap-2.5 pt-1 text-slate-500">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>Emergency: <strong className="text-slate-700 font-medium">{client.emergencyContact}</strong></span>
                </div>
              </div>

              {client.notes && (
                <p className="mt-3 text-xs text-slate-500 italic bg-amber-50/50 p-2.5 rounded-lg border border-amber-100">
                  "{client.notes}"
                </p>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
              <button 
                onClick={() => setHistoryModalClient(client)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <History className="w-3.5 h-3.5" />
                Service History ({client.history ? client.history.length : 0})
              </button>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => openEditModal(client)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </button>
                {client.status === 'Pending' && (
                  <button 
                    onClick={() => onAssignStaffClick(client)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-xs"
                  >
                    Assign Staff
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredClients.length === 0 && (
          <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-slate-200">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="font-semibold text-slate-700">No clients found</h4>
            <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or register a new client</p>
            <button 
              onClick={openAddModal}
              className="mt-4 px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-semibold"
            >
              Register First Client
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Client Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">
                {selectedClient ? 'Edit Client Details' : 'Register New Client'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75dvh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="client@gmail.com"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Emergency Contact</label>
                  <input 
                    type="text" 
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                    placeholder="Kin Name & Phone"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Complete Address *</label>
                <textarea 
                  required
                  rows="2"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  placeholder="Door No, Street, Locality, City & Pincode"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Required Service</label>
                  <select 
                    value={formData.requiredService}
                    onChange={(e) => setFormData({...formData, requiredService: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500 bg-white"
                  >
                    <option value="Patient Care">Patient Care</option>
                    <option value="Home Care">Home Care</option>
                    <option value="Child Care">Child Care</option>
                    <option value="Cooking">Cooking</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500 bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Pending">Pending Assignment</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Medical or Service Notes</label>
                <textarea 
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Special instructions, health conditions, preferred timings..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                ></textarea>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm"
                >
                  {selectedClient ? 'Update Client' : 'Register Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Service History Modal */}
      {historyModalClient && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Service Timeline</h3>
                <p className="text-xs text-slate-400">{historyModalClient.name} ({historyModalClient.id})</p>
              </div>
              <button 
                onClick={() => setHistoryModalClient(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[70dvh] overflow-y-auto">
              <div className="relative border-l-2 border-teal-200 ml-3 pl-5 space-y-6">
                {(historyModalClient.history || []).map((item, idx) => (
                  <div key={idx} className="relative group">
                    <span className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-teal-600 border-2 border-white shadow-xs"></span>
                    <span className="text-[11px] font-mono text-slate-400 block">{item.date}</span>
                    <h4 className="font-semibold text-sm text-slate-800 mt-0.5">{item.action}</h4>
                    <p className="text-xs text-slate-600 mt-1">{item.notes}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                <button
                  onClick={() => setHistoryModalClient(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
                >
                  Close History
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
