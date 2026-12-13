import { Link, NavLink, useParams } from 'react-router-dom';
import { ArrowUpRight, Megaphone } from 'lucide-react';
import PageTop from '../components/PageTop.jsx';
import DeliveryNote from '../components/DeliveryNote.jsx';
import { SHOP_CATEGORIES, STATUS, labelFor, useProducts, useSetting } from '../lib/catalog.js';
import { whatsappLink } from '../lib/supabase.js';

function statusOf(p) {
  if (STATUS[p.status]) return p.status;
  return p.available === false ? 'out_of_stock' : 'in_stock';
}

export default function Shop() {
  const { slug } = useParams();
  const { products, loaded } = useProducts();
  const note = useSetting('stock_note');
  const cat = SHOP_CATEGORIES.find(c => c.slug === slug);
  const list = cat ? products.filter(p => p.category === cat.slug) : products;

  return <>
    <PageTop eyebrow="SHOP" title={cat ? cat.label : <>Plants and<br/><em>essentials.</em></>} copy={cat ? cat.blurb : 'Plants, paludariums and terrariums, lights, woods and stones, and fertilizers. Stock changes often, so message us to confirm what is available today.'}/>
    <section className="section-pad">
      {note && <div className="stock-note"><Megaphone size={20}/><p>{note}</p></div>}
      <DeliveryNote/>
      <nav className="pills" aria-label="Shop categories">
        <NavLink to="/shop" end>All</NavLink>
        {SHOP_CATEGORIES.map(c => <NavLink key={c.slug} to={'/shop/' + c.slug}>{c.label}</NavLink>)}
      </nav>

      {list.length > 0 && <div className="product-grid">{list.map(p => {
        const st = statusOf(p);
        return <article className={'product-card' + (st === 'out_of_stock' ? ' is-out' : '')} key={p.id}>
          <div className="product-image">
            {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy"/> : <div className="product-noimg">{labelFor(SHOP_CATEGORIES, p.category) || 'Scale Fish'}</div>}
            <span className={'stock-badge ' + STATUS[st].tone}>{STATUS[st].label}</span>
          </div>
          <div className="product-info">
            <span className="product-cat">{labelFor(SHOP_CATEGORIES, p.category)}</span>
            <h3>{p.name}</h3>
            {p.description && <p>{p.description}</p>}
            <div className="product-bottom">
              <span>{p.price ? `₹${Number(p.price).toLocaleString('en-IN')}` : 'Ask for price'}</span>
              <a href={whatsappLink(`Hi Scale Fish Aquatic, I am interested in "${p.name}". Is it available? Please share details.`)} target="_blank" rel="noreferrer">{st === 'out_of_stock' ? 'Ask when back' : 'Enquire'} <ArrowUpRight size={15}/></a>
            </div>
          </div>
        </article>;
      })}</div>}

      {list.length === 0 && loaded && !cat && <>
        <p className="shop-intro">Choose a category to see what we have. Not listed yet? Message us on WhatsApp and we will tell you what is available.</p>
        <div className="cat-tiles">{SHOP_CATEGORIES.map(c => <Link key={c.slug} to={'/shop/' + c.slug} className="cat-tile">
          <img src={c.image} alt="" loading="lazy"/><div><h3>{c.label}</h3><p>{c.blurb}</p></div><ArrowUpRight size={22}/>
        </Link>)}</div>
      </>}

      {list.length === 0 && loaded && cat && <div className="empty-state">
        <h3>Stock for {cat.label} is being updated.</h3>
        <p>Message us and we will tell you what is available today.</p>
        <a className="button button-dark" href={whatsappLink(`Hi Scale Fish Aquatic, please share your current ${cat.label} availability.`)} target="_blank" rel="noreferrer">Ask on WhatsApp <ArrowUpRight size={17}/></a>
      </div>}
    </section>
  </>;
}
