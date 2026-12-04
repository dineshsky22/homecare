import webpush from 'web-push';
import { after } from 'next/server';
import { getDatabase, saveDatabase } from './db';

// Out-of-app alerts for CRM events. Both channels are free and optional:
//  - Web push (phones + desktops that allowed alerts in the CRM). Needs VAPID_* env vars.
//  - Telegram bot message.                                    Needs TELEGRAM_* env vars.
// Sending runs after the response via after(), which Vercel keeps alive until it finishes.

const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env;
const pushEnabled = Boolean(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY);
if (pushEnabled) webpush.setVapidDetails(VAPID_SUBJECT || 'mailto:admin@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

const telegramChats = (TELEGRAM_CHAT_ID || '').split(',').map(s => s.trim()).filter(Boolean);
const telegramEnabled = Boolean(TELEGRAM_BOT_TOKEN && telegramChats.length);

export const pushPublicKey = () => (pushEnabled ? VAPID_PUBLIC_KEY : null);

const siteUrl = () => {
  const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!host) return null;
  return host.startsWith('http') ? host : `https://${host}`;
};

async function sendPush(note, subscriptions) {
  if (!pushEnabled || !subscriptions.length) return;
  const payload = JSON.stringify({ id: note.id, title: note.title, body: note.message, tab: note.tab, type: note.type });
  const results = await Promise.all(subscriptions.map(sub =>
    webpush.sendNotification(sub, payload, { TTL: 60 * 60 * 24 })
      .then(() => null)
      .catch(err => (err.statusCode === 404 || err.statusCode === 410 ? sub.endpoint : null))
  ));
  // Devices that uninstalled / revoked permission: forget them
  const gone = new Set(results.filter(Boolean));
  if (!gone.size) return;
  const db = await getDatabase();
  db.pushSubscriptions = (db.pushSubscriptions || []).filter(s => !gone.has(s.endpoint));
  await saveDatabase(db);
}

async function sendTelegram(note) {
  if (!telegramEnabled) return;
  const base = siteUrl();
  const text = [`🔔 ${note.title}`, note.message, base ? `${base}/?tab=${note.tab || 'dashboard'}` : null]
    .filter(Boolean).join('\n');
  await Promise.all(telegramChats.map(chat_id =>
    fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id, text, disable_web_page_preview: true }),
    }).then(async r => { if (!r.ok) console.error('Telegram alert failed:', r.status, await r.text()); })
      .catch(err => console.error('Telegram alert failed:', err.message))
  ));
}

// Called from addNotification() inside an API request
export function sendAlerts(note, subscriptions = []) {
  if (!pushEnabled && !telegramEnabled) return;
  const work = () => Promise.all([sendPush(note, subscriptions), sendTelegram(note)]).catch(err => console.error('Alert failed:', err));
  try {
    after(work);
  } catch {
    work(); // outside a request (e.g. a script): just send
  }
}
