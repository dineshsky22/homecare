import React from 'react';
import { Menu } from 'lucide-react';
import NotificationBell from './NotificationBell';

export default function Header({ activeTab, setMobileOpen, notificationProps }) {
  const getPageTitle = (tab) => {
    switch (tab) {
      case 'dashboard': return { title: 'Dashboard Overview', desc: 'Real-time operational summary & key business metrics' };
      case 'clients': return { title: 'Client Management', desc: 'Register, edit, view history and manage client relationships' };
      case 'services': return { title: 'Service Management', desc: 'Browse and configure Patient Care, Home Care, Child Care & Cooking' };
      case 'enquiries': return { title: 'Customer Enquiries', desc: 'Track prospect queries, follow-ups and convert enquiries to clients' };
      case 'staff': return { title: 'Staff Directory', desc: 'Caregiver profiles, qualifications, and live availability tracking' };
      case 'assignments': return { title: 'Staff Assignments', desc: 'Allocate verified caregivers to client requests with schedules' };
      case 'reports': return { title: 'Reports & Analytics', desc: 'Summary metrics, staff availability, and operational performance' };
      default: return { title: 'HomeCare CRM', desc: 'Centralized care coordination' };
    }
  };

  const { title, desc } = getPageTitle(activeTab);

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 py-3 sm:py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button 
            onClick={() => setMobileOpen(true)}
            className="lg:hidden shrink-0 p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight truncate">{title}</h2>
            <p className="text-xs text-slate-500 mt-0.5 hidden sm:block">{desc}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
          {notificationProps && <NotificationBell {...notificationProps} />}
        </div>
      </div>
    </header>
  );
}
