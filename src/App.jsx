import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ArrowUpRight, Instagram, MessageCircle, Phone, MapPin, Truck } from 'lucide-react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppFloat from './components/WhatsAppFloat.jsx';
import PageTop from './components/PageTop.jsx';
import DeliveryNote from './components/DeliveryNote.jsx';
import Gallery from './pages/Gallery.jsx';
import Shop from './pages/Shop.jsx';
import Admin from './pages/Admin.jsx';
import Loader from './components/Loader.jsx';
import Ticker from './components/Ticker.jsx';
import Modal from './components/Modal.jsx';
import ContactModal from './components/ContactModal.jsx';
import Home from './pages/Home.jsx';
import { INSTAGRAM_URL, whatsappLink } from './lib/supabase.js';
import { SITE, INSTAGRAM_HANDLE, ADDRESS_LINE, MAPS_URL, TEL_URL } from './lib/site.js';

function About() {
  return <><PageTop eyebrow="ABOUT SCALE FISH" title={<>A passion for<br/><em>aquatic nature.</em></>} copy="We believe a thoughtfully created aquatic space can bring calm, character and a little wonder into everyday life."/>
    <section className="about-feature section-pad"><img src="/media/buddha-tree-aquascape.jpg" alt="Scale Fish Aquatic project"/><div><div className="eyebrow"><span/> OUR PHILOSOPHY</div><h2>Inspired by the natural world.</h2><p>Scale Fish Aquatic is built around a love for aquascaping and ornamental fish. We enjoy creating nature-inspired layouts and helping fellow enthusiasts explore aquatic life.</p><p>From our studio in Mavelikara, Kerala, we build aquascapes, paludariums and terrariums, and we deliver and provide our service across all of Kerala.</p></div></section>
  </>;
}
function Contact() {
  return <><PageTop eyebrow="GET IN TOUCH" title={<>Let's talk about<br/><em>your aquatic world.</em></>} copy="Have a question about fish, want to plan an aquascape or simply want to connect? We'd love to hear from you."/>
    <section className="contact-layout section-pad"><div className="contact-card"><div className="eyebrow"><span/> CONNECT WITH US</div><h2>Start with a<br/><em>hello.</em></h2><p>For current fish availability, aquascaping enquiries and general questions, contact us directly.</p><DeliveryNote/><ul className="contact-details"><li><Phone size={18}/><a href={TEL_URL}>{SITE.phoneDisplay}</a></li><li><MapPin size={18}/><a href={MAPS_URL} target="_blank" rel="noreferrer">{ADDRESS_LINE}, {SITE.country}</a></li></ul><a className="button button-dark" href={whatsappLink('Hi Scale Fish Aquatic, I would like to make an enquiry.')} target="_blank" rel="noreferrer"><MessageCircle size={18}/> Chat on WhatsApp</a><a className="social-link" href={INSTAGRAM_URL} target="_blank" rel="noreferrer"><Instagram/> Follow @{INSTAGRAM_HANDLE} <ArrowUpRight size={17}/></a></div><div className="contact-image"><img src="/media/moss-landscape-aquarium.jpg" alt="Aquascape"/></div></section>
  </>;
}
function ScrollToTop(){const {pathname}=useLocation();const first=pathname.split('/')[1]||'';useEffect(()=>{window.scrollTo(0,0);},[first]);return null;}
export default function App(){
  const [modal,setModal]=useState(null);
  const close=()=>setModal(null);
  return <><ScrollToTop/><Routes>
    <Route path="/admin" element={<Admin/>}/><Route path="/admin/login" element={<Navigate to="/admin" replace/>}/>
    <Route path="*" element={<><Loader/><Header/><main><Routes><Route path="/" element={<Home openModal={setModal}/>}/><Route path="/gallery" element={<Gallery/>}/><Route path="/gallery/:slug" element={<Gallery/>}/><Route path="/shop" element={<Shop/>}/><Route path="/shop/:slug" element={<Shop/>}/><Route path="/aquascaping" element={<Navigate to="/gallery/aquascaping" replace/>}/><Route path="/collection" element={<Navigate to="/shop" replace/>}/><Route path="/about" element={<About/>}/><Route path="/contact" element={<Contact/>}/></Routes></main><Footer/><Ticker/><WhatsAppFloat/>
      {modal==='reel'&&<Modal label="Studio reel" onClose={close} wide><video className="reel-video" src="/media/aquascape-video-landscape.mp4" controls autoPlay playsInline poster="/media/large-moss-aquarium.jpg"/></Modal>}
      {modal&&modal!=='reel'&&<ContactModal kind={modal} onClose={close}/>}</>}/>
  </Routes></>;
}
