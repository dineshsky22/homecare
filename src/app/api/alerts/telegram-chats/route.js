import { NextResponse } from 'next/server';
import { isAdminRequest, unauthorized } from '@/lib/auth';

// Setup helper: after someone sends any message to the bot, this lists their chat ID
// so it can be put in TELEGRAM_CHAT_ID. Admin only.
export async function GET(request) {
  if (!isAdminRequest(request)) return unauthorized();
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return NextResponse.json({ error: 'Set TELEGRAM_BOT_TOKEN first' }, { status: 400 });
  const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates`, { cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) return NextResponse.json({ error: data.description || 'Telegram request failed' }, { status: 502 });
  const chats = new Map();
  for (const u of data.result || []) {
    const chat = (u.message || u.channel_post || u.my_chat_member)?.chat;
    if (chat) chats.set(chat.id, { chatId: String(chat.id), name: chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(' ') || chat.username, type: chat.type });
  }
  return NextResponse.json({ chats: [...chats.values()], hint: chats.size ? 'Put chatId in TELEGRAM_CHAT_ID (comma-separate several)' : 'Send any message to your bot in Telegram, then reload this page' });
}
