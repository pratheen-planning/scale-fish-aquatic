import { useEffect, useState } from 'react';
import { supabase } from './supabase.js';
import { projectGallery, demoVideos } from '../data/demo.js';

/* The site structure: Gallery > 3 categories, Shop > 5 categories. */
export const GALLERY_CATEGORIES = [
  { slug: 'aquascaping', label: 'Aquascaping', blurb: 'Planted tanks composed with wood, stone and water.' },
  { slug: 'paludarium-vivarium', label: 'Paludarium & Vivarium', blurb: 'Part land, part water, built as living habitats.' },
  { slug: 'terrarium', label: 'Terrarium', blurb: 'Small green worlds in glass.' }
];

export const SHOP_CATEGORIES = [
  { slug: 'plants', label: 'Plants', blurb: 'Plants for aquascapes, paludariums and terrariums.', image: '/media/moss-landscape-aquarium.jpg' },
  { slug: 'paludarium-terrarium', label: 'Paludarium & Terrarium', blurb: 'Paludariums and terrariums, ready-made or built to order.', image: '/media/miniature-forest-jar.jpeg' },
  { slug: 'terrarium-lights', label: 'Terrarium Lights', blurb: 'Lighting for plants that grow in glass.', image: '/media/empty-aquarium-layout.jpeg' },
  { slug: 'woods-stones', label: 'Woods & Stones', blurb: 'Driftwood, branches and rocks for hardscape.', image: '/media/aquascape-buddha-branches.jpeg' },
  { slug: 'fertilizers', label: 'Fertilizers', blurb: 'Nutrition for healthy plant growth.', image: '/media/large-moss-aquarium.jpg' }
];

export const STATUS = {
  in_stock: { label: 'In stock', tone: 'ok' },
  limited: { label: 'Limited stock', tone: 'warn' },
  out_of_stock: { label: 'Out of stock', tone: 'out' }
};

export const labelFor = (list, slug) => list.find(c => c.slug === slug)?.label || '';

export const KERALA_DISTRICTS = ['Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki', 'Ernakulam', 'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'];

const builtIn = [
  ...projectGallery.map((p, i) => ({ id: 'photo-' + i, type: 'image', title: p.title, category: p.cat, src: p.image, caption: p.description })),
  ...demoVideos.map((v, i) => ({ id: 'video-' + i, type: 'video', title: v.title, category: v.cat, src: v.src, poster: v.poster, caption: v.description }))
];

/* Gallery items: whatever was uploaded in the admin page first, then the built-in studio work. */
export function useGallery() {
  const [items, setItems] = useState(builtIn);
  useEffect(() => {
    if (!supabase) return;
    let off = false;
    supabase.from('media').select('*').eq('published', true).order('created_at', { ascending: false }).then(({ data, error }) => {
      if (off || error || !data?.length) return;
      const uploaded = data.map(m => ({ id: m.id, type: m.media_type === 'video' ? 'video' : 'image', title: m.title, category: m.category || '', src: m.url, caption: m.caption || '' }));
      setItems([...uploaded, ...builtIn]);
    });
    return () => { off = true; };
  }, []);
  return items;
}

export function useProducts() {
  const [state, setState] = useState({ products: [], loaded: !supabase });
  useEffect(() => {
    if (!supabase) return;
    let off = false;
    supabase.from('products').select('*').eq('published', true).order('created_at', { ascending: false }).then(({ data }) => {
      if (!off) setState({ products: data || [], loaded: true });
    });
    return () => { off = true; };
  }, []);
  return state;
}

export function useSetting(key) {
  const [value, setValue] = useState('');
  useEffect(() => {
    if (!supabase) return;
    let off = false;
    supabase.from('site_settings').select('value').eq('key', key).maybeSingle().then(({ data }) => { if (!off && data?.value) setValue(data.value); });
    return () => { off = true; };
  }, [key]);
  return value;
}
