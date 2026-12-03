import React, { useState } from 'react';
import { 
  UserCheck, 
  UserPlus, 
  Search, 
  Star, 
  MapPin, 
  Phone, 
  Mail, 
  Award, 
  CheckCircle, 
  Clock, 
  X,
  Briefcase
} from 'lucide-react';

export default function StaffManagement({ staff, onAddStaff, onUpdateStaff }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    category: 'Patient Care',
    phone: '',
    email: '',
    address: '',
    experience: '3 years',
    availability: 'Available',
    certifications: ''
  });

  const openAddModal = () => {
    setSelectedStaff(null);
    setFormData({
      name: '',
      role: '',
      category: 'Patient Care',
      phone: '',
      email: '',
      address: '',
      experience: '3 years',
      availability: 'Available',
      certifications: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (member) => {
    setSelectedStaff(member);
    setFormData({
      name: member.name,
      role: member.role,
      category: member.category,
      phone: member.phone,
      email: member.email,
      address: member.address,
      experience: member.experience,
      availability: member.availability,
      certifications: Array.isArray(member.certifications) ? member.certifications.join(', ') : ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert('Name and phone are required');
      return;
    }

    const payload = {
      ...formData,
      certifications: formData.certifications.split(',').map(s => s.trim()).filter(Boolean)
    };

    if (selectedStaff) {
      onUpdateStaff(selectedStaff.id, payload);
    } else {
      onAddStaff(payload);
    }
    setIsModalOpen(false);
  };

  const filteredStaff = staff.filter(s => {
    const matchesSearch = 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.phone.includes(searchTerm);
    
    const matchesCategory = categoryFilter === 'All' || s.category === categoryFilter;
    const matchesAvailability = availabilityFilter === 'All' || s.availability === availabilityFilter;
    return matchesSearch && matchesCategory && matchesAvailability;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Staff Profiles & Availability Tracking</h2>
          <p className="text-xs text-slate-500">Manage verified nurses, home aides, child specialists and nutritional cooks</p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-sm transition-all cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Add Care Staff
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input 
            type="text" 
            placeholder="Search staff by name, role, phone..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500 focus:bg-white"
          />
        </div>

        <div>
          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500 text-slate-700"
          >
            <option value="All">All Categories</option>
            <option value="Patient Care">Patient Care</option>
            <option value="Home Care">Home Care</option>
            <option value="Child Care">Child Care</option>
            <option value="Cooking">Cooking</option>
          </select>
        </div>

        <div>
          <select 
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-teal-500 text-slate-700"
          >
            <option value="All">All Availability</option>
            <option value="Available">Available for Deployment</option>
            <option value="Assigned">Currently Assigned</option>
            <option value="On Leave">On Leave</option>
          </select>
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredStaff.map((member) => (
          <div 
            key={member.id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-teal-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-teal-100/60 border border-teal-200 text-teal-800 font-bold flex items-center justify-center text-base">
                    {member.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{member.name}</h3>
                    <p className="text-xs text-teal-700 font-medium">{member.role}</p>
                    <span className="text-[11px] font-mono text-slate-400">{member.id}</span>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  member.availability === 'Available' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                  member.availability === 'Assigned' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                  'bg-rose-50 text-rose-700 border border-rose-200'
                }`}>
                  {member.availability}
                </span>
              </div>

              {/* Service vertical badge */}
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                  {member.category}
                </span>
                <span className="flex items-center gap-1 font-semibold text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {member.rating || 4.9}
                </span>
              </div>

              {/* Contact info */}
              <div className="mt-4 space-y-1.5 text-xs text-slate-600 bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{member.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{member.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                  <span>Experience: <strong>{member.experience}</strong></span>
                </div>
              </div>

              {/* Current assignment if any */}
              {member.availability === 'Assigned' && member.currentAssignment && (
                <div className="mt-3 p-2.5 rounded-lg bg-blue-50/60 border border-blue-100 text-[11px] text-blue-800">
                  <span className="font-semibold block">Current Assignment:</span>
                  <span>{member.currentAssignment}</span>
                </div>
              )}

              {/* Certifications tags */}
              {member.certifications && member.certifications.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {member.certifications.map((cert, idx) => (
                    <span key={idx} className="text-[10px] font-medium bg-teal-50 text-teal-800 border border-teal-200/60 px-2 py-0.5 rounded-md">
                      {cert}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Verified ID & Background</span>
              <button 
                onClick={() => openEditModal(member)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200"
              >
                Edit Profile
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">
                {selectedStaff ? 'Edit Staff Profile' : 'Add Care Staff Member'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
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
                    placeholder="Staff Full Name"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Designation / Role *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    placeholder="e.g. Registered Nurse"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Service Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500 bg-white"
                  >
                    <option value="Patient Care">Patient Care</option>
                    <option value="Home Care">Home Care</option>
                    <option value="Child Care">Child Care</option>
                    <option value="Cooking">Cooking</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Availability Status</label>
                  <select 
                    value={formData.availability}
                    onChange={(e) => setFormData({...formData, availability: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500 bg-white"
                  >
                    <option value="Available">Available</option>
                    <option value="Assigned">Assigned</option>
                    <option value="On Leave">On Leave</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="+91 98401 23456"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Experience</label>
                  <input 
                    type="text" 
                    value={formData.experience}
                    onChange={(e) => setFormData({...formData, experience: e.target.value})}
                    placeholder="e.g. 4 years"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Location / Area</label>
                <input 
                  type="text" 
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  placeholder="e.g. Anna Nagar, Chennai"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Certifications (comma separated)</label>
                <input 
                  type="text" 
                  value={formData.certifications}
                  onChange={(e) => setFormData({...formData, certifications: e.target.value})}
                  placeholder="B.Sc Nursing, BLS Certified, First Aid"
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
                  className="px-5 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-sm"
                >
                  {selectedStaff ? 'Save Changes' : 'Register Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
