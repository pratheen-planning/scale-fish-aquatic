import { useEffect, useRef } from 'react';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --p (-1.2…1.2): where the element's centre sits relative to the viewport centre. CSS turns it into parallax. */
export function useParallax() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      el.style.setProperty('--p', Math.max(-1.2, Math.min(1.2, p)).toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);
  return ref;
}

/* Torn leading edge: while a section slides up into view its top edge is ragged (5 points
   offset by different amounts) and straightens out as the section reaches the top. */
const JAG = [0.2, 0.03, 0.28, 0.08, 0.24];
export function useTorn(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let raf = 0, last = -1;
    const update = () => {
      raf = 0;
      const vh = innerHeight;
      const d = Math.max(0, Math.min(vh, el.getBoundingClientRect().top));
      if (d === last) return;
      last = d;
      const k = (d / vh) * vh * 0.55;
      JAG.forEach((c, i) => el.style.setProperty('--j' + (i + 1), (k * c).toFixed(1) + 'px'));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [ref]);
}

/* Hero: scroll progress through the pinned wrapper + one-time intro + gentle pointer parallax.
   Writes --rp (left panel), --op (right panel), --s (scroll), --mx/--my (pointer). */
export function useHeroScroll(ref, startDelayMs) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = reduced();
    let intro = still ? 1 : 0, s = 0, mx = 0, my = 0, tmx = 0, tmy = 0, raf = 0;
    const apply = () => {
      raf = 0;
      mx += (tmx - mx) * 0.1; my += (tmy - my) * 0.1;
      const k = intro * (1 - s);
      el.style.setProperty('--rp', k.toFixed(4));
      el.style.setProperty('--op', (1 - k).toFixed(4));
      el.style.setProperty('--s', s.toFixed(4));
      el.style.setProperty('--mx', mx.toFixed(4));
      el.style.setProperty('--my', my.toFixed(4));
      if (Math.abs(tmx - mx) > 0.002 || Math.abs(tmy - my) > 0.002) queue();
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };
    const measure = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      const t = Math.min(1, Math.max(0, (p - 0.04) / 0.7));
      s = t * t * (3 - 2 * t);
      queue();
    };
    const onMove = e => { tmx = (e.clientX / innerWidth - 0.5) * 2; tmy = (e.clientY / innerHeight - 0.5) * 2; queue(); };
    let timer, start = 0;
    const tween = now => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / 1500);
      intro = 1 - Math.pow(1 - t, 4);
      apply();
      if (t < 1) requestAnimationFrame(tween);
    };
    if (!still) timer = setTimeout(() => requestAnimationFrame(tween), startDelayMs);
    measure();
    addEventListener('scroll', measure, { passive: true });
    addEventListener('resize', measure);
    if (!still && matchMedia('(hover:hover)').matches) addEventListener('pointermove', onMove);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); removeEventListener('scroll', measure); removeEventListener('resize', measure); removeEventListener('pointermove', onMove); };
  }, [ref, startDelayMs]);
}

/* Zigzag lines on a canvas that bend away from the cursor and drift slowly. */
export function useVectorLines(canvasRef, wrapRef) {
  useEffect(() => {
    const c = canvasRef.current, wrap = wrapRef.current;
    if (!c || !wrap) return;
    const ctx = c.getContext('2d');
    const still = reduced();
    let w = 0, h = 0, raf = 0, visible = true, px = -999, py = -999;
    const t0 = performance.now();
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const GX = 18, STEP = 18, R = 150;
    const draw = now => {
      raf = 0;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(5,8,5,.5)';
      ctx.lineWidth = 0.9;
      const drift = still ? 0 : ((now - t0) / 1000 * 5) % (STEP * 2);
      for (let x = -GX; x < w + GX; x += GX) {
        ctx.beginPath();
        for (let k = -2, y; (y = k * STEP + drift) < h + STEP; k++) {
          let X = x + (((k % 2) + 2) % 2 ? GX : 0), Y = y;
          const dx = X - px, dy = Y - py, dist = Math.hypot(dx, dy);
          if (dist < R && dist > 0.1) { const f = Math.pow(1 - dist / R, 2) * 30; X += dx / dist * f; Y += dy / dist * f; }
          k === -2 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y);
        }
        ctx.stroke();
      }
      if (!still && visible) raf = requestAnimationFrame(draw);
    };
    const onMove = e => { const r = c.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf && !still) raf = requestAnimationFrame(draw); });
    io.observe(wrap);
    size(); raf = requestAnimationFrame(draw);
    addEventListener('resize', size);
    if (!still) addEventListener('pointermove', onMove);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size); removeEventListener('pointermove', onMove); };
  }, [canvasRef, wrapRef]);
}
