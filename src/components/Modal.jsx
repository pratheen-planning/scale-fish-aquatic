import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ label, onClose, children, wide }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement;
    document.body.classList.add('is-locked');
    const key = e => { if (e.key === 'Escape') close.current(); };
    addEventListener('keydown', key);
    const p = panel.current;
    (p.querySelector('input,textarea') || p.querySelector('button'))?.focus();
    return () => { removeEventListener('keydown', key); document.body.classList.remove('is-locked'); before?.focus?.(); };
  }, []);
  return <div className="modal" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div ref={panel} className={'modal-panel' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={label}>
      <button className="modal-close" onClick={onClose} aria-label="Close"><X size={22}/></button>
      {children}
    </div>
  </div>;
}
