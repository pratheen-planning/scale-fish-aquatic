/* ------------------------------------------------------------------
   SCALE FISH AQUATIC - contact details (edit here, one place for the whole site)
   ------------------------------------------------------------------ */

const env = import.meta.env || {};
const real = v => (v && !/x{3,}/i.test(v) ? v : null); // ignore placeholder values like 91XXXXXXXXXX

export const SITE = {
  name: 'Scale Fish Aquatic',

  // Phone / WhatsApp (same number). WhatsApp format = country code + number, digits only.
  phoneDisplay: '+91 90723 95865',
  phoneTel: '+919072395865',
  whatsapp: (real(env.VITE_WHATSAPP_NUMBER) || '919072395865').replace(/\D/g, ''),

  // >>> CHECK THIS: replace with your real Instagram username if it is different <<<
  instagramHandle: 'scale_fish_aquatic',

  // Location
  city: 'Mavelikara',
  state: 'Kerala',
  pin: '690101',
  country: 'India'
};

export const INSTAGRAM_URL = real(env.VITE_INSTAGRAM_URL) || `https://www.instagram.com/${SITE.instagramHandle}/`;
export const INSTAGRAM_HANDLE = (INSTAGRAM_URL.match(/instagram\.com\/([^/?#]+)/i) || [])[1] || SITE.instagramHandle;
export const WHATSAPP_NUMBER = SITE.whatsapp;
export const ADDRESS_LINE = `${SITE.city}, ${SITE.state} ${SITE.pin}`;
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${SITE.city}, ${SITE.state} ${SITE.pin}, ${SITE.country}`)}`;
export const TEL_URL = `tel:${SITE.phoneTel}`;
