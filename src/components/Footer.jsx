import { Link } from 'react-router-dom';
import Torn from './Torn.jsx';
import { INSTAGRAM_URL, whatsappLink } from '../lib/supabase';
import { SITE, ADDRESS_LINE, MAPS_URL, TEL_URL } from '../lib/site.js';
import { GALLERY_CATEGORIES, SHOP_CATEGORIES } from '../lib/catalog.js';

export default function Footer() {
  return <Torn as="footer" className="footer">
    <div className="footer-cols">
      <div><h3>Studio</h3><p>{ADDRESS_LINE}<br/>{SITE.country}</p><a href={MAPS_URL} target="_blank" rel="noreferrer">Get directions</a><p>Delivery and service across all of Kerala.</p></div>
      <div><h3><Link to="/gallery">Gallery</Link></h3>{GALLERY_CATEGORIES.map(c => <Link key={c.slug} to={'/gallery/' + c.slug}>{c.label}</Link>)}</div>
      <div><h3><Link to="/shop">Shop</Link></h3>{SHOP_CATEGORIES.map(c => <Link key={c.slug} to={'/shop/' + c.slug}>{c.label}</Link>)}</div>
      <div><h3>Follow</h3><a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">Instagram</a><a href={whatsappLink('Hi Scale Fish Aquatic, I would like to know more.')} target="_blank" rel="noreferrer">WhatsApp</a><Link to="/about">About</Link></div>
      <div><h3>Say hello</h3><a href={TEL_URL}>{SITE.phoneDisplay}</a><a href={whatsappLink('Hi Scale Fish Aquatic, I would like to get in touch.')} target="_blank" rel="noreferrer">Message us on WhatsApp</a><Link to="/contact">Contact page</Link></div>
    </div>
    <img className="footer-logo" src="/brand/logo.png" alt="Scale Fish Aquatic"/>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Scale Fish Aquatic</span><Link to="/admin">Studio login</Link></div>
  </Torn>;
}
