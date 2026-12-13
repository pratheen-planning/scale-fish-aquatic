import { MessageCircle } from 'lucide-react';
import { whatsappLink } from '../lib/supabase';
export default function WhatsAppFloat() {
  return <a className="whatsapp-float" href={whatsappLink('Hi Scale Fish Aquatic, I would like to make an enquiry.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><MessageCircle size={22}/></a>;
}
