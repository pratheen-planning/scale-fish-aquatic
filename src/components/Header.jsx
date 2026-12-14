import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { INSTAGRAM_URL, whatsappLink } from '../lib/supabase';
import { TEL_URL } from '../lib/site.js';
import { GALLERY_CATEGORIES, SHOP_CATEGORIES } from '../lib/catalog.js';

/* Site structure: Home, Gallery (3), Shop (5), Contact */
const menu = [
  { label: 'Home', to: '/' },
  { label: 'Gallery', to: '/gallery', sub: GALLERY_CATEGORIES.map(c => [c.label, '/gallery/' + c.slug]) },
  { label: 'Shop', to: '/shop', sub: SHOP_CATEGORIES.map(c => [c.label, '/shop/' + c.slug]) },
  { label: 'Contact', to: '/contact' }
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(true);
  const [sub, setSub] = useState(null);
  const { pathname } = useLocation();
  useEffect(() => { const f = () => setTop(scrollY < 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { if (!open) setSub(null); }, [open]);
  useEffect(() => {
    document.body.classList.toggle('is-locked', open);
    const key = e => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', key);
    return () => { document.body.classList.remove('is-locked'); removeEventListener('keydown', key); };
  }, [open]);
  return <>
    <header className={'rail' + (top && pathname === '/' ? ' at-top' : '')}>
      <Link to="/" className="rail-logo" aria-label="Scale Fish Aquatic home"><img src="/brand/emblem.png" alt=""/><span>Scale<br/>Fish</span></Link>
      <button className={'rail-menu' + (open ? ' open' : '')} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'}><i/><i/></button>
      <span className="rail-cue">Scroll for more</span>
    </header>
    <div id="site-menu" className={'mm' + (open ? ' open' : '')}>
      <div className="mm-left">
        <nav className="mm-nav" aria-label="Main">
          {menu.map((m, i) => <div className={'mm-item' + (sub === m.to ? ' is-open' : '')} key={m.to} style={{ '--i': i }}>
            {m.sub
              ? <button type="button" className="mm-link" aria-expanded={sub === m.to} aria-controls={'sub-' + i} onClick={() => setSub(sub === m.to ? null : m.to)}>
                  <span className="mm-arrow"><ArrowRight/></span><span className="mm-text">{m.label}</span><span className="mm-plus" aria-hidden="true"/>
                </button>
              : <Link to={m.to} className="mm-link"><span className="mm-arrow"><ArrowRight/></span><span className="mm-text">{m.label}</span></Link>}
            {m.sub && <div className="mm-subs" id={'sub-' + i}><div>
              {[['All ' + m.label.toLowerCase(), m.to], ...m.sub].map(([l, p]) => <Link key={p} to={p}>{l}</Link>)}
            </div></div>}
          </div>)}
        </nav>
        <div className="mm-social">
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram</a>
          <a href={whatsappLink('Hi Scale Fish Aquatic, I would like to know more.')} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href={TEL_URL}>Call</a>
        </div>
      </div>
      <div className="mm-right" aria-hidden="true">
        <img src="/media/red-rock-aquascape.jpg" alt=""/>
        <img className="mm-emblem" src="/brand/emblem.png" alt=""/>
      </div>
    </div>
  </>;
}
