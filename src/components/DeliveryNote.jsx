import { Truck } from 'lucide-react';
import { whatsappLink } from '../lib/supabase.js';

export default function DeliveryNote() {
  return <div className="delivery-note">
    <Truck size={22}/>
    <div><strong>Delivery and service across all of Kerala</strong><span>Tell us your district and we will confirm delivery details for you.</span></div>
    <a className="text-link" href={whatsappLink('Hi Scale Fish Aquatic, I would like to know about delivery to my area in Kerala.')} target="_blank" rel="noreferrer">Ask about delivery</a>
  </div>;
}
