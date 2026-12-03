import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  UserCheck, 
  CalendarCheck, 
  CheckCircle2, 
  PieChart, 
  FileSpreadsheet,
  Download
} from 'lucide-react';

export default function ReportsTracking({ clients, staff, assignments, enquiries, services }) {
  // Stats
  const totalClients = clients.length;
  const activeClients = clients.filter(c => c.status === 'Active').length;
  const pendingClients = clients.filter(c => c.status === 'Pending').length;

  const totalStaff = staff.length;
  const availableStaff = staff.filter(s => s.availability === 'Available').length;
  const assignedStaff = staff.filter(s => s.availability === 'Assigned').length;
  const onLeaveStaff = staff.filter(s => s.availability === 'On Leave').length;

  const staffUtilizationRate = totalStaff > 0 ? Math.round((assignedStaff / totalStaff) * 100) : 0;
  
  const convertedEnquiries = enquiries.filter(e => e.status === 'Converted').length;
  const conversionRate = enquiries.length > 0 ? Math.round((convertedEnquiries / enquiries.length) * 100) : 0;

  // Service breakdown
  const serviceStats = services.map(srv => {
    const serviceClients = clients.filter(c => c.requiredService === srv.name).length;
    const serviceStaff = staff.filter(s => s.category === srv.name).length;
    const activeAsg = assignments.filter(a => a.serviceType === srv.name && a.status === 'Active').length;
    return {
      name: srv.name,
      clients: serviceClients,
      staff: serviceStaff,
      activeAsg,
      dailyRate: srv.dailyRate
    };
  });

  const exportSummary = () => {
    const reportText = `=== HOMECARE CRM OPERATIONAL REPORT ===
Generated: ${new Date().toLocaleString()}

CLIENT SUMMARY:
- Total Registered: ${totalClients}
- Active: ${activeClients}
- Pending Assignment: ${pendingClients}

STAFF UTILIZATION:
- Total Care Staff: ${totalStaff}
- Assigned: ${assignedStaff}
- Available: ${availableStaff}
- On Leave: ${onLeaveStaff}
- Staff Utilization Rate: ${staffUtilizationRate}%

ENQUIRY CONVERSION:
- Total Inquiries: ${enquiries.length}
- Converted to Clients: ${convertedEnquiries}
- Conversion Rate: ${conversionRate}%

SERVICES BREAKDOWN:
${serviceStats.map(s => `${s.name}: ${s.clients} Clients, ${s.staff} Staff, ${s.activeAsg} Active Assignments`).join('\n')}
`;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HomeCare_Report_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Operational Reports & Analytics</h2>
          <p className="text-xs text-slate-500">Live metrics across client registration, staff utilization, and service performance</p>
        </div>
        <button
          onClick={exportSummary}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Export Report (.txt)
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Staff Utilization</span>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-3xl font-extrabold text-teal-700">{staffUtilizationRate}%</h3>
            <span className="text-xs text-slate-500 font-medium">({assignedStaff}/{totalStaff} deployed)</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
            <div className="bg-teal-600 h-full rounded-full transition-all" style={{ width: `${staffUtilizationRate}%` }}></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Client Retention</span>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-3xl font-extrabold text-blue-700">
              {totalClients > 0 ? Math.round((activeClients / totalClients) * 100) : 0}%
            </h3>
            <span className="text-xs text-slate-500 font-medium">({activeClients} active)</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
            <div className="bg-blue-600 h-full rounded-full transition-all" style={{ width: `${(activeClients / (totalClients || 1)) * 100}%` }}></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Lead Conversion</span>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-3xl font-extrabold text-emerald-700">{conversionRate}%</h3>
            <span className="text-xs text-slate-500 font-medium">({convertedEnquiries} converted)</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-600 h-full rounded-full transition-all" style={{ width: `${conversionRate}%` }}></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Available Caregivers</span>
          <div className="flex items-baseline gap-2 mt-1">
            <h3 className="text-3xl font-extrabold text-amber-600">{availableStaff}</h3>
            <span className="text-xs text-slate-500 font-medium">ready to allocate</span>
          </div>
          <p className="text-[11px] text-emerald-600 mt-3 font-semibold">Immediate availability</p>
        </div>
      </div>

      {/* Vertical breakdown table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h3 className="font-bold text-slate-800 text-base">Service Vertical Performance Breakdown</h3>
          <p className="text-xs text-slate-500">Distribution of clients, staff pool, and active contracts</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase">
              <tr>
                <th className="px-6 py-3.5">Service Category</th>
                <th className="px-6 py-3.5">Total Clients</th>
                <th className="px-6 py-3.5">Available Staff</th>
                <th className="px-6 py-3.5">Ongoing Assignments</th>
                <th className="px-6 py-3.5">Indicative Daily Rate</th>
                <th className="px-6 py-3.5">Capacity Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {serviceStats.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4 font-bold text-slate-800 text-sm">
                    {item.name}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700">
                    {item.clients} families
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {item.staff} Caregivers
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-teal-700">
                    {item.activeAsg} active
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-700">
                    ₹{item.dailyRate} / day
                  </td>
                  <td className="px-6 py-4">
                    {item.staff >= item.activeAsg ? (
                      <span className="text-emerald-600 font-semibold flex items-center gap-1.5 text-xs">
                        <CheckCircle2 className="w-4 h-4" /> Balanced Capacity
                      </span>
                    ) : (
                      <span className="text-amber-600 font-semibold text-xs">
                        Caregiver Recruitment Needed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
