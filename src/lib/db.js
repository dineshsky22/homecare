import fs from 'fs';
import path from 'path';
import { pushToAdmins } from './push';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

export function getDatabase() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading JSON database:', error);
    return { clients: [], staff: [], services: [], enquiries: [], assignments: [] };
  }
}

export function saveDatabase(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Error writing JSON database:', error);
    return false;
  }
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

// Records a CRM event for the admin notification bell (and pushes it to subscribed devices). Keeps the latest 200.
// type: 'booking' | 'enquiry' | 'client' | 'assignment' | 'assignment_done'
export function addNotification(db, { type, title, message, tab, refId }) {
  const list = db.notifications || [];
  const note = {
    id: nextId(list, 'NTF'),
    type,
    title,
    message,
    tab,
    refId,
    createdAt: new Date().toISOString(),
    read: false,
  };
  db.notifications = [note, ...list].slice(0, 200);
  pushToAdmins(note, db.pushSubscriptions); // phone / desktop push, even when the CRM is closed
  return note;
}
