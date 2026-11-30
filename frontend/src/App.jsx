import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ClientManagement from './components/ClientManagement';
import ServiceManagement from './components/ServiceManagement';
import EnquiryManagement from './components/EnquiryManagement';
import StaffManagement from './components/StaffManagement';
import StaffAssignmentManagement from './components/StaffAssignmentManagement';
import ReportsTracking from './components/ReportsTracking';
import { apiService } from './services/api';

  export default function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [mobileOpen, setMobileOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    // Core Data States
    const [clients, setClients] = useState([]);
    const [staff, setStaff] = useState([]);
    const [services, setServices] = useState([]);
    const [enquiries, setEnquiries] = useState([]);
    const [assignments, setAssignments] = useState([]);

    // Assignment prefill trigger from client card
    const [prefilledClientForAssignment, setPrefilledClientForAssignment] = useState(null);

    // Notification Banner
    const [toastMessage, setToastMessage] = useState(null);

    const showToast = (msg) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 3500);
    };

    // Initial load
    const loadAllData = async () => {
      setLoading(true);
      try {
        const [c, st, srv, enq, asg] = await Promise.all([
          apiService.getClients(),
          apiService.getStaff(),
          apiService.getServices(),
          apiService.getEnquiries(),
          apiService.getAssignments()
        ]);
        setClients(c);
        setStaff(st);
        setServices(srv);
        setEnquiries(enq);
        setAssignments(asg);
      } catch (err) {
        console.error("Failed to load CRM data:", err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      loadAllData();
    }, []);

    // Handlers
    const handleAddClient = async (clientData) => {
      const created = await apiService.addClient(clientData);
      setClients(prev => [created, ...prev]);
      showToast(`Client ${created.name} registered successfully!`);
    };

    const handleUpdateClient = async (id, updatedFields) => {
      const updated = await apiService.updateClient(id, updatedFields);
      if (updated) {
        setClients(prev => prev.map(c => c.id === id ? updated : c));
        showToast(`Client ${updated.name} updated.`);
      }
    };

    const handleAddStaff = async (staffData) => {
      const created = await apiService.addStaff(staffData);
      setStaff(prev => [created, ...prev]);
      showToast(`Staff member ${created.name} registered!`);
    };

    const handleUpdateStaff = async (id, updatedFields) => {
      const updated = await apiService.updateStaff(id, updatedFields);
      if (updated) {
        setStaff(prev => prev.map(s => s.id === id ? updated : s));
        showToast(`Staff member ${updated.name} updated.`);
      }
    };

    const handleUpdateService = async (id, updatedFields) => {
      const updated = await apiService.updateService(id, updatedFields);
      if (updated) {
        setServices(prev => prev.map(s => s.id === id ? updated : s));
        showToast(`Service updated successfully!`);
      }
    };

    const handleAddEnquiry = async (enquiryData) => {
      const created = await apiService.addEnquiry(enquiryData);
      setEnquiries(prev => [created, ...prev]);
      showToast(`New enquiry for ${created.name} recorded!`);
    };

    const handleUpdateEnquiry = async (id, updatedFields) => {
      const updated = await apiService.updateEnquiry(id, updatedFields);
      if (updated) {
        setEnquiries(prev => prev.map(e => e.id === id ? updated : e));
        showToast(`Enquiry status updated.`);
      }
    };

    const handleConvertEnquiry = async (enquiryId) => {
      const newClient = await apiService.convertEnquiryToClient(enquiryId);
      if (newClient) {
        setEnquiries(prev => prev.map(e => e.id === enquiryId ? { ...e, status: 'Converted' } : e));
        setClients(prev => [newClient, ...prev]);
        showToast(`Enquiry converted to client: ${newClient.name}!`);
      }
    };

    const handleCreateAssignment = async (assignmentData) => {
      const created = await apiService.createAssignment(assignmentData);
      setAssignments(prev => [created, ...prev]);
      // Refresh staff & client list to update availability states
      const [c, st] = await Promise.all([apiService.getClients(), apiService.getStaff()]);
      setClients(c);
      setStaff(st);
      showToast(`Staff ${created.staffName} successfully assigned to ${created.clientName}!`);
    };

    const handleUpdateAssignmentStatus = async (id, status) => {
      await apiService.updateAssignmentStatus(id, status);
      const [st, asg] = await Promise.all([apiService.getStaff(), apiService.getAssignments()]);
      setStaff(st);
      setAssignments(asg);
      showToast(`Assignment ${id} marked as ${status}.`);
    };

    const handleAssignStaffClick = (client) => {
      setPrefilledClientForAssignment(client);
      setActiveTab('assignments');
    };

    return (
            <div className="min-h-screen bg-slate-100/70 flex flex-col lg:flex-row antialiased text-slate-800">
              {/* Toast Notification */}
              {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-xl border border-slate-700 animate-in slide-in-from-top-4 duration-200 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>{toastMessage}</span>
        </div>
      )}

            {/* Navigation Sidebar */}
            <Sidebar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              mobileOpen={mobileOpen}
              setMobileOpen={setMobileOpen}
            />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
              <Header
                activeTab={activeTab}
                setMobileOpen={setMobileOpen}
              />

            <main className="p-4 sm:p-6 lg:p-8 flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center min-h-[50vh]">
                  <div className="text-center">
                    <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-sm font-semibold text-slate-600">Loading HomeCare CRM...</p>
                  </div>
                </div>
              ) : (
                <>
                  {activeTab === 'dashboard' && (
                    <Dashboard
                      clients={clients}
                      staff={staff}
                      enquiries={enquiries}
                      assignments={assignments}
                      setActiveTab={setActiveTab}
                      onQuickAddClient={() => setActiveTab('clients')}
                      onQuickAddEnquiry={() => setActiveTab('enquiries')}
                    />
                  )}

                  {activeTab === 'clients' && (
                    <ClientManagement
                      clients={clients}
                      onAddClient={handleAddClient}
                      onUpdateClient={handleUpdateClient}
                      onAssignStaffClick={handleAssignStaffClick}
                    />
                  )}

                  {activeTab === 'services' && (
                    <ServiceManagement
                      services={services}
                      onUpdateService={handleUpdateService}
                      assignments={assignments}
                    />
                  )}

                  {activeTab === 'enquiries' && (
                    <EnquiryManagement
                      enquiries={enquiries}
                      onAddEnquiry={handleAddEnquiry}
                      onUpdateEnquiry={handleUpdateEnquiry}
                      onConvertEnquiry={handleConvertEnquiry}
                    />
                  )}

                  {activeTab === 'staff' && (
                    <StaffManagement
                      staff={staff}
                      onAddStaff={handleAddStaff}
                      onUpdateStaff={handleUpdateStaff}
                    />
                  )}

                  {activeTab === 'assignments' && (
                    <StaffAssignmentManagement
                      assignments={assignments}
                      clients={clients}
                      staff={staff}
                      onCreateAssignment={handleCreateAssignment}
                      onUpdateStatus={handleUpdateAssignmentStatus}
                      prefilledClient={prefilledClientForAssignment}
                      onClearPrefilledClient={() => setPrefilledClientForAssignment(null)}
                    />
                  )}

                  {activeTab === 'reports' && (
                    <ReportsTracking
                      clients={clients}
                      staff={staff}
                      assignments={assignments}
                      enquiries={enquiries}
                      services={services}
                    />
                  )}
                </>
              )}
            </main>
          </div>
        </div>
        );
}
