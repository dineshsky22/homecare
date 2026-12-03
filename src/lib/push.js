import webpush from 'web-push';
import { getDatabase, saveDatabase } from './db';

const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
const enabled = Boolean(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY);
if (enabled) webpush.setVapidDetails(VAPID_SUBJECT || 'mailto:admin@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

export const pushPublicKey = () => (enabled ? VAPID_PUBLIC_KEY : null);

// Sends a notification to every subscribed admin device (phones + desktops).
// Runs in the background; subscriptions the browser has revoked are cleaned up.
export function pushToAdmins(note, subscriptions = []) {
  if (!enabled || !subscriptions.length) return;
  const payload = JSON.stringify({ id: note.id, title: note.title, body: note.message, tab: note.tab, type: note.type });

  Promise.all(subscriptions.map(sub =>
    webpush.sendNotification(sub, payload, { TTL: 60 * 60 * 24 })
      .then(() => null)
      .catch(err => (err.statusCode === 404 || err.statusCode === 410 ? sub.endpoint : null))
  )).then(dead => {
    const gone = new Set(dead.filter(Boolean));
    if (!gone.size) return;
    const db = getDatabase();
    db.pushSubscriptions = (db.pushSubscriptions || []).filter(s => !gone.has(s.endpoint));
    saveDatabase(db);
  }).catch(() => {});
}
