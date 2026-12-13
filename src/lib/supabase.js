import { createClient } from '@supabase/supabase-js';
import { WHATSAPP_NUMBER, INSTAGRAM_URL } from './site.js';
export { WHATSAPP_NUMBER, INSTAGRAM_URL };

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasSupabase = Boolean(url && key && !url.includes('YOUR-PROJECT') && !key.includes('YOUR_'));
export const supabase = hasSupabase ? createClient(url, key) : null;


export function whatsappLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
