import React from 'react';

const SERVICE_TONES = [
  { box: 'bg-teal-50/60 border-teal-100', title: 'text-teal-900', text: 'text-teal-700', price: 'text-teal-800' },
  { box: 'bg-blue-50/60 border-blue-100', title: 'text-blue-900', text: 'text-blue-700', price: 'text-blue-800' },
  { box: 'bg-violet-50/60 border-violet-100', title: 'text-violet-900', text: 'text-violet-700', price: 'text-violet-800' },
  { box: 'bg-amber-50/60 border-amber-100', title: 'text-amber-900', text: 'text-amber-700', price: 'text-amber-800' },
];
import { 
  Users, 
  UserCheck, 
  BriefcaseMedical, 
  HelpCircle, 
  CalendarCheck, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  PhoneCall,
  UserPlus
} from 'lucide-react';

export default function Dashboard({ 
  clients, 
  staff, 
  enquiries, 
  assignments, 
  services = [],
  setActiveTab,
  onQuickAddClient,
  onQuickAddEnquiry
}) {
  const activeClients = clients.filter(c => c.status === 'Active').length;
  const availableStaff = staff.filter(s => s.availability === 'Available').length;
  const pendingEnquiries = enquiries.filter(e => e.status === 'New').length;
  const activeAssignments = assignments.filter(a => a.status === 'Active').length;

  const stats = [
    {
      title: 'Total Clients',
      value: clients.length,
      sub: `${activeClients} currently active`,
      icon: Users,
      color: 'from-blue-600 to-indigo-600',
      badgeColor: 'bg-blue-50 text-blue-700',
      tab: 'clients'
    },
    {
      title: 'Total Care Staff',
      value: staff.length,
      sub: `${availableStaff} ready to assign`,
      icon: UserCheck,
      color: 'from-emerald-600 to-teal-600',
      badgeColor: 'bg-emerald-50 text-emerald-700',
      tab: 'staff'
    },
    {
      title: 'Active Assignments',
      value: activeAssignments,
      sub: `${assignments.length} total assignments`,
      icon: CalendarCheck,
      color: 'from-violet-600 to-purple-600',
      badgeColor: 'bg-violet-50 text-violet-700',
      tab: 'assignments'
    },
    {
      title: 'New Enquiries',
      value: pendingEnquiries,
      sub: `${enquiries.length} total enquiries`,
      icon: HelpCircle,
      color: 'from-amber-500 to-orange-500',
      badgeColor: 'bg-amber-50 text-amber-700',
      tab: 'enquiries'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-800 via-teal-700 to-cyan-800 p-6 md:p-8 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-xs text-teal-100 mb-3 border border-white/20">
            <ShieldCheck className="w-3.5 h-3.5" /> Best Time HomeCare Central Platform
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Welcome to Best Time HomeCare
          </h1>
          <p className="text-teal-200 text-sm md:text-base font-semibold mt-1 tracking-wide italic">
            “Care today, better tomorrow”
          </p>
          <p className="text-teal-100/90 text-xs md:text-sm mt-1.5 leading-relaxed">
            Monitor client care routines, manage specialized caregiver staff, schedule patient visits, and convert leads into satisfied families.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button 
              onClick={onQuickAddClient}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-teal-900 font-semibold text-sm shadow hover:bg-teal-50 transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Register New Client
            </button>
            <button 
              onClick={onQuickAddEnquiry}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600/60 hover:bg-teal-600 border border-white/25 text-white font-medium text-sm transition-all cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              Log Enquiry
            </button>
          </div>
        </div>

        {/* Decorative circle */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-white/5 pointer-events-none blur-xl"></div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div 
              key={idx}
              onClick={() => setActiveTab(stat.tab)}
              className="group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-teal-300 transition-all cursor-pointer relative overflow-hidden"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{stat.title}</p>
                  <h3 className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</h3>
                </div>
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${stat.color} flex items-center justify-center text-white shadow-md`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">{stat.sub}</span>
                <span className="text-teal-600 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  View <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Layout: Recent Assignments & Urgent Enquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Staff Assignments */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                  <CalendarCheck className="w-5 h-5 text-teal-600" />
                  Active Assignments
                </h3>
                <p className="text-xs text-slate-500">Currently ongoing client care services</p>
              </div>
              <button 
                onClick={() => setActiveTab('assignments')}
                className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
              >
                All Assignments <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {assignments.slice(0, 3).map((asg) => (
                <div key={asg.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-800">{asg.clientName}</span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                        {asg.serviceType}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                      <span>Caregiver: <strong>{asg.staffName}</strong></span>
                      <span>•</span>
                      <span>{asg.shiftTime}</span>
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-400 font-mono">{asg.id}</span>
                </div>
              ))}
              {assignments.length === 0 && (
                <p className="text-sm text-slate-400 py-4 text-center">No assignments yet.</p>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Verified matching: 100% background checked</span>
            <span className="text-emerald-600 font-medium">Auto-synced</span>
          </div>
        </div>

        {/* Latest Customer Enquiries */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-500" />
                  Recent Customer Inquiries
                </h3>
                <p className="text-xs text-slate-500">New prospects waiting for contact & conversion</p>
              </div>
              <button 
                onClick={() => setActiveTab('enquiries')}
                className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
              >
                View Pipeline <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {enquiries.slice(0, 3).map((enq) => (
                <div key={enq.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-800">{enq.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        enq.status === 'New' ? 'bg-amber-100 text-amber-800' :
                        enq.status === 'Converted' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {enq.status}
                      </span>
                      <span className="text-xs text-slate-400">• {enq.serviceInterested}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 truncate max-w-sm">
                      {enq.message}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-600">{enq.phone}</span>
                </div>
              ))}
              {enquiries.length === 0 && (
                <p className="text-sm text-slate-400 py-4 text-center">No enquiries yet.</p>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Fast conversion turnaround: &lt; 24 hours</span>
            <button 
              onClick={() => setActiveTab('enquiries')}
              className="text-teal-600 font-semibold hover:underline"
            >
              Convert to Client &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Services At a Glance */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <BriefcaseMedical className="w-5 h-5 text-teal-600" />
              Supported Care Services
            </h3>
            <p className="text-xs text-slate-500">Specialized home medical and assistance packages</p>
          </div>
          <button 
            onClick={() => setActiveTab('services')}
            className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
          >
            Manage Services <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((srv, i) => {
            const tone = SERVICE_TONES[i % SERVICE_TONES.length];
            return (
              <div key={srv.id} className={`p-4 rounded-xl border ${tone.box}`}>
                <h4 className={`font-bold text-sm ${tone.title}`}>{srv.name}</h4>
                <p className={`text-xs mt-1 line-clamp-2 ${tone.text}`}>{srv.description}</p>
                <p className={`text-xs font-semibold mt-3 ${tone.price}`}>From ₹{Number(srv.dailyRate || 0).toLocaleString('en-IN')} / day</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
