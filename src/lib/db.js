import fs from 'fs';
import path from 'path';
import { Redis } from '@upstash/redis';
import seedData from '../../data/db.json';
import { sendAlerts } from './alerts';

// Storage:
// - Local (npm run dev): data/db.json on disk.
// - Vercel: the filesystem is read-only, so the same JSON document lives in Upstash Redis.
//   Add the Upstash Redis integration in Vercel; it sets the env vars read below.
//   The first request copies data/db.json into Redis as the starting data.
const DB_FILE = path.join(process.cwd(), 'data', 'db.json');
const DB_KEY = 'homecare:db';

const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

function assertStorage() {
  if (!redis && process.env.VERCEL) {
    throw new Error('Database is not connected. Add the Upstash Redis integration in Vercel, then redeploy.');
  }
}

export async function getDatabase() {
  assertStorage();
  if (redis) {
    const data = await redis.get(DB_KEY);
    if (data) return data;
    await redis.set(DB_KEY, seedData);
    return structuredClone(seedData);
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

// Throws on failure so the API returns an error instead of pretending it saved
export async function saveDatabase(data) {
  assertStorage();
  if (redis) {
    await redis.set(DB_KEY, data);
    return true;
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  return true;
}

// CORS Helper for seamless integration with frontend Vite
export function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

// Next sequential ID for a collection, e.g. nextId(db.clients, 'CL') -> "CL-105"
// Uses the highest existing number so IDs never collide, even after deletes.
export function nextId(items = [], prefix, start = 101) {
  const re = new RegExp('^' + prefix + '-(\\d+)$');
  const max = items.reduce((m, it) => {
    const n = Number(re.exec(it?.id || '')?.[1]);
    return Number.isFinite(n) && n > m ? n : m;
  }, start - 1);
  return `${prefix}-${max + 1}`;
}

// Records a CRM event for the admin notification bell. Keeps the latest 200 unseen ones.
// type: 'booking' | 'enquiry' | 'client' | 'assignment' | 'assignment_done'
export function addNotification(db, { type, title, message, tab, refId }) {
  const list = db.notifications || [];
  // Seen notifications are deleted, so IDs come from a counter that never goes back
  // (otherwise a new alert could reuse an old ID and the CRM would not chime for it).
  const lastNumber = Number(nextId(list, 'NTF').slice(4)) - 1;
  db.notificationSeq = Math.max(db.notificationSeq || 100, lastNumber) + 1;
  const note = {
    id: `NTF-${db.notificationSeq}`,
    type,
    title,
    message,
    tab,
    refId,
    createdAt: new Date().toISOString(),
    read: false,
  };
  db.notifications = [note, ...list].slice(0, 200);
  sendAlerts(note, db.pushSubscriptions); // phone/desktop push + Telegram, even when the CRM is closed
  return note;
}
