import { useEffect, useState } from 'react';

const seen = () => {
  try { return sessionStorage.getItem('sfa-loaded') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches; }
  catch { return false; }
};

export default function Loader() {
  const [done, setDone] = useState(seen);
  const [leaving, setLeaving] = useState(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    if (done) return;
    document.body.classList.add('is-locked');
    const start = performance.now(), dur = 1800;
    let raf, t1;
    const tick = now => {
      const p = Math.min(1, (now - start) / dur);
      setPct(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setLeaving(true);
        t1 = setTimeout(() => {
          try { sessionStorage.setItem('sfa-loaded', '1'); } catch {}
          document.body.classList.remove('is-locked');
          setDone(true);
        }, 1100);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(t1); document.body.classList.remove('is-locked'); };
  }, [done]);

  if (done) return null;
  return <div className={'loader' + (leaving ? ' leaving' : '')} role="status" aria-label="Loading">
    <img className="loader-logo" src="/brand/logo.png" alt="Scale Fish Aquatic"/>
    <span className="loader-pct">{pct}<small>%</small></span>
  </div>;
}
