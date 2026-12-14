import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Eye, EyeOff, ImagePlus, LogOut, Megaphone, Package, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { supabase, hasSupabase } from '../lib/supabase.js';
import { GALLERY_CATEGORIES, SHOP_CATEGORIES, STATUS, labelFor } from '../lib/catalog.js';

const BUCKET = 'sfa-media';
const MAX_VIDEO_MB = 50;

/* Shrink big phone photos before upload so the website stays fast. */
async function prepareImage(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.84));
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch { return file; }
}

async function uploadFile(file, folder) {
  const path = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]+/g, '-')}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

const friendly = e => {
  const m = e?.message || String(e);
  if (/column|relation|does not exist|schema cache/i.test(m)) return 'The database needs its latest setup. Open supabase/schema.sql, copy it into the Supabase SQL Editor and press Run. (' + m + ')';
  if (/row-level security|permission/i.test(m)) return 'Permission problem. Make sure you are signed in with the admin account. (' + m + ')';
  return m;
};

function Login() {
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message); setBusy(false);
  }
  return <div className="studio-login-shell"><form className="ad-card" onSubmit={submit}>
    <img className="ad-logo" src="/brand/emblem.png" alt=""/>
    <h1>Studio login</h1>
    <p>Sign in to update the website.</p>
    <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username"/></label>
    <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password"/></label>
    {error && <div className="ad-msg bad">{error}</div>}
    <button className="button button-dark" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={17}/></button>
    <Link to="/" className="ad-back">Back to website</Link>
  </form></div>;
}

/* ---------------- Shop items ---------------- */
const emptyProduct = { id: null, name: '', category: SHOP_CATEGORIES[0].slug, price: '', status: 'in_stock', description: '', published: true, image_url: '', image_path: '' };

function ShopTab({ say }) {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (error) say('bad', friendly(error)); else setItems(data || []);
  }, [say]);
  useEffect(() => { load(); }, [load]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function save(e) {
    e.preventDefault(); setBusy(true);
    try {
      let { image_url, image_path } = form;
      if (file) {
        const up = await uploadFile(await prepareImage(file), 'shop');
        if (image_path) await supabase.storage.from(BUCKET).remove([image_path]);
        image_url = up.url; image_path = up.path;
      }
      const row = { name: form.name.trim(), category: form.category, description: form.description.trim(), price: form.price === '' ? null : Number(form.price), status: form.status, available: form.status !== 'out_of_stock', published: form.published, image_url, image_path };
      const { error } = form.id ? await supabase.from('products').update(row).eq('id', form.id) : await supabase.from('products').insert(row);
      if (error) throw error;
      say('ok', form.id ? 'Item updated.' : 'Item added. It is now on the website.');
      setForm(null); setFile(null); load();
    } catch (err) { say('bad', friendly(err)); }
    setBusy(false);
  }

  async function quick(item, patch) {
    const { error } = await supabase.from('products').update(patch).eq('id', item.id);
    if (error) say('bad', friendly(error)); else { say('ok', 'Saved.'); load(); }
  }
  async function remove(item) {
    if (!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    if (item.image_path) await supabase.storage.from(BUCKET).remove([item.image_path]);
    const { error } = await supabase.from('products').delete().eq('id', item.id);
    if (error) say('bad', friendly(error)); else { say('ok', 'Item deleted.'); load(); }
  }

  const shown = filter ? items.filter(i => i.category === filter) : items;
  return <>
    <div className="ad-help">Add what you sell, set the price and whether it is in stock. Visitors see changes straight away. Use <b>Availability</b> in the list to change stock in one tap.</div>
    {!form && <button className="button button-dark" onClick={() => { setForm({ ...emptyProduct }); setFile(null); }}><Plus size={17}/> Add an item</button>}
    {form && <form className="ad-form" onSubmit={save}>
      <div className="ad-form-head"><h2>{form.id ? 'Edit item' : 'Add an item'}</h2><button type="button" className="ad-icon" onClick={() => { setForm(null); setFile(null); }} aria-label="Cancel"><X size={18}/></button></div>
      <div className="ad-grid">
        <label>Name<input value={form.name} onChange={e => set('name', e.target.value)} required placeholder="e.g. Java moss, 1 portion"/></label>
        <label>Category<select value={form.category} onChange={e => set('category', e.target.value)}>{SHOP_CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select></label>
        <label>Price in ₹ (optional)<input type="number" min="0" value={form.price ?? ''} onChange={e => set('price', e.target.value)} placeholder="Leave empty to show “Ask for price”"/></label>
        <label>Availability<select value={form.status} onChange={e => set('status', e.target.value)}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
        <label className="wide">Description (optional)<textarea rows="3" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Size, type, anything customers should know"/></label>
        <label className="wide">Photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files?.[0] || null)}/></label>
        {(file || form.image_url) && <img className="ad-preview" src={file ? URL.createObjectURL(file) : form.image_url} alt=""/>}
        <label className="ad-check wide"><input type="checkbox" checked={form.published} onChange={e => set('published', e.target.checked)}/> Show on the website</label>
      </div>
      <button className="button button-dark" disabled={busy}>{busy ? 'Saving…' : 'Save item'}</button>
    </form>}

    <div className="ad-list-head"><h2>Your items ({shown.length})</h2>
      <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter by category"><option value="">All categories</option>{SHOP_CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select></div>
    {shown.length === 0 && <div className="ad-empty">No items yet. Press “Add an item” to add your first one.</div>}
    <div className="ad-rows">{shown.map(p => <div className={'ad-row' + (p.published ? '' : ' is-hidden')} key={p.id}>
      {p.image_url ? <img src={p.image_url} alt=""/> : <div className="ad-noimg"><Package size={20}/></div>}
      <div className="ad-row-main"><strong>{p.name}</strong><span>{labelFor(SHOP_CATEGORIES, p.category) || p.category || 'No category'} · {p.price ? `₹${p.price}` : 'Ask for price'}</span></div>
      <label className="ad-inline">Availability<select value={STATUS[p.status] ? p.status : (p.available === false ? 'out_of_stock' : 'in_stock')} onChange={e => quick(p, { status: e.target.value, available: e.target.value !== 'out_of_stock' })}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
      <button className="ad-icon" title={p.published ? 'Visible. Tap to hide' : 'Hidden. Tap to show'} onClick={() => quick(p, { published: !p.published })}>{p.published ? <Eye size={18}/> : <EyeOff size={18}/>}</button>
      <button className="ad-icon" title="Edit" onClick={() => { setForm({ ...emptyProduct, ...p, price: p.price ?? '', description: p.description || '', status: STATUS[p.status] ? p.status : 'in_stock', image_path: p.image_path || '' }); setFile(null); scrollTo({ top: 0, behavior: 'smooth' }); }}><Pencil size={18}/></button>
      <button className="ad-icon danger" title="Delete" onClick={() => remove(p)}><Trash2 size={18}/></button>
    </div>)}</div>
  </>;
}

/* ---------------- Gallery photos and videos ---------------- */
function GalleryTab({ say }) {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState(GALLERY_CATEGORIES[0].slug);
  const [progress, setProgress] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('media').select('*').order('created_at', { ascending: false });
    if (error) say('bad', friendly(error)); else setItems(data || []);
  }, [say]);
  useEffect(() => { load(); }, [load]);

  async function upload(e) {
    const files = [...(e.target.files || [])]; e.target.value = '';
    if (!files.length) return;
    let done = 0, failed = 0;
    for (const original of files) {
      setProgress(`Uploading ${done + failed + 1} of ${files.length}…`);
      try {
        const isVideo = original.type.startsWith('video/');
        if (!isVideo && !original.type.startsWith('image/')) throw new Error(`${original.name}: only photos and videos can be uploaded.`);
        if (isVideo && original.size > MAX_VIDEO_MB * 1024 * 1024) throw new Error(`${original.name} is larger than ${MAX_VIDEO_MB} MB. Please shorten or compress the video first.`);
        const file = isVideo ? original : await prepareImage(original);
        const up = await uploadFile(file, isVideo ? 'videos' : 'photos');
        const { error } = await supabase.from('media').insert({ title: original.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), caption: '', media_type: isVideo ? 'video' : 'image', url: up.url, storage_path: up.path, category, published: true });
        if (error) throw error;
        done++;
      } catch (err) { failed++; say('bad', friendly(err)); }
    }
    setProgress('');
    if (done) say(failed ? 'bad' : 'ok', `${done} uploaded${failed ? `, ${failed} failed` : ''}. They are now on the website.`);
    load();
  }

  async function patch(item, p) {
    const { error } = await supabase.from('media').update(p).eq('id', item.id);
    if (error) say('bad', friendly(error)); else { say('ok', 'Saved.'); load(); }
  }
  async function remove(item) {
    if (!confirm(`Delete "${item.title}" from the gallery? This cannot be undone.`)) return;
    if (item.storage_path) await supabase.storage.from(BUCKET).remove([item.storage_path]);
    const { error } = await supabase.from('media').delete().eq('id', item.id);
    if (error) say('bad', friendly(error)); else { say('ok', 'Deleted.'); load(); }
  }

  return <>
    <div className="ad-help">Choose a category, then pick one or more photos or videos. They appear in the Gallery straight away. Videos can be up to {MAX_VIDEO_MB} MB.</div>
    <div className="ad-upload">
      <label>Put new uploads in<select value={category} onChange={e => setCategory(e.target.value)}>{GALLERY_CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select></label>
      <label className="ad-drop"><Upload size={22}/><strong>{progress || 'Choose photos or videos'}</strong><span>JPG, PNG, WebP, MP4, MOV</span><input type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" onChange={upload} disabled={!!progress}/></label>
    </div>
    <div className="ad-list-head"><h2>Uploaded ({items.length})</h2></div>
    {items.length === 0 && <div className="ad-empty">Nothing uploaded yet. The studio’s built-in photos still show on the website.</div>}
    <div className="ad-media">{items.map(m => <div className={'ad-media-card' + (m.published ? '' : ' is-hidden')} key={m.id}>
      {m.media_type === 'video' ? <video src={m.url} controls preload="metadata"/> : <img src={m.url} alt=""/>}
      <input defaultValue={m.title} aria-label="Title" onBlur={e => e.target.value !== m.title && patch(m, { title: e.target.value })}/>
      <select value={m.category || ''} aria-label="Category" onChange={e => patch(m, { category: e.target.value })}><option value="">No category</option>{GALLERY_CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select>
      <div className="ad-media-actions">
        <button className="ad-icon" title={m.published ? 'Visible. Tap to hide' : 'Hidden. Tap to show'} onClick={() => patch(m, { published: !m.published })}>{m.published ? <Eye size={18}/> : <EyeOff size={18}/>}</button>
        <button className="ad-icon danger" title="Delete" onClick={() => remove(m)}><Trash2 size={18}/></button>
      </div>
    </div>)}</div>
  </>;
}

/* ---------------- Stock message ---------------- */
function NoticeTab({ say }) {
  const [text, setText] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { supabase.from('site_settings').select('value').eq('key', 'stock_note').maybeSingle().then(({ data, error }) => { if (error) say('bad', friendly(error)); else setText(data?.value || ''); }); }, [say]);
  async function save() {
    setBusy(true);
    const { error } = await supabase.from('site_settings').upsert({ key: 'stock_note', value: text.trim(), updated_at: new Date().toISOString() });
    say(error ? 'bad' : 'ok', error ? friendly(error) : text.trim() ? 'Message saved. It shows at the top of the Shop page.' : 'Message removed.');
    setBusy(false);
  }
  return <>
    <div className="ad-help">Write a short stock update that appears at the top of the Shop page, for example “Fresh plants arriving on Friday” or “Closed on Sunday”. Leave it empty to hide it.</div>
    <div className="ad-form">
      <label>Message<textarea rows="4" value={text} onChange={e => setText(e.target.value)} maxLength="300" placeholder="e.g. New moss and fern stock arrived today."/></label>
      <button className="button button-dark" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save message'}</button>
    </div>
  </>;
}

/* ---------------- Page ---------------- */
export default function Admin() {
  const [session, setSession] = useState(undefined);
  const [tab, setTab] = useState('shop');
  const [msg, setMsg] = useState(null);
  const say = useCallback((type, text) => setMsg({ type, text, k: Date.now() }), []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (msg?.type === 'ok') { const t = setTimeout(() => setMsg(null), 4000); return () => clearTimeout(t); } }, [msg]);

  if (!hasSupabase) return <div className="studio-login-shell"><div className="ad-card">
    <img className="ad-logo" src="/brand/emblem.png" alt=""/>
    <h1>Admin is not connected yet</h1>
    <p>The website works, but the admin page needs the database connection. Follow <b>SETUP-ADMIN-GUIDE.md</b> in the project folder (about 10 minutes), then restart the site.</p>
    <Link className="button button-dark" to="/">Back to website</Link>
  </div></div>;
  if (session === undefined) return <div className="studio-login-shell"><p>Loading…</p></div>;
  if (!session) return <Login/>;

  const tabs = [['shop', 'Shop items', Package], ['gallery', 'Photos & videos', ImagePlus], ['notice', 'Stock message', Megaphone]];
  return <div className="ad-wrap">
    <aside className="ad-side">
      <Link to="/" className="ad-brand"><img src="/brand/emblem.png" alt=""/><span>Scale Fish<small>Studio</small></span></Link>
      <nav>{tabs.map(([k, label, Icon]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setMsg(null); }}><Icon size={18}/> {label}</button>)}</nav>
      <button className="ad-out" onClick={() => supabase.auth.signOut()}><LogOut size={18}/> Sign out</button>
    </aside>
    <main className="ad-main">
      <div className="ad-top"><h1>{tabs.find(t => t[0] === tab)[1]}</h1><a href="/" target="_blank" rel="noreferrer">View website <ExternalLink size={16}/></a></div>
      {msg && <div className={'ad-msg ' + msg.type} role="status" key={msg.k}>{msg.text}</div>}
      {tab === 'shop' && <ShopTab say={say}/>}
      {tab === 'gallery' && <GalleryTab say={say}/>}
      {tab === 'notice' && <NoticeTab say={say}/>}
    </main>
  </div>;
}
