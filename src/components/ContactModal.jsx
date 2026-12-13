import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Modal from './Modal.jsx';
import { whatsappLink } from '../lib/supabase.js';

const KINDS = {
  commission: { title: 'Start a tank project', intro: 'Tell us about the space and what you picture in it. We reply on WhatsApp.', extra: 'Space or tank size', extraHint: 'e.g. 4 ft tank in the living room', msg: 'What do you have in mind?', open: 'I would like to talk about an aquascaping project.' },
  fish: { title: 'Ask about fish', intro: 'Stock changes often. Tell us what you are looking for and we will confirm what is available.', extra: 'Species or type', extraHint: 'e.g. betta, tetras, shrimp', msg: 'Anything we should know?', open: 'I would like to know about current fish availability.' },
  hello: { title: 'Say hello', intro: 'Questions, ideas or just a tank you are proud of. Write to us.', extra: '', msg: 'Your message', open: 'I would like to get in touch.' }
};

export default function ContactModal({ kind, onClose }) {
  const k = KINDS[kind];
  const [sent, setSent] = useState(false);
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const lines = [`Hi Scale Fish Aquatic, I'm ${f.get('name')}. ${k.open}`];
    if (f.get('extra')) lines.push(`${k.extra}: ${f.get('extra')}`);
    if (f.get('message')) lines.push(f.get('message'));
    window.open(whatsappLink(lines.join('\n')), '_blank', 'noopener');
    setSent(true);
  }
  return <Modal label={k.title} onClose={onClose}>
    <h2>{k.title}</h2>
    <p className="modal-intro">{k.intro}</p>
    <form onSubmit={submit}>
      <label>Your name<input name="name" required autoComplete="name"/></label>
      {k.extra && <label>{k.extra}<input name="extra" placeholder={k.extraHint}/></label>}
      <label>{k.msg}<textarea name="message" rows="3" required={!k.extra}/></label>
      <button className="button button-dark" type="submit">Send on WhatsApp <ArrowUpRight size={17}/></button>
      <p className="modal-note">{sent ? 'WhatsApp should have opened in a new tab. If it did not, check your pop-up settings and send again.' : 'This opens WhatsApp with your message filled in.'}</p>
    </form>
  </Modal>;
}
