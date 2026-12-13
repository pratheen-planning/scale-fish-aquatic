import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { projectGallery } from '../data/demo.js';
import { GALLERY_CATEGORIES, SHOP_CATEGORIES, KERALA_DISTRICTS } from '../lib/catalog.js';
import { whatsappLink } from '../lib/supabase.js';
import Torn from '../components/Torn.jsx';
import { useParallax, useTorn, useHeroScroll, useVectorLines } from '../lib/motion.js';

const FIRST_VISIT_DELAY = 2800;

function Title({ as: Tag = 'div', ...rest }) {
  return <Tag className="hr-title" {...rest}>
    <span className="hr-line"><span>Nature</span></span>
    <span className="hr-line l2"><span>Beyond</span>{' '}<span>glass.</span></span>
  </Tag>;
}

/* Three copies of the headline, one per layer. Each layer is clipped to its own diagonal panel,
   so the headline changes colour as the panels slide across it. */
function Hero({ openModal }) {
  const wrap = useRef(null), canvas = useRef(null);
  const [delay] = useState(() => { try { return sessionStorage.getItem('sfa-loaded') === '1' ? 100 : FIRST_VISIT_DELAY; } catch { return 100; } });
  useHeroScroll(wrap, delay);
  useVectorLines(canvas, wrap);
  return <div className="hero-pin" ref={wrap} style={{ '--base': delay + 'ms' }}>
    <section className="hero">
      <div className="hr-layer hr-base">
        <video src="/media/aquascape-video-landscape.mp4" autoPlay muted loop playsInline poster="/media/large-moss-aquarium.jpg"/>
        <Title aria-hidden="true"/>
      </div>
      <div className="hr-layer hr-right"><canvas ref={canvas}/><Title aria-hidden="true"/></div>
      <div className="hr-layer hr-left">
        <Title as="h1"/>
        <div className="hr-sub">
          <p className="hr-serif">Scale Fish is where living worlds are composed in glass.</p>
          <p>From first sketch to final fill, we build aquascapes, paludariums and terrariums.</p>
          <button className="hr-play" onClick={() => openModal('reel')}><Play size={14} fill="currentColor"/> Play reel</button>
        </div>
      </div>
    </section>
  </div>;
}

function Statement() {
  return <Torn className="statement on-bone">
    <h2>Living worlds, composed with patience.</h2>
    <div>
      <p>Scale Fish Aquatic designs and builds aquascapes, paludariums and terrariums, and keeps a small collection of ornamental fish. Each piece begins with wood, stone and the space it has to live in.</p>
      <Link className="text-link" to="/gallery">See our work <ArrowUpRight size={16}/></Link>
    </div>
  </Torn>;
}

const DISCIPLINES = ['Aquascapes', 'Paludariums', 'Terrariums', 'Ornamental fish', 'Custom tanks'];

function Marquee() {
  const row = DISCIPLINES.map(d => <span key={d}>{d}<i aria-hidden="true"/></span>);
  return <div className="marquee" aria-label={DISCIPLINES.join(', ')}>
    <div className="marquee-track" aria-hidden="true"><div>{row}</div><div>{row}</div></div>
  </div>;
}

function Landscape() {
  const ref = useParallax();
  useTorn(ref);
  return <section className="landscape torn on-pond" ref={ref}>
    <img className="ls-bg" src="/media/large-moss-aquarium.jpg" alt="" loading="lazy"/>
    <img className="ls-plate ls-a" src="/media/japanese-pavilion-aquascape.jpg" alt="" loading="lazy"/>
    <img className="ls-plate ls-b" src="/media/red-rock-aquascape.jpg" alt="" loading="lazy"/>
    <img className="ls-plate ls-c" src="/media/vertical-driftwood-aquascape.jpg" alt="" loading="lazy"/>
    <div className="ls-copy">
      <p className="label">Composed in Mavelikara</p>
      <h2>Wood, stone and water, arranged until it feels grown.</h2>
      <p>Every tank starts as a conversation about the room it will live in. We plan the hardscape first, then let the planting and the fish follow its lines.</p>
      <Link className="text-link" to="/about">About the studio <ArrowUpRight size={16}/></Link>
    </div>
  </section>;
}

function WorkSlider() {
  const track = useRef(null);
  const [i, setI] = useState(0);
  const items = projectGallery.slice(0, 6);
  const step = () => { const c = track.current.children; return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : c[0].offsetWidth; };
  const onScroll = () => setI(Math.min(items.length - 1, Math.round(track.current.scrollLeft / step())));
  const go = d => track.current.scrollBy({ left: d * step(), behavior: 'smooth' });
  const n = v => String(v).padStart(2, '0');
  return <Torn className="work on-bone">
    <div className="work-head">
      <h2>Selected work</h2>
      <div className="work-controls">
        <span aria-live="polite">{n(i + 1)} — {n(items.length)}</span>
        <button onClick={() => go(-1)} aria-label="Previous project"><ArrowLeft size={20}/></button>
        <button onClick={() => go(1)} aria-label="Next project"><ArrowRight size={20}/></button>
      </div>
    </div>
    <div className="work-track" ref={track} onScroll={onScroll} tabIndex={0} aria-label="Selected projects">
      {items.map(p => <Link key={p.title} to={"/gallery/" + p.cat} className="work-card">
        <div><img src={p.image} alt={p.title} loading="lazy"/></div>
        <span>{p.category}</span><h3>{p.title}</h3>
      </Link>)}
    </div>
  </Torn>;
}

function Explore() {
  return <Torn className="explore on-pond">
    <div className="explore-col">
      <h2><Link to="/gallery">Gallery</Link></h2>
      {GALLERY_CATEGORIES.map(c => <Link key={c.slug} to={'/gallery/' + c.slug} className="index-row"><h3>{c.label}</h3><ArrowUpRight size={22}/></Link>)}
    </div>
    <div className="explore-col">
      <h2><Link to="/shop">Shop</Link></h2>
      {SHOP_CATEGORIES.map(c => <Link key={c.slug} to={'/shop/' + c.slug} className="index-row"><h3>{c.label}</h3><ArrowUpRight size={22}/></Link>)}
    </div>
  </Torn>;
}

function Kerala() {
  return <Torn className="kerala">
    <p className="label">Delivery and service</p>
    <h2>All over Kerala.</h2>
    <p className="kerala-copy">We deliver and provide our service across all of Kerala. Tell us your district and we will confirm the details for you.</p>
    <ul className="districts" aria-label="Districts of Kerala">{KERALA_DISTRICTS.map(d => <li key={d}>{d}</li>)}</ul>
    <a className="button button-light" href={whatsappLink('Hi Scale Fish Aquatic, I would like to know about delivery to my area in Kerala.')} target="_blank" rel="noreferrer">Ask about delivery <ArrowUpRight size={17}/></a>
  </Torn>;
}

const ROWS = [
  ['commission', 'Start a tank project', 'Aquascapes and custom builds'],
  ['fish', 'Ask about fish', 'Current stock and availability'],
  ['hello', 'Say hello', 'Questions and ideas']
];

function Reach({ openModal }) {
  return <Torn className="reach on-bone">
    {ROWS.map(([k, t, d]) => <button key={k} className="reach-row" onClick={() => openModal(k)}>
      <span>{t}</span><em>{d}</em><ArrowUpRight size={34}/>
    </button>)}
  </Torn>;
}

export default function Home({ openModal }) {
  return <>
    <Hero openModal={openModal}/>
    <Statement/>
    <Marquee/>
    <Landscape/>
    <WorkSlider/>
    <Explore/>
    <Kerala/>
    <Reach openModal={openModal}/>
  </>;
}
