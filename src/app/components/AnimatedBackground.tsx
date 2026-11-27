import { memo, useEffect, useRef, useState } from 'react';
import noisePng from '@/assets/noise.png';

const GRID = 240; // big grid cell size, must match GRID_SIZE below

const GRID_IMAGE = `
  linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px),
  linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px),
  linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px),
  linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)
`;
const GRID_SIZE = `${GRID}px ${GRID}px, ${GRID}px ${GRID}px, 48px 48px, 48px 48px`;

type Mode = 'root' | 'container' | 'js';

const Crosshair = ({ className }: { className: string }) => (
  <div aria-hidden="true" className={`absolute w-6 h-6 opacity-[0.09] hidden sm:block ${className}`}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-white w-full h-full">
      <circle cx="12" cy="12" r="7" />
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="2" y1="12" x2="22" y2="12" />
    </svg>
  </div>
);

const describe = (el: HTMLElement) =>
  `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : ''
  }`;

// Find the element that REALLY scrolls: the window, body, or a big inner container
const findScroller = (): { el: HTMLElement; kind: 'root' | 'container' } | null => {
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const se = document.scrollingElement;
  if (se && se.scrollHeight > vh + 8) return { el: document.body, kind: 'root' };

  let best: HTMLElement | null = null;
  let bestArea = 0;
  const candidates: HTMLElement[] = [
    document.body,
    ...Array.from(document.body.querySelectorAll<HTMLElement>('*')),
  ];
  for (const el of candidates) {
    if (el.scrollHeight <= el.clientHeight + 8) continue;
    if (el.clientHeight < vh * 0.6 || el.clientWidth < vw * 0.6) continue;
    const oy = getComputedStyle(el).overflowY;
    if (oy !== 'auto' && oy !== 'scroll') continue;
    const area = el.clientHeight * el.clientWidth;
    if (area > bestArea) {
      best = el;
      bestArea = area;
    }
  }
  return best ? { el: best, kind: 'container' } : null;
};

export const AnimatedBackground = memo(function AnimatedBackground({ hue = 0 }: { hue?: number } = {}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const jsGridRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>('root');

  // 1) Paint the grid as the scroller's own scrolling background (browser scrolls it = zero lag)
  useEffect(() => {
    const debug = new URLSearchParams(window.location.search).has('bgdebug');
    let applied: HTMLElement | null = null;
    let prev = { image: '', size: '', repeat: '', attach: '' };

    const clear = () => {
      if (!applied) return;
      applied.style.backgroundImage = prev.image;
      applied.style.backgroundSize = prev.size;
      applied.style.backgroundRepeat = prev.repeat;
      applied.style.backgroundAttachment = prev.attach;
      applied = null;
    };

    const apply = (el: HTMLElement, attach: 'scroll' | 'local') => {
      if (applied === el) {
        el.style.backgroundAttachment = attach;
        return;
      }
      clear();
      prev = {
        image: el.style.backgroundImage,
        size: el.style.backgroundSize,
        repeat: el.style.backgroundRepeat,
        attach: el.style.backgroundAttachment,
      };
      el.style.backgroundImage = GRID_IMAGE;
      el.style.backgroundSize = GRID_SIZE;
      el.style.backgroundRepeat = 'repeat';
      el.style.backgroundAttachment = attach;
      applied = el;
    };

    let lastDesc = '';
    const evaluate = () => {
      if (document.hidden) return;
      const found = findScroller();
      if (!found) {
        clear();
        setMode('js');
        if (debug && lastDesc !== 'js') console.log('[bg] mode: js fallback (no scroller found)');
        lastDesc = 'js';
        return;
      }
      apply(found.el, found.kind === 'root' ? 'scroll' : 'local');
      setMode(found.kind);
      const d = `${found.kind}:${describe(found.el)}`;
      if (debug && d !== lastDesc) console.log('[bg] mode:', found.kind, '| scroller:', describe(found.el));
      lastDesc = d;
    };

    evaluate();
    const interval = window.setInterval(evaluate, 1200);
    const onResize = () => evaluate();
    window.addEventListener('resize', onResize);
    window.addEventListener('load', onResize);
    const t1 = window.setTimeout(evaluate, 300);
    const t2 = window.setTimeout(evaluate, 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onResize);
      clear();
    };
  }, []);

  // 2) Last-resort fallback: JS-driven grid, only when nothing scrolls natively
  useEffect(() => {
    if (mode !== 'js') return;
    const tops = new Map<HTMLElement, number>();
    let els: HTMLElement[] = [];
    let lastScan = -1e9;
    let lastScrollY = window.scrollY;
    let offset = 0;
    let raf = 0;

    const scan = () => {
      const root = rootRef.current;
      const found = Array.from(
        document.querySelectorAll<HTMLElement>(
          '[data-bg-anchor], main, main > *, #root > *, #root > * > *, #__next > *, body > section, section'
        )
      );
      els = found
        .filter((el) => {
          if (root && (root === el || root.contains(el))) return false;
          const cs = getComputedStyle(el);
          return cs.position !== 'fixed' && cs.display !== 'none';
        })
        .slice(0, 80);
      const keep = new Set(els);
      for (const k of Array.from(tops.keys())) if (!keep.has(k)) tops.delete(k);
    };

    const tick = () => {
      const now = performance.now();
      if (now - lastScan > 600) {
        scan();
        lastScan = now;
      }
      const sy = window.scrollY;
      const dSy = sy - lastScrollY;
      lastScrollY = sy;

      const deltas: number[] = [];
      const minH = window.innerHeight * 0.5;
      for (const el of els) {
        const top = el.getBoundingClientRect().top;
        const prev = tops.get(el);
        tops.set(el, top);
        if (prev === undefined) continue;
        const d = prev - top;
        if (Math.abs(d) > 0.01 && el.offsetHeight >= minH) deltas.push(d);
      }

      let move = 0;
      if (Math.abs(dSy) > 0.01) move = dSy;
      else if (deltas.length) {
        deltas.sort((a, b) => a - b);
        move = deltas[Math.floor(deltas.length / 2)];
      }
      offset += Math.max(-5000, Math.min(5000, move));

      if (jsGridRef.current) {
        const shift = -(((offset % GRID) + GRID) % GRID);
        jsGridRef.current.style.transform = `translate3d(0, ${shift}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  // 3) Spotlight: follows mouse on desktop, Lissajous drift on touch
  useEffect(() => {
    const spot = spotRef.current;
    if (!spot) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let x = mx;
    let y = my;
    const place = () => {
      const h = spot.offsetWidth / 2;
      spot.style.transform = `translate3d(${x - h}px, ${y - h}px, 0)`;
    };
    place();
    if (reduce) return;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    if (!coarse) window.addEventListener('mousemove', onMove, { passive: true });

    let raf = 0;
    const tick = (t: number) => {
      if (coarse) {
        mx = window.innerWidth * (0.5 + 0.3 * Math.sin(t / 9000));
        my = window.innerHeight * (0.5 + 0.25 * Math.sin(t / 6500 + 1.2));
      }
      x += (mx - x) * 0.08;
      y += (my - y) * 0.08;
      place();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // 4) Dust particles on a canvas
  useEffect(() => {
    const c = dustRef.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const n = window.matchMedia('(pointer: coarse)').matches ? 8 : 16;
    const ps = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random(),
      a: 0.12 + Math.random() * 0.18,
      vx: (Math.random() - 0.5) * 8,
      vy: -(4 + Math.random() * 10),
    }));

    let last = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      for (const p of ps) {
        if (!reduce) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
          if (p.x < -4) p.x = w + 4;
          else if (p.x > w + 4) p.x = -4;
        }
        ctx.globalAlpha = p.a;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <>
      {/* Fixed overlays (transparent base; body provides the dark color, scroller provides the grid) */}
      <div
        ref={rootRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
        style={hue ? { filter: `hue-rotate(${hue}deg)` } : undefined}
      >
        {/* Vignette */}
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.6) 100%)' }}
        />

        {/* Lamp pool */}
        <div
          className="lamp-breathe absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 35% 45%, rgba(255,214,170,0.09) 0%, transparent 60%)' }}
        />

        {/* JS fallback grid (only rendered when nothing scrolls natively) */}
        {mode === 'js' && (
          <div
            className="absolute inset-0"
            style={{
              WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 50% 50%, black 25%, transparent 80%)',
              maskImage: 'radial-gradient(ellipse 75% 65% at 50% 50%, black 25%, transparent 80%)',
            }}
          >
            <div
              ref={jsGridRef}
              className="absolute left-0 right-0 top-0"
              style={{
                bottom: -GRID,
                willChange: 'transform',
                backgroundImage: GRID_IMAGE,
                backgroundSize: GRID_SIZE,
              }}
            />
          </div>
        )}

        {/* Grain */}
        <div className="grain absolute" style={{ backgroundImage: `url(${noisePng})` }} />

        {/* Film edge code */}
        <div
          className="hidden md:flex flex-col justify-between"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 'calc(var(--page-pad) * 0.35)',
            paddingTop: '3rem',
            paddingBottom: '3rem',
            opacity: 0.09,
          }}
        >
          <span className="film-edge-text">KODAK 5219 ▸ 14A ▸ 15 EASTMAN SAFETY FILM 2189</span>
          <span className="film-edge-text">KODAK 5219 ▸ 16A ▸ 17 EASTMAN SAFETY FILM 2189</span>
          <span className="film-edge-text">KODAK 5219 ▸ 18A ▸ 19 EASTMAN SAFETY FILM 2189</span>
        </div>

        <Crosshair className="top-6 left-6" />
        <Crosshair className="bottom-6 right-24 sm:right-28 md:right-32" />

        {/* Spotlight */}
        <div
          ref={spotRef}
          className="absolute left-0 top-0 rounded-full"
          style={{
            width: '70vmax',
            height: '70vmax',
            background: 'radial-gradient(circle, rgba(255,214,170,0.14) 0%, transparent 60%)',
            willChange: 'transform',
          }}
        />

        <canvas ref={dustRef} className="absolute inset-0 w-full h-full" />

        <div className="film-flicker absolute inset-0" />
      </div>

      <style>{`
        html { background: #0f0e0d; }
        .grain {
          inset: -50%;
          background-repeat: repeat;
          background-size: 256px 256px;
          opacity: 0.09;
          will-change: transform;
          animation: grainShift 0.8s steps(1) infinite;
        }
        @keyframes grainShift {
          0%     { transform: translate3d(0, 0, 0); }
          12.5%  { transform: translate3d(-37px, 21px, 0); }
          25%    { transform: translate3d(52px, -14px, 0); }
          37.5%  { transform: translate3d(-18px, -49px, 0); }
          50%    { transform: translate3d(63px, 33px, 0); }
          62.5%  { transform: translate3d(-55px, 8px, 0); }
          75%    { transform: translate3d(24px, 57px, 0); }
          87.5%  { transform: translate3d(-41px, -26px, 0); }
          100%   { transform: translate3d(0, 0, 0); }
        }
        .lamp-breathe { animation: breathe 9s ease-in-out infinite; }
        @keyframes breathe { 0%, 100% { opacity: 0.85; } 50% { opacity: 1; } }
        .film-flicker {
          background: rgba(0, 0, 0, 0.05);
          opacity: 0;
          animation: flicker 11s linear infinite;
        }
        @keyframes flicker {
          0%, 18%   { opacity: 0; }
          18.4%     { opacity: 1; }
          18.9%     { opacity: 0; }
          52%       { opacity: 0; }
          52.3%     { opacity: 0.7; }
          52.6%     { opacity: 0; }
          53.1%     { opacity: 0.9; }
          53.5%     { opacity: 0; }
          81%       { opacity: 0; }
          81.4%     { opacity: 1; }
          82%, 100% { opacity: 0; }
        }
        .film-edge-text {
          font-family: var(--font-typewriter);
          font-size: 8px;
          letter-spacing: 0.35em;
          color: #fff;
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          white-space: nowrap;
        }
        @media (prefers-reduced-motion: reduce) {
          .grain, .lamp-breathe, .film-flicker { animation: none; }
        }
      `}</style>
    </>
  );
});