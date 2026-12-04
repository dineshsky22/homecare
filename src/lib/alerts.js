import webpush from 'web-push';
import { after } from 'next/server';
import { getDatabase, saveDatabase } from './db';

// Out-of-app alerts for CRM events: free web push to phones and desktops that allowed
// alerts in the CRM (Chrome / Windows notifications, even when the CRM is closed).
// Needs the VAPID_* env vars. Sending runs after the response via after(),
// which Vercel keeps alive until it finishes.

const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
const pushEnabled = Boolean(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY);
if (pushEnabled) webpush.setVapidDetails(VAPID_SUBJECT || 'mailto:admin@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

export const pushPublicKey = () => (pushEnabled ? VAPID_PUBLIC_KEY : null);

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

// Called from addNotification() inside an API request
export function sendAlerts(note, subscriptions = []) {
  if (!pushEnabled || !subscriptions.length) return;
  const work = () => sendPush(note, subscriptions).catch(err => console.error('Alert failed:', err));
  try {
    after(work);
  } catch {
    work(); // outside a request (e.g. a script): just send
  }
}
