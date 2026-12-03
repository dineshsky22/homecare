import React, { useState } from 'react';
import { 
  CalendarCheck, 
  Plus, 
  Search, 
  Clock, 
  User, 
  UserCheck, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  X,
  Calendar,
  BriefcaseMedical
} from 'lucide-react';
import WhatsAppIcon from './public/WhatsAppIcon';
import { BUSINESS_NAME } from '@/config/contact';

// wa.me needs country code + digits only; assume India (+91) for 10-digit numbers
const toWhatsAppNumber = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
};

// Pre-filled WhatsApp message telling the caregiver about their new duty
const staffWhatsAppLink = (asg, staffMember, client) => {
  const lines = [
    `Hi ${staffMember?.name || asg.staffName}, you have a new duty from ${BUSINESS_NAME}.`,
    ``,
    `*Assignment:* ${asg.id}`,
    `*Client:* ${asg.clientName}${client?.phone ? ` (${client.phone})` : ''}`,
    client?.address ? `*Address:* ${client.address}` : null,
    `*Service:* ${asg.serviceType}`,
    `*Dates:* ${asg.startDate || '-'} to ${asg.endDate || '-'}`,
    `*Shift:* ${asg.shiftTime || '-'}`,
    asg.notes ? `*Instructions:* ${asg.notes}` : null,
    ``,
    `Please reply to confirm.`,
  ].filter(line => typeof line === 'string'); // drops optional lines that are empty, keeps blank spacer lines
  return `https://wa.me/${toWhatsAppNumber(staffMember?.phone)}?text=${encodeURIComponent(lines.join('\n'))}`;
};

export default function StaffAssignmentManagement({ 
  assignments, 
  clients, 
  staff, 
  onCreateAssignment, 
  onUpdateStatus,
  prefilledClient,
  onClearPrefilledClient
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(Boolean(prefilledClient));

  // Form state
  const [formData, setFormData] = useState({
    clientId: prefilledClient?.id || '',
    staffId: '',
    serviceType: prefilledClient?.requiredService || '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    shiftTime: '08:00 AM - 04:00 PM',
    notes: ''
  });

  // When prefilledClient changes, open modal
  React.useEffect(() => {
    if (prefilledClient) {
      setFormData(prev => ({
        ...prev,
        clientId: prefilledClient.id,
        serviceType: prefilledClient.requiredService
      }));
      setIsModalOpen(true);
    }
  }, [prefilledClient]);

  const availableStaffForService = staff.filter(s => 
    s.category === formData.serviceType && s.availability === 'Available'
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.clientId || !formData.staffId) {
      alert('Please select both a Client and a Staff member.');
      return;
    }

    const selectedClientObj = clients.find(c => c.id === formData.clientId);
    const selectedStaffObj = staff.find(s => s.id === formData.staffId);

    onCreateAssignment({
      ...formData,
      clientName: selectedClientObj?.name || 'Client',
      staffName: selectedStaffObj?.name || 'Staff'
    });

    setIsModalOpen(false);
    setFormData(f => ({ ...f, clientId: '', staffId: '', serviceType: '', notes: '' }));
    if (onClearPrefilledClient) onClearPrefilledClient();
  };

  const filteredAssignments = assignments.filter(a => {
    const q = searchTerm.toLowerCase();
    const matchesSearch = [a.clientName, a.staffName, a.serviceType].some(v => (v || '').toLowerCase().includes(q));
    const matchesStatus = statusFilter === 'All' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusClass = (status) =>
    status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
    status === 'Completed' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
    'bg-rose-50 text-rose-700 border border-rose-200';

  // Notify / Complete / Cancel buttons, shared by the desktop table and the phone cards
  const renderActions = (asg) => (
    asg.status === 'Active' ? (
                      <div className="flex items-center justify-end flex-wrap gap-2">
                        {(() => {
                          const member = staff.find(st => st.id === asg.staffId);
                          if (!member?.phone) return null;
                          return (
                            <a
                              href={staffWhatsAppLink(asg, member, clients.find(c => c.id === asg.clientId))}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200"
                              title={`Send duty details to ${member.name} on WhatsApp`}
                            >
                              <WhatsAppIcon className="w-3.5 h-3.5" /> Notify staff
                            </a>
                          );
                        })()}
                        <button
                          onClick={() => onUpdateStatus(asg.id, 'Completed')}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                          title="Mark Assignment Completed"
                        >
                          Complete
                        </button>
                        <button
                          onClick={() => onUpdateStatus(asg.id, 'Cancelled')}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                          title="Cancel Assignment"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Archived</span>
                    )
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Staff Assignment & Scheduling</h2>
          <p className="text-xs text-slate-500">Pair qualified caregivers with client requests and monitor active shifts</p>
        </div>
        <button
          onClick={() => {
            setIsModalOpen(true);
            if (!formData.clientId && clients.length > 0) {
              // Service always comes from the client's profile
              setFormData(f => ({ ...f, clientId: clients[0].id, serviceType: clients[0].requiredService, staffId: '' }));
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-sm transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Create New Assignment
        </button>
      </div>

      {/* Filter bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input 
            type="text" 
            placeholder="Search by client, caregiver name or service..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500"
          />
        </div>

        <div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500 text-slate-700 cursor-pointer"
          >
            <option value="All">All Assignment Statuses</option>
            <option value="Active">Active / Ongoing</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Assignments Table */}
      {/* Phone: one card per assignment */}
      <div className="md:hidden space-y-3">
        {filteredAssignments.map((asg) => (
          <div key={asg.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-slate-800 truncate">{asg.clientName} <span className="text-[11px] text-slate-400 font-mono">{asg.clientId}</span></p>
                <p className="text-xs text-teal-700 font-semibold truncate">{asg.staffName} <span className="text-[11px] text-slate-400 font-mono">{asg.staffId}</span></p>
              </div>
              <span className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold ${statusClass(asg.status)}`}>{asg.status}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-slate-500">
              <span className="px-2.5 py-0.5 rounded-full font-semibold bg-teal-50 text-teal-800 border border-teal-200">{asg.serviceType}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-slate-400" />{asg.shiftTime}</span>
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3 text-slate-400" />{asg.startDate} to {asg.endDate}</span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] text-slate-400 font-mono">{asg.id}</span>
              {renderActions(asg)}
            </div>
          </div>
        ))}
        {filteredAssignments.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/80 px-6 py-12 text-center text-sm text-slate-400">
            No staff assignments found. Create a new assignment above.
          </div>
        )}
      </div>

      {/* Tablet / desktop: table */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200/80 uppercase font-semibold">
              <tr>
                <th className="px-5 py-3.5">Assignment ID</th>
                <th className="px-5 py-3.5">Client</th>
                <th className="px-5 py-3.5">Assigned Staff</th>
                <th className="px-5 py-3.5">Service & Shift</th>
                <th className="px-5 py-3.5">Duration</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAssignments.map((asg) => (
                <tr key={asg.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-5 py-4 font-mono font-semibold text-slate-600">
                    {asg.id}
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-slate-800 text-sm">{asg.clientName}</div>
                    <span className="text-[11px] text-slate-400 font-mono">{asg.clientId}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-teal-700">{asg.staffName}</div>
                    <span className="text-[11px] text-slate-400 font-mono">{asg.staffId}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800 border border-teal-200">
                      {asg.serviceType}
                    </span>
                    <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {asg.shiftTime}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    <div className="flex items-center gap-1 font-medium">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {asg.startDate} to {asg.endDate}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${statusClass(asg.status)}`}>
                      {asg.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {renderActions(asg)}
                  </td>
                </tr>
              ))}

              {filteredAssignments.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-400">
                    No staff assignments found. Create a new assignment above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal for Creating Assignment */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">Assign Staff to Client</h3>
              <button 
                onClick={() => {
                  setIsModalOpen(false);
                  if (onClearPrefilledClient) onClearPrefilledClient();
                }} 
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75dvh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Select Client *</label>
                <select 
                  required
                  value={formData.clientId}
                  onChange={(e) => {
                    const cId = e.target.value;
                    const cl = clients.find(c => c.id === cId);
                    setFormData({
                      ...formData,
                      clientId: cId,
                      serviceType: cl ? cl.requiredService : '',
                      staffId: ''
                    });
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500 bg-white"
                >
                  <option value="">-- Choose a Client --</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.id}) - {c.requiredService} [{c.status}]
                    </option>
                  ))}
                </select>
              </div>

              {formData.clientId && (
                <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-teal-50 border border-teal-100">
                  <div>
                    <p className="text-[11px] font-semibold text-teal-700 uppercase tracking-wider">Service (from client profile)</p>
                    <p className="text-sm font-bold text-teal-900">{formData.serviceType || 'Not set'}</p>
                  </div>
                  <p className="text-[11px] text-teal-700 text-right max-w-[50%]">To change it, edit the client in Client Management.</p>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Assign Staff Member (Showing Available in {formData.serviceType}) *
                </label>
                <select 
                  required
                  value={formData.staffId}
                  onChange={(e) => setFormData({...formData, staffId: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500 bg-white"
                >
                  <option value="">-- Select Available Caregiver --</option>
                  {availableStaffForService.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role}) - Exp: {s.experience} ⭐ {s.rating}
                    </option>
                  ))}
                </select>
                {availableStaffForService.length === 0 && (
                  <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    No staff currently 'Available' in this category. You can update staff availability in Staff Management tab.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Start Date *</label>
                  <input 
                    type="date"
                    required 
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">End Date *</label>
                  <input 
                    type="date"
                    required 
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Daily Shift Hours</label>
                <input 
                  type="text" 
                  value={formData.shiftTime}
                  onChange={(e) => setFormData({...formData, shiftTime: e.target.value})}
                  placeholder="e.g. 08:00 AM - 04:00 PM or 24/7 Live-in"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assignment Instructions</label>
                <textarea 
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Specific client instructions, dietary precautions, medications..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                />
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
                  disabled={availableStaffForService.length === 0 && !formData.staffId}
                  className="px-5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 rounded-xl shadow-sm cursor-pointer"
                >
                  Confirm Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
