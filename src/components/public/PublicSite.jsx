'use client';

import React, { useState } from 'react';
import {
  HeartHandshake, HeartPulse, Home, Baby, Utensils, Sparkles, CheckCircle2,
  ShieldCheck, Clock, Users, CalendarCheck, Lock, X, Phone, ClipboardList, UserCheck,
  ArrowRight, Loader2
} from 'lucide-react';
import { BUSINESS_NAME, BUSINESS_TAGLINE, buildWhatsAppLink } from '@/config/contact';
import WhatsAppIcon from './WhatsAppIcon';

// Same icon + colour per service as the CRM's Service Management screen
const SERVICE_STYLE = {
  'Patient Care': { icon: HeartPulse, chip: 'bg-rose-50 text-rose-600' },
  'Home Care': { icon: Home, chip: 'bg-blue-50 text-blue-600' },
  'Child Care': { icon: Baby, chip: 'bg-amber-50 text-amber-600' },
  'Cooking': { icon: Utensils, chip: 'bg-emerald-50 text-emerald-600' },
};
const styleFor = (name) => SERVICE_STYLE[name] || { icon: Sparkles, chip: 'bg-teal-50 text-teal-600' };

const emptyForm = { name: '', phone: '', serviceInterested: '', preferredDate: '', area: '', message: '' };

const inputCls = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500';
const btnPrimary = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-sm transition-all cursor-pointer disabled:opacity-60';

export default function PublicSite({ services = [] }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState(null);
  const [loginOpen, setLoginOpen] = useState(false);

  const update = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const bookService = (name) => {
    setBooking(null);
    setForm(prev => ({ ...prev, serviceInterested: name }));
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Please enter your name.');
    if (form.phone.replace(/\D/g, '').length < 10) return setError('Please enter a valid 10-digit phone number.');
    if (!form.serviceInterested) return setError('Please choose a service.');
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Booking failed');
      setBooking({ ...data, area: form.area });
      setForm(emptyForm);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again or message us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const bookingWhatsAppMessage = booking && [
    `Hi ${BUSINESS_NAME}, I just booked on your website.`,
    `Booking ID: ${booking.id}`,
    `Name: ${booking.name}`,
    `Service: ${booking.serviceInterested}`,
    booking.preferredDate && `Preferred start: ${booking.preferredDate}`,
    booking.area && `Area: ${booking.area}`,
  ].filter(Boolean).join('\n');

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 antialiased">
      {/* Header: same style as the CRM header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-teal-500/20">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div className="hidden sm:block">
              <p className="font-bold text-slate-800 tracking-tight leading-none">{BUSINESS_NAME}</p>
              <p className="text-xs text-teal-600 font-medium mt-1">{BUSINESS_TAGLINE}</p>
            </div>
          </a>
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-slate-600">
            <a href="#services" className="px-3 py-2 rounded-xl hover:bg-slate-100 hover:text-slate-900">Services</a>
            <a href="#how" className="px-3 py-2 rounded-xl hover:bg-slate-100 hover:text-slate-900">How it works</a>
            <a href="#book" className="px-3 py-2 rounded-xl hover:bg-slate-100 hover:text-slate-900">Book</a>
          </nav>
          <div className="flex items-center gap-2">
            <a href="#book" className={btnPrimary}>
              <CalendarCheck className="w-4 h-4" /> Book now
            </a>
            <button
              onClick={() => setLoginOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Staff login"
            >
              <Lock className="w-4 h-4" /> <span className="hidden sm:inline">Login</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Hero: same gradient banner as the CRM dashboard */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-800 via-teal-700 to-cyan-800 p-6 sm:p-10 text-white shadow-lg">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/5" />
          <div className="absolute right-24 -bottom-20 w-48 h-48 rounded-full bg-emerald-400/10" />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-teal-50">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Caregivers available this week
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Trusted care for your loved ones, right at home
            </h1>
            <p className="mt-3 text-teal-50/90 text-sm sm:text-base">
              Book verified nurses, caregivers, nannies and cooks in minutes. We match the right person to your family's needs.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a href="#book" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-teal-800 font-semibold text-sm hover:bg-teal-50 shadow-sm">
                <CalendarCheck className="w-4 h-4" /> Book a service
              </a>
              <a
                href={buildWhatsAppLink()} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-sm hover:bg-white/15"
              >
                <WhatsAppIcon className="w-4 h-4" /> Chat on WhatsApp
              </a>
            </div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              {[
                { icon: ShieldCheck, text: 'Background-verified staff' },
                { icon: Clock, text: 'Hourly, daily & 24/7 plans' },
                { icon: Users, text: 'Matched to your needs' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-teal-50">
                  <Icon className="w-4 h-4 text-emerald-300" /> {text}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="scroll-mt-24">
          <SectionTitle title="Our services" desc="Choose a service and book. Rates are transparent and fixed." />
          <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {services.map(s => {
              const { icon: Icon, chip } = styleFor(s.name);
              return (
                <div key={s.id} className="group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-teal-300 transition-all flex flex-col">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${chip}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="mt-4 font-bold text-slate-800">{s.name}</h3>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed">{s.description}</p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-600 flex-1">
                    {(s.features || []).map(f => (
                      <li key={f} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />{f}</li>
                    ))}
                  </ul>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-baseline justify-between">
                    <span className="text-lg font-bold text-slate-800">₹{s.hourlyRate}<span className="text-xs font-medium text-slate-500">/hr</span></span>
                    <span className="text-xs text-slate-500">₹{s.dailyRate}/day</span>
                  </div>
                  <button onClick={() => bookService(s.name)} className={`${btnPrimary} mt-4 w-full`}>
                    Book {s.name}
                  </button>
                  <a
                    href={buildWhatsAppLink(`Hi ${BUSINESS_NAME}, I'd like to know more about *${s.name}*.`)}
                    target="_blank" rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 py-1.5"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" /> Ask on WhatsApp
                  </a>
                </div>
              );
            })}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <SectionTitle title="How it works" desc="From booking to care in three simple steps." />
          <div className="mt-5 grid sm:grid-cols-3 gap-4">
            {[
              { icon: ClipboardList, title: 'Book online', text: 'Pick a service and share a few details. Takes under a minute.' },
              { icon: Phone, title: 'We call you', text: 'Our care coordinator confirms your needs, timings and budget.' },
              { icon: UserCheck, title: 'Care begins', text: 'A verified caregiver matched to you starts on your chosen date.' },
            ].map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="flex gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-teal-600/10 text-teal-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-teal-600 uppercase tracking-wider">Step {i + 1}</p>
                  <p className="font-semibold text-slate-800 text-sm">{title}</p>
                  <p className="text-xs text-slate-500 mt-1">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Booking */}
        <section id="book" className="scroll-mt-24 grid lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2 rounded-2xl bg-slate-900 text-slate-200 p-6 flex flex-col">
            <h2 className="text-xl font-bold text-white tracking-tight">Book a service</h2>
            <p className="mt-2 text-sm text-slate-400">
              Fill in the form and our team will call you to confirm. Prefer chatting? Message us on WhatsApp anytime.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {['No advance payment to book', 'Free replacement if not satisfied', 'Same-day start for urgent needs'].map(t => (
                <li key={t} className="flex gap-2.5"><CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />{t}</li>
              ))}
            </ul>
            <a
              href={buildWhatsAppLink()} target="_blank" rel="noopener noreferrer"
              className="mt-auto pt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
            >
              <WhatsAppIcon className="w-5 h-5" /> Chat with us on WhatsApp <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            {booking ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-6">
                <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-800">Booking received!</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Your booking ID is <span className="font-mono font-semibold text-slate-800">{booking.id}</span>. Our team will call you shortly.
                </p>
                <a
                  href={buildWhatsAppLink(bookingWhatsAppMessage)} target="_blank" rel="noopener noreferrer"
                  className={`${btnPrimary} mt-5`}
                >
                  <WhatsAppIcon className="w-4 h-4" /> Get updates on WhatsApp
                </a>
                <button onClick={() => setBooking(null)} className="mt-3 text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer">
                  Make another booking
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
                <Field label="Your name *">
                  <input value={form.name} onChange={update('name')} className={inputCls} placeholder="e.g. Priya" />
                </Field>
                <Field label="Phone number *">
                  <input value={form.phone} onChange={update('phone')} type="tel" className={inputCls} placeholder="e.g. 98765 43210" />
                </Field>
                <Field label="Service *">
                  <select value={form.serviceInterested} onChange={update('serviceInterested')} className={inputCls}>
                    <option value="">Choose a service</option>
                    {services.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                </Field>
                <Field label="Preferred start date">
                  <input type="date" value={form.preferredDate} onChange={update('preferredDate')} className={inputCls} />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Area / locality">
                    <input value={form.area} onChange={update('area')} className={inputCls} placeholder="e.g. Anna Nagar, Chennai" />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Anything we should know?">
                    <textarea value={form.message} onChange={update('message')} rows={3} className={inputCls} placeholder="Who needs care, timings, medical needs…" />
                  </Field>
                </div>
                {error && <p className="sm:col-span-2 text-sm text-rose-600">{error}</p>}
                <button type="submit" disabled={submitting} className={`${btnPrimary} sm:col-span-2 py-3`}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CalendarCheck className="w-4 h-4" />}
                  {submitting ? 'Booking…' : 'Confirm booking'}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      {/* Footer: same dark slate as the CRM sidebar */}
      <footer className="mt-8 bg-slate-900 text-slate-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white">
              <HeartHandshake className="w-4 h-4" />
            </div>
            <span className="text-white font-semibold">{BUSINESS_NAME}</span>
          </div>
          <p>{BUSINESS_TAGLINE}</p>
        </div>
      </footer>

      {/* Floating WhatsApp button in brand colours */}
      <a
        href={buildWhatsAppLink()} target="_blank" rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-gradient-to-tr from-teal-600 to-emerald-500 text-white flex items-center justify-center shadow-xl shadow-teal-600/30 hover:scale-105 transition-transform"
      >
        <WhatsAppIcon className="w-7 h-7" />
      </a>

      {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} />}
    </div>
  );
}

function LoginModal({ onClose }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Login failed');
      window.location.href = '/'; // the main URL renders the CRM once logged in
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={onClose} />
      <form onSubmit={handleLogin} className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 p-6">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer">
          <X className="w-5 h-5" />
        </button>
        <div className="w-11 h-11 rounded-xl bg-slate-900 text-teal-400 flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-800">Staff login</h2>
        <p className="text-xs text-slate-500 mt-1">Sign in to manage clients, staff and bookings.</p>
        <div className="mt-5 space-y-4">
          <Field label="Username">
            <input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" autoFocus className={inputCls} />
          </Field>
          <Field label="Password">
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" className={inputCls} />
          </Field>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <button type="submit" disabled={loading} className={`${btnPrimary} w-full py-3`}>
            {loading && <Loader2 className="w-4 h-4 animate-spin" />} Sign in
          </button>
        </div>
      </form>
    </div>
  );
}

function SectionTitle({ title, desc }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h2>
      <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</span>
      {children}
    </label>
  );
}
