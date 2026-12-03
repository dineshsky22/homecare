// Public contact settings for the customer-facing website.
// TODO: Replace WHATSAPP_NUMBER with the company's real WhatsApp number before going live.
// Format: country code + number, digits only (no +, spaces or dashes). Example: 919876543210
export const WHATSAPP_NUMBER = '919080861947';

export const BUSINESS_NAME = 'Best Time HomeCare';
export const BUSINESS_TAGLINE = 'Care today, better tomorrow';

export const DEFAULT_WHATSAPP_MESSAGE = `Hi ${BUSINESS_NAME}, I would like to know more about your home care services.`;

// Builds a click-to-chat link that opens WhatsApp (app on mobile, WhatsApp Web on desktop)
export function buildWhatsAppLink(message = DEFAULT_WHATSAPP_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
