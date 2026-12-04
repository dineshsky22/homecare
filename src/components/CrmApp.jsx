'use client';

import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Dashboard from './Dashboard';
import ClientManagement from './ClientManagement';
import ServiceManagement from './ServiceManagement';
import EnquiryManagement from './EnquiryManagement';
import StaffManagement from './StaffManagement';
import StaffAssignmentManagement from './StaffAssignmentManagement';
import ReportsTracking from './ReportsTracking';
import { apiService } from '@/services/api';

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
    const [toast, setToast] = useState(null);

    const showToast = (msg, type = 'success') => {
      setToast({ msg, type });
      setTimeout(() => setToast(null), type === 'error' ? 6000 : 3500);
    };

    // Runs a save action; if the server rejects it, show the real error instead of a fake success
    const run = async (action) => {
      try {
        await action();
        refreshNotifications();
      } catch (err) {
        console.error(err);
        showToast(err.message || 'Something went wrong. Nothing was saved.', 'error');
      }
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
        showToast(`Could not load data from server: ${err.message}`, 'error');
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      // Remove old offline copies left by earlier versions of the app
      Object.keys(localStorage).filter(k => k.startsWith('homecare_')).forEach(k => localStorage.removeItem(k));
      loadAllData();
    }, []);

    // ---------- Notifications: bell + Windows desktop alerts ----------
    const [notifications, setNotifications] = useState([]);
    const [desktopPermission, setDesktopPermission] = useState('unsupported');
    const knownNotificationIds = useRef(null);
    const dismissedIds = useRef(new Set()); // hidden at once, even if a poll is already in flight

    // ---- Push: phone/desktop notifications that arrive even when the CRM is closed ----
    const urlBase64ToUint8Array = (b64) => {
      const pad = '='.repeat((4 - (b64.length % 4)) % 4);
      const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
      return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
    };

    // Subscribe this device and register it with the server. Returns true when push is active.
    const subscribePush = async () => {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false;
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        const res = await fetch('/api/push/subscribe');
        if (!res.ok) return false;
        const { publicKey } = await res.json();
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(publicKey) });
      }
      const saved = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub.toJSON()),
      });
      return saved.ok;
    };

    useEffect(() => {
      if ('Notification' in window) setDesktopPermission(Notification.permission);
      // Already allowed on this device: make sure the server still has its subscription
      if ('Notification' in window && Notification.permission === 'granted') subscribePush().catch(() => {});

      // Opened from a notification (?tab=enquiries) -> jump to that section, then clean the URL
      const tab = new URLSearchParams(window.location.search).get('tab');
      if (tab) {
        setActiveTab(tab);
        window.history.replaceState(null, '', '/');
      }
      // Notification tapped while the CRM is already open
      const onMessage = (e) => { if (e.data?.type === 'open-tab') setActiveTab(e.data.tab); };
      navigator.serviceWorker?.addEventListener('message', onMessage);
      return () => navigator.serviceWorker?.removeEventListener('message', onMessage);
    }, []);

    const enableDesktopAlerts = async () => {
      if (!('Notification' in window)) {
        showToast('This browser does not support notifications. On iPhone, add the site to the Home Screen first.', 'error');
        return;
      }
      const result = await Notification.requestPermission();
      setDesktopPermission(result);
      if (result !== 'granted') return;
      const pushOk = await subscribePush().catch(() => false);
      showToast(pushOk
        ? 'Alerts on. This device will be notified even when the CRM is closed.'
        : 'Alerts on while the CRM is open.');
    };

    // Short two-tone chime, generated in the browser (no audio file needed)
    const playChime = () => {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        [880, 1320].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
          gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + i * 0.18 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.3);
          osc.connect(gain).connect(ctx.destination);
          osc.start(ctx.currentTime + i * 0.18);
          osc.stop(ctx.currentTime + i * 0.18 + 0.32);
        });
      } catch {}
    };

    // System notification (Windows / Android). Same tag as the push message, so it never shows twice.
    const showDesktopAlert = async (n) => {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const options = { body: n.message, icon: '/icons/icon-192.png', badge: '/icons/badge-96.png', tag: n.id, data: { tab: n.tab || 'enquiries' } };
      try {
        const reg = await navigator.serviceWorker?.getRegistration();
        if (reg) return reg.showNotification(n.title, options); // click handled in sw.js
      } catch {}
      const alert = new Notification(n.title, options);
      alert.onclick = () => { window.focus(); setActiveTab(n.tab || 'enquiries'); alert.close(); };
    };

    // Fetch notifications; alert only for website bookings (admins already know about their own actions)
    const refreshNotifications = async ({ alertNew = true } = {}) => {
      try {
        const latest = (await apiService.getNotifications()).filter(n => !dismissedIds.current.has(n.id));
        const known = knownNotificationIds.current;
        const fresh = known ? latest.filter(n => !known.has(n.id)) : [];
        knownNotificationIds.current = new Set(latest.map(n => n.id));
        setNotifications(latest);

        const bookings = fresh.filter(n => n.type === 'booking');
        if (alertNew && bookings.length) {
          setEnquiries(await apiService.getEnquiries());
          playChime();
          showToast(bookings.length === 1 ? `${bookings[0].title}: ${bookings[0].message}` : `${bookings.length} new website bookings`);
          // Windows / phone notification for every new booking
          bookings.forEach(showDesktopAlert);
        }
      } catch {}
    };

    useEffect(() => {
      if (loading) return;
      refreshNotifications({ alertNew: false });
      const timer = setInterval(() => refreshNotifications(), 10000);
      return () => clearInterval(timer);
    }, [loading]);

    const openNotification = async (n) => {
      setActiveTab(n.tab || 'dashboard');
      // Seen -> removed from the bell
      dismissedIds.current.add(n.id);
      setNotifications(prev => prev.filter(x => x.id !== n.id));
      apiService.markNotificationsRead([n.id]).catch(() => {});
    };

    const sendTestAlert = async () => {
      try {
        await apiService.sendTestAlert();
        showToast('Test sent. It should appear on every device with alerts on (and Telegram, if set up).');
        setTimeout(() => refreshNotifications({ alertNew: false }), 1500);
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    const markAllNotificationsRead = async () => {
      notifications.forEach(n => dismissedIds.current.add(n.id));
      setNotifications([]);
      apiService.markNotificationsRead().catch(() => {});
    };

    // Handlers
    const handleAddClient = (clientData) => run(async () => {
      const created = await apiService.addClient(clientData);
      setClients(prev => [created, ...prev]);
      showToast(`Client ${created.name} registered successfully!`);
    });

    const handleUpdateClient = (id, updatedFields) => run(async () => {
      const updated = await apiService.updateClient(id, updatedFields);
      setClients(prev => prev.map(c => c.id === id ? updated : c));
      showToast(`Client ${updated.name} updated.`);
    });

    const handleAddStaff = (staffData) => run(async () => {
      const created = await apiService.addStaff(staffData);
      setStaff(prev => [created, ...prev]);
      showToast(`Staff member ${created.name} registered!`);
    });

    const handleUpdateStaff = (id, updatedFields) => run(async () => {
      const updated = await apiService.updateStaff(id, updatedFields);
      setStaff(prev => prev.map(s => s.id === id ? updated : s));
      showToast(`Staff member ${updated.name} updated.`);
    });

    const handleUpdateService = (id, updatedFields) => run(async () => {
      const updated = await apiService.updateService(id, updatedFields);
      setServices(prev => prev.map(s => s.id === id ? updated : s));
      showToast(`Service updated successfully!`);
    });

    const handleAddEnquiry = (enquiryData) => run(async () => {
      const created = await apiService.addEnquiry(enquiryData);
      setEnquiries(prev => [created, ...prev]);
      showToast(`New enquiry for ${created.name} recorded!`);
    });

    const handleUpdateEnquiry = (id, updatedFields) => run(async () => {
      const updated = await apiService.updateEnquiry(id, updatedFields);
      setEnquiries(prev => prev.map(e => e.id === id ? updated : e));
      showToast(`Enquiry status updated.`);
    });

    const handleConvertEnquiry = (enquiryId) => run(async () => {
      const newClient = await apiService.convertEnquiryToClient(enquiryId);
      setEnquiries(prev => prev.map(e => e.id === enquiryId ? { ...e, status: 'Converted' } : e));
      setClients(prev => [newClient, ...prev]);
      showToast(`Enquiry converted to client: ${newClient.name}!`);
    });

    const handleCreateAssignment = (assignmentData) => run(async () => {
      const created = await apiService.createAssignment(assignmentData);
      setAssignments(prev => [created, ...prev]);
      // Refresh staff & client list to update availability states
      const [c, st] = await Promise.all([apiService.getClients(), apiService.getStaff()]);
      setClients(c);
      setStaff(st);
      showToast(`Staff ${created.staffName} successfully assigned to ${created.clientName}!`);
    });

    const handleUpdateAssignmentStatus = (id, status) => run(async () => {
      await apiService.updateAssignmentStatus(id, status);
      const [c, st, asg] = await Promise.all([apiService.getClients(), apiService.getStaff(), apiService.getAssignments()]);
      setClients(c);
      setStaff(st);
      setAssignments(asg);
      showToast(`Assignment ${id} marked as ${status}.`);
    });

    const handleAssignStaffClick = (client) => {
      setPrefilledClientForAssignment(client);
      setActiveTab('assignments');
    };

    return (
            <div className="min-h-screen bg-slate-100/70 flex flex-col lg:flex-row antialiased text-slate-800">
              {/* Toast Notification */}
              {toast && (
        <div className={`fixed top-4 left-4 right-4 sm:left-auto sm:right-5 sm:top-5 sm:max-w-sm z-[60] text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2 ${toast.type === 'error' ? 'bg-rose-700 border-rose-600' : 'bg-slate-900 border-slate-700'}`}>
          <span className={`w-2 h-2 rounded-full ${toast.type === 'error' ? 'bg-white' : 'bg-emerald-400 animate-ping'}`}></span>
          <span>{toast.msg}</span>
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
                notificationProps={{
                  notifications,
                  onOpen: openNotification,
                  onMarkAllRead: markAllNotificationsRead,
                  desktopPermission,
                  onEnableDesktop: enableDesktopAlerts,
                  onSendTest: sendTestAlert,
                }}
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
                      services={services}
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
