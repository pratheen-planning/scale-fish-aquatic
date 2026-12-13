import { useEffect, useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { Play, X } from 'lucide-react';
import PageTop from '../components/PageTop.jsx';
import { GALLERY_CATEGORIES, labelFor, useGallery } from '../lib/catalog.js';
import { INSTAGRAM_URL } from '../lib/supabase.js';

export default function Gallery() {
  const { slug } = useParams();
  const items = useGallery();
  const [active, setActive] = useState(null);
  const cat = GALLERY_CATEGORIES.find(c => c.slug === slug);
  const list = cat ? items.filter(i => i.category === cat.slug) : items;

  useEffect(() => {
    if (!active) return;
    const key = e => { if (e.key === 'Escape') setActive(null); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [active]);

  return <>
    <PageTop eyebrow="GALLERY" title={cat ? cat.label : <>Our work,<br/><em>up close.</em></>} copy={cat ? cat.blurb : 'Photos and videos of aquascapes, paludariums, vivariums and terrariums from our studio.'}/>
    <section className="section-pad">
      <nav className="pills" aria-label="Gallery categories">
        <NavLink to="/gallery" end>All</NavLink>
        {GALLERY_CATEGORIES.map(c => <NavLink key={c.slug} to={'/gallery/' + c.slug}>{c.label}</NavLink>)}
      </nav>
      {list.length === 0
        ? <div className="empty-state"><h3>New work is on its way.</h3><p>We are adding more {cat?.label.toLowerCase()} projects soon. See the latest on <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram</a>.</p></div>
        : <div className="gallery-grid">{list.map(item => <button key={item.id} className="project-card" onClick={() => setActive(item)}>
            <div className="project-image">
              {item.type === 'video'
                ? <><video src={item.src + '#t=0.8'} poster={item.poster} muted playsInline preload="metadata"/><span className="image-arrow"><Play size={16} fill="currentColor"/></span></>
                : <><img src={item.src} alt={item.title} loading="lazy"/><span className="image-arrow">↗</span></>}
            </div>
            <div className="project-meta"><span>{labelFor(GALLERY_CATEGORIES, item.category) || (item.type === 'video' ? 'Video' : 'Photo')}</span><h3>{item.title}</h3></div>
          </button>)}</div>}
    </section>
    {active && <div className="lightbox" onClick={() => setActive(null)}>
      <button aria-label="Close" onClick={() => setActive(null)}><X/></button>
      {active.type === 'video'
        ? <video src={active.src} controls autoPlay playsInline onClick={e => e.stopPropagation()}/>
        : <img src={active.src} alt={active.title}/>}
      <div onClick={e => e.stopPropagation()}><span>{labelFor(GALLERY_CATEGORIES, active.category)}</span><h3>{active.title}</h3>{active.caption && <p>{active.caption}</p>}</div>
    </div>}
  </>;
}
