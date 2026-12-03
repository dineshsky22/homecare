import React, { useState } from 'react';
import { 
  HeartPulse, 
  Home, 
  Baby, 
  Utensils, 
  Check, 
  Edit3, 
  Plus, 
  IndianRupee, 
  ShieldCheck,
  Clock,
  Sparkles,
  CalendarCheck
} from 'lucide-react';

export default function ServiceManagement({ services, onUpdateService, assignments }) {
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    hourlyRate: 0,
    dailyRate: 0,
    description: ''
  });

  const getIcon = (name) => {
    switch (name) {
      case 'Patient Care': return <HeartPulse className="w-6 h-6 text-rose-600" />;
      case 'Home Care': return <Home className="w-6 h-6 text-blue-600" />;
      case 'Child Care': return <Baby className="w-6 h-6 text-amber-600" />;
      case 'Cooking': return <Utensils className="w-6 h-6 text-emerald-600" />;
      default: return <Sparkles className="w-6 h-6 text-teal-600" />;
    }
  };

  const startEdit = (srv) => {
    setEditingService(srv);
    setFormData({
      hourlyRate: srv.hourlyRate,
      dailyRate: srv.dailyRate,
      description: srv.description
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editingService) {
      onUpdateService(editingService.id, formData);
      setEditingService(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview intro */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Available Home Care Services</h2>
          <p className="text-xs text-slate-500 mt-1">
            Configure rates, service scope, and track active client requests across Patient Care, Home Care, Child Care & Cooking.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
            4 Core Specialized Verticals
          </span>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((srv) => {
          const serviceActiveCount = assignments.filter(a => a.serviceType === srv.name && a.status === 'Active').length;
          const isEditing = editingService?.id === srv.id;

          return (
            <div 
              key={srv.id} 
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden hover:border-teal-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="p-6">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center">
                      {getIcon(srv.name)}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-800">{srv.name}</h3>
                      <span className="text-xs font-mono text-slate-400">{srv.id}</span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    {serviceActiveCount} Active Requests
                  </span>
                </div>

                {!isEditing ? (
                  <>
                    <p className="text-xs text-slate-600 leading-relaxed min-h-[36px]">
                      {srv.description}
                    </p>

                    {/* Rates block */}
                    <div className="mt-5 grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Hourly Rate</span>
                        <span className="text-lg font-bold text-slate-800 flex items-center mt-0.5">
                          ₹{srv.hourlyRate} <span className="text-xs font-normal text-slate-500 ml-1">/ hr</span>
                        </span>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Full Day (8-10h)</span>
                        <span className="text-lg font-bold text-teal-700 flex items-center mt-0.5">
                          ₹{srv.dailyRate} <span className="text-xs font-normal text-slate-500 ml-1">/ day</span>
                        </span>
                      </div>
                    </div>

                    {/* Features list */}
                    <div className="mt-5">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">Key Deliverables</h4>
                      <ul className="space-y-2">
                        {srv.features?.map((f, i) => (
                          <li key={i} className="text-xs text-slate-600 flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <form onSubmit={handleSave} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                      <textarea
                        rows="2"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-teal-500"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Hourly Rate (₹)</label>
                        <input
                          type="number"
                          value={formData.hourlyRate}
                          onChange={(e) => setFormData({...formData, hourlyRate: Number(e.target.value)})}
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-teal-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Daily Rate (₹)</label>
                        <input
                          type="number"
                          value={formData.dailyRate}
                          onChange={(e) => setFormData({...formData, dailyRate: Number(e.target.value)})}
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-teal-500"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingService(null)}
                        className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs text-white bg-teal-600 hover:bg-teal-700 font-semibold rounded-lg"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {!isEditing && (
                <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Service SLA: Immediate 24h deployment</span>
                  <button
                    onClick={() => startEdit(srv)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Rates & Details
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
