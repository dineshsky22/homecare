import React, { useEffect, useState } from 'react';
import {
  HeartHandshake, HeartPulse, Home, Baby, Utensils, CheckCircle2,
  ShieldCheck, Clock, Users, Send, Lock
} from 'lucide-react';
import { apiService } from '../../services/api';
import { initialServices } from '../../data/initialData';
import {
  BUSINESS_NAME, BUSINESS_TAGLINE, buildWhatsAppLink
} from '../../config/contact';
import WhatsAppIcon from './WhatsAppIcon';

const ICONS = { HeartPulse, Home, Baby, Utensils };

const emptyForm = { name: '', phone: '', area: '', serviceInterested: '', message: '' };

export default function PublicSite() {
  const [services, setServices] = useState(initialServices);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    apiService.getServices().then(data => {
      if (Array.isArray(data) && data.length) setServices(data);
    });
  }, []);

  const update = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const digits = form.phone.replace(/\D/g, '');
    if (!form.name.trim()) return setError('Please enter your name.');
    if (digits.length < 10) return setError('Please enter a valid 10-digit phone number.');
    if (!form.serviceInterested) return setError('Please choose a service.');
    setError('');

    const service = form.serviceInterested;
    const lines = [
      `Hi ${BUSINESS_NAME}, I'm interested in *${service}*.`,
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      form.area.trim() && `Area: ${form.area.trim()}`,
      form.message.trim() && `Details: ${form.message.trim()}`,
    ].filter(Boolean);

    // Open WhatsApp synchronously so the browser does not block it as a popup
    window.open(buildWhatsAppLink(lines.join('\n')), '_blank', 'noopener');

    // Save the lead into the CRM Enquiries pipeline in the background
    apiService.addEnquiry({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: '',
      serviceInterested: service,
      message: [form.message.trim(), form.area.trim() && `Area: ${form.area.trim()}`]
        .filter(Boolean).join(' | '),
      priority: 'Medium',
      followUpDate: '',
      source: 'Website (WhatsApp)',
      notes: 'Lead submitted from website WhatsApp enquiry form.',
    }).catch(err => console.error('Failed to save enquiry:', err));

    setSubmitted(true);
    setForm(emptyForm);
  };

  return (
    <div className="min-h-screen bg-white text-slate-800">
      {/* Nav */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-900">{BUSINESS_NAME}</span>
          </div>
          <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#services" className="hover:text-teal-600">Services</a>
            <a href="#contact" className="hover:text-teal-600">Contact</a>
          </nav>
          <a
            href={buildWhatsAppLink()}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white text-sm font-semibold px-4 py-2 rounded-full"
          >
            <WhatsAppIcon className="w-4 h-4" /> Chat with us
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-teal-50 to-white">
        <div className="max-w-6xl mx-auto px-5 py-16 sm:py-24 text-center">
          <p className="text-teal-600 font-semibold text-sm mb-3">{BUSINESS_TAGLINE}</p>
          <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight">
            Trusted care for your loved ones, right at home
          </h1>
          <p className="mt-5 text-slate-600 max-w-2xl mx-auto">
            Trained nurses, caregivers, nannies and cooks, verified and matched to your family's needs.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={buildWhatsAppLink()}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white font-semibold px-6 py-3 rounded-full shadow-lg shadow-green-500/20"
            >
              <WhatsAppIcon className="w-5 h-5" /> Chat on WhatsApp
            </a>
            <a href="#contact" className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50">
              Send an enquiry
            </a>
          </div>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-sm">
            {[
              { icon: ShieldCheck, text: 'Background-verified staff' },
              { icon: Clock, text: 'Hourly, daily & 24/7 plans' },
              { icon: Users, text: 'Matched to your needs' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center justify-center gap-2 text-slate-600">
                <Icon className="w-5 h-5 text-teal-600" /> {text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="max-w-6xl mx-auto px-5 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center">Our services</h2>
        <p className="text-slate-600 text-center mt-2">Tap any service to ask us on WhatsApp.</p>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {services.map(s => {
            const Icon = ICONS[s.iconName] || HeartHandshake;
            return (
              <div key={s.id} className="rounded-2xl border border-slate-200 p-5 flex flex-col hover:shadow-lg transition-shadow">
                <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="mt-4 font-semibold text-lg text-slate-900">{s.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.description}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-slate-600 flex-1">
                  {(s.features || []).map(f => (
                    <li key={f} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />{f}</li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-slate-500">
                  From <span className="font-semibold text-slate-900">₹{s.hourlyRate}/hr</span> · ₹{s.dailyRate}/day
                </p>
                <a
                  href={buildWhatsAppLink(`Hi ${BUSINESS_NAME}, I'd like to know more about *${s.name}*.`)}
                  target="_blank" rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#128C7E] border border-[#25D366]/40 rounded-full py-2 hover:bg-green-50"
                >
                  <WhatsAppIcon className="w-4 h-4" /> Ask on WhatsApp
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* Enquiry form */}
      <section id="contact" className="bg-slate-50 border-t border-slate-100">
        <div className="max-w-xl mx-auto px-5 py-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center">Enquire on WhatsApp</h2>
          <p className="text-slate-600 text-center mt-2">
            Fill in a few details and we'll continue the conversation on WhatsApp.
          </p>

          {submitted ? (
            <div className="mt-8 bg-white rounded-2xl border border-emerald-200 p-6 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <p className="mt-3 font-semibold text-slate-900">Thank you! WhatsApp should have opened.</p>
              <p className="mt-1 text-sm text-slate-600">Just press send there. Our team will reply shortly.</p>
              <button onClick={() => setSubmitted(false)} className="mt-4 text-sm font-semibold text-teal-600 hover:underline">
                Send another enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <Field label="Your name *">
                <input value={form.name} onChange={update('name')} className={inputCls} placeholder="e.g. Priya" />
              </Field>
              <Field label="Phone number *">
                <input value={form.phone} onChange={update('phone')} type="tel" className={inputCls} placeholder="e.g. 98765 43210" />
              </Field>
              <Field label="Service needed *">
                <select value={form.serviceInterested} onChange={update('serviceInterested')} className={inputCls}>
                  <option value="">Choose a service</option>
                  {services.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </Field>
              <Field label="Area / locality">
                <input value={form.area} onChange={update('area')} className={inputCls} placeholder="e.g. Anna Nagar" />
              </Field>
              <Field label="Tell us a little more">
                <textarea value={form.message} onChange={update('message')} rows={3} className={inputCls} placeholder="Who needs care, timings, any medical needs…" />
              </Field>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button type="submit" className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white font-semibold py-3 rounded-full">
                <Send className="w-4 h-4" /> Continue on WhatsApp
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-5 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} {BUSINESS_NAME}</p>
          <a href="/admin" className="inline-flex items-center gap-1.5 hover:text-slate-700">
            <Lock className="w-3.5 h-3.5" /> Staff login
          </a>
        </div>
      </footer>

      {/* Floating WhatsApp button */}
      <a
        href={buildWhatsAppLink()}
        target="_blank" rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white flex items-center justify-center shadow-xl shadow-green-600/30 hover:scale-105 transition-transform"
      >
        <WhatsAppIcon className="w-7 h-7" />
      </a>
    </div>
  );
}

const inputCls = 'w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500';

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-slate-700 mb-1.5">{label}</span>
      {children}
    </label>
  );
}
