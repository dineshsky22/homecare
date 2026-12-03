import React, { useState } from 'react';
import { 
  HelpCircle, 
  Plus, 
  Search, 
  PhoneCall, 
  Mail, 
  Calendar, 
  ArrowRight, 
  UserCheck, 
  Clock, 
  CheckCircle2, 
  X,
  MessageSquare,
  Sparkles
} from 'lucide-react';

export default function EnquiryManagement({ 
  enquiries, 
  onAddEnquiry, 
  onUpdateEnquiry, 
  onConvertEnquiry 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [convertingId, setConvertingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    serviceInterested: 'Patient Care',
    message: '',
    priority: 'Medium',
    status: 'New',
    followUpDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert('Please fill customer name and phone');
      return;
    }
    onAddEnquiry(formData);
    setIsModalOpen(false);
    setFormData({
      name: '',
      phone: '',
      email: '',
      serviceInterested: 'Patient Care',
      message: '',
      priority: 'Medium',
      status: 'New',
      followUpDate: new Date().toISOString().split('T')[0],
      notes: ''
    });
  };

  const handleConvert = async (enquiryId) => {
    if (window.confirm('Convert this customer enquiry into a registered client?')) {
      setConvertingId(enquiryId);
      await onConvertEnquiry(enquiryId);
      setConvertingId(null);
    }
  };

  const filteredEnquiries = enquiries.filter(enq => {
    const matchesSearch = 
      enq.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enq.phone.includes(searchTerm) ||
      (enq.message && enq.message.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'All' || enq.status === statusFilter;
    const matchesService = serviceFilter === 'All' || enq.serviceInterested === serviceFilter;
    return matchesSearch && matchesStatus && matchesService;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Customer Enquiries & Lead Pipeline</h2>
          <p className="text-xs text-slate-500">Capture queries, track scheduled follow-ups, and convert leads into clients with 1-click</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-sm transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Log New Enquiry
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input 
            type="text" 
            placeholder="Search prospect name, phone, details..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500 focus:bg-white"
          />
        </div>

        <div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500 text-slate-700"
          >
            <option value="All">All Pipeline Statuses</option>
            <option value="New">New / Uncontacted</option>
            <option value="Contacted">Contacted / Follow-up</option>
            <option value="Converted">Converted to Client</option>
            <option value="Closed">Closed / Lost</option>
          </select>
        </div>

        <div>
          <select 
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500 text-slate-700"
          >
            <option value="All">All Desired Services</option>
            <option value="Patient Care">Patient Care</option>
            <option value="Home Care">Home Care</option>
            <option value="Child Care">Child Care</option>
            <option value="Cooking">Cooking</option>
          </select>
        </div>
      </div>

      {/* Enquiry Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEnquiries.map((enq) => {
          const isConverted = enq.status === 'Converted';

          return (
            <div 
              key={enq.id}
              className={`bg-white rounded-2xl border ${isConverted ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200/80'} p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{enq.name}</h3>
                    <span className="text-xs font-mono text-slate-400">{enq.id} • {enq.date}</span>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    enq.status === 'New' ? 'bg-amber-100 text-amber-800' :
                    enq.status === 'Contacted' ? 'bg-blue-100 text-blue-800' :
                    enq.status === 'Converted' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {enq.status}
                  </span>
                </div>

                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">
                  <span>Interest:</span>
                  <strong className="text-teal-700">{enq.serviceInterested}</strong>
                </div>
                {enq.source && (
                  <span className="mt-2 ml-2 inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-green-100 text-green-800">
                    {enq.source}
                  </span>
                )}

                <p className="mt-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 min-h-[50px] line-clamp-3">
                  "{enq.message || 'No inquiry notes provided'}"
                </p>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <PhoneCall className="w-3.5 h-3.5 text-teal-600" />
                    <span className="font-semibold text-slate-800">{enq.phone}</span>
                  </div>
                  {enq.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{enq.email}</span>
                    </div>
                  )}
                  {enq.followUpDate && (
                    <div className="flex items-center gap-2 text-slate-500 pt-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" />
                      <span>Follow-up: <strong>{enq.followUpDate}</strong></span>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <select
                  value={enq.status}
                  onChange={(e) => onUpdateEnquiry(enq.id, { status: e.target.value })}
                  disabled={isConverted}
                  className="text-xs px-2 py-1 bg-slate-100 rounded-lg border border-slate-200 focus:outline-teal-500 cursor-pointer disabled:opacity-50"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Converted">Converted</option>
                  <option value="Closed">Closed</option>
                </select>

                {!isConverted ? (
                  <button
                    onClick={() => handleConvert(enq.id)}
                    disabled={convertingId === enq.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Convert to Client
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Registered Client
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">Register New Enquiry</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Customer / Family Contact Name *</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Anand Kumar"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input 
                    type="text" 
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="+91 99887 76655"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Service Required</label>
                  <select 
                    value={formData.serviceInterested}
                    onChange={(e) => setFormData({...formData, serviceInterested: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500 bg-white"
                  >
                    <option value="Patient Care">Patient Care</option>
                    <option value="Home Care">Home Care</option>
                    <option value="Child Care">Child Care</option>
                    <option value="Cooking">Cooking</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email (Optional)</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="customer@email.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Requirement Details</label>
                <textarea 
                  rows="3"
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  placeholder="Describe patient condition, baby age, timing requirements..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Follow-up Date</label>
                  <input 
                    type="date" 
                    value={formData.followUpDate}
                    onChange={(e) => setFormData({...formData, followUpDate: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Priority</label>
                  <select 
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500 bg-white"
                  >
                    <option value="High">High (Immediate)</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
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
                  Save Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
