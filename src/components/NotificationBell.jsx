'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Bell, CalendarCheck, UserPlus, Globe, HelpCircle, CheckCircle2, BellRing, BellOff } from 'lucide-react';

const TYPE_STYLE = {
  booking: { icon: Globe, chip: 'bg-amber-100 text-amber-700' },
  enquiry: { icon: HelpCircle, chip: 'bg-blue-100 text-blue-700' },
  client: { icon: UserPlus, chip: 'bg-teal-100 text-teal-700' },
  assignment: { icon: CalendarCheck, chip: 'bg-violet-100 text-violet-700' },
  assignment_done: { icon: CheckCircle2, chip: 'bg-emerald-100 text-emerald-700' },
};

function timeAgo(iso) {
  const sec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} min ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  const day = Math.floor(hr / 24);
  return day === 1 ? 'yesterday' : `${day} days ago`;
}

export default function NotificationBell({ notifications, onOpen, onMarkAllRead, desktopPermission, onEnableDesktop, onSendTest }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const unread = notifications.filter(n => !n.read).length;

  // Close when clicking outside
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        className="relative p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        aria-label={`Notifications${unread ? ` (${unread} unread)` : ''}`}
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <div>
              <p className="text-sm font-bold text-slate-800">Notifications</p>
              <p className="text-[11px] text-slate-500">{unread ? `${unread} unread` : 'All caught up'}</p>
            </div>
            {unread > 0 && (
              <button onClick={onMarkAllRead} className="text-xs font-semibold text-teal-600 hover:text-teal-700 cursor-pointer">
                Clear all
              </button>
            )}
          </div>

          {desktopPermission === 'default' && (
            <button
              onClick={onEnableDesktop}
              className="w-full flex items-center gap-2 px-4 py-2.5 bg-teal-50 text-teal-800 text-xs font-semibold hover:bg-teal-100 cursor-pointer text-left"
            >
              <BellRing className="w-4 h-4 shrink-0" /> Turn on phone &amp; desktop alerts on this device
            </button>
          )}
          {desktopPermission === 'denied' && (
            <p className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 text-slate-500 text-[11px]">
              <BellOff className="w-4 h-4 shrink-0" /> Alerts are blocked. Allow notifications from the lock icon in the address bar.
            </p>
          )}

          <ul className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 && (
              <li className="px-4 py-10 text-center text-xs text-slate-400">No new notifications</li>
            )}
            {notifications.map(n => {
              const { icon: Icon, chip } = TYPE_STYLE[n.type] || TYPE_STYLE.enquiry;
              return (
                <li key={n.id}>
                  <button
                    onClick={() => { onOpen(n); setOpen(false); }}
                    className={`w-full flex gap-3 px-4 py-3 text-left hover:bg-slate-50 cursor-pointer ${n.read ? '' : 'bg-teal-50/40'}`}
                  >
                    <span className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center ${chip}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center gap-2">
                        <span className={`text-xs truncate ${n.read ? 'font-medium text-slate-600' : 'font-bold text-slate-800'}`}>{n.title}</span>
                        {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />}
                      </span>
                      <span className="block text-xs text-slate-500 truncate">{n.message}</span>
                      <span className="block text-[10px] text-slate-400 mt-0.5">{timeAgo(n.createdAt)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {onSendTest && (
            <button
              onClick={onSendTest}
              className="w-full px-4 py-2.5 border-t border-slate-100 text-[11px] font-semibold text-slate-500 hover:text-teal-700 hover:bg-slate-50 cursor-pointer"
            >
              Send test notification
            </button>
          )}
        </div>
      )}
    </div>
  );
}
