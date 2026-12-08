import { memo, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import noisePng from '@/assets/noise.png';

/* Semua token punya fallback, jadi background nggak bakal hilang kalau token di CSS global berubah/hilang */
const BG_BASE = 'var(--bg-base, #04070d)';
const LINE = 'var(--line, rgba(120,160,220,0.05))';
const LINE_MAJOR = 'var(--line-major, rgba(120,160,220,0.09))';
const TEXT = 'var(--text-primary, #e8edf7)';

const GRID_IMAGE = `
  linear-gradient(to right, ${LINE_MAJOR} 1px, transparent 1px),
  linear-gradient(to bottom, ${LINE_MAJOR} 1px, transparent 1px),
  linear-gradient(to right, ${LINE} 1px, transparent 1px),
  linear-gradient(to bottom, ${LINE} 1px, transparent 1px)
`;
const GRID_SIZE = '240px 240px, 240px 240px, 48px 48px, 48px 48px';

const Crosshair = ({ className }: { className: string }) => (
  <div aria-hidden="true" className={`absolute w-6 h-6 opacity-[0.09] hidden sm:block ${className}`}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="w-full h-full" style={{ color: TEXT }}>
      <circle cx="12" cy="12" r="7" />
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="2" y1="12" x2="22" y2="12" />
    </svg>
  </div>
);

export const AnimatedBackground = memo(function AnimatedBackground({ hue = 0 }: { hue?: number } = {}) {
  const spotRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  /* ---------- Parallax ----------
     Konten depan scroll 1x. Background jauh jauh lebih pelan:
     - glow: bergeser pelan sepanjang progress scroll halaman (nggak pernah "habis")
     - grid + grain: ~0.35x kecepatan scroll (0.18x di mobile), wrap tiap 240px biar seamless */
  const { scrollY, scrollYProgress } = useScroll();
  const smoothY = useSpring(scrollY, { stiffness: 120, damping: 28, mass: 0.35 });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 80, damping: 26, mass: 0.4 });

  const glowAmp = reduce ? 0 : isMobile ? 6 : 12; // satuan vh, layer 130% tinggi jadi aman sampai 15vh
  const glowY = useTransform(smoothProgress, [0, 1], [`${glowAmp}vh`, `${-glowAmp}vh`]);

  const gridRatio = reduce ? 0 : isMobile ? -0.18 : -0.35;
  const gridY = useTransform(smoothY, (v) => (v * gridRatio) % 240);

  /* ---------- Spotlight: ikut mouse di desktop, drift pelan di touch ---------- */
  useEffect(() => {
    const spot = spotRef.current;
    if (!spot) return;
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
        mx = window.innerWidth * (0.5 + 0.28 * Math.sin(t / 9000));
        my = window.innerHeight * (0.5 + 0.22 * Math.sin(t / 6500 + 1.2));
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
  }, [reduce]);

  /* ---------- Debu halus ---------- */
  useEffect(() => {
    const c = dustRef.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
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

    const n = window.matchMedia('(pointer: coarse)').matches ? 8 : 14;
    const ps = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 0.9,
      a: 0.09 + Math.random() * 0.14,
      vx: (Math.random() - 0.5) * 7,
      vy: -(3.5 + Math.random() * 8),
    }));

    let last = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#dbe7ff';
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
  }, [reduce]);

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
        style={{
          background: BG_BASE,
          ...(hue ? { filter: `hue-rotate(${hue}deg)` } : {}),
        }}
      >
        {/* Layer 1: glow biru sinematik jauh (paling lambat), layer 130% tinggi */}
        <motion.div
          className="absolute -top-[15%] inset-x-0 h-[130%]"
          style={{
            y: glowY,
            willChange: reduce ? 'auto' : 'transform',
            background: `
              radial-gradient(ellipse 65% 50% at 25% 28%, rgba(16, 38, 74, 0.55) 0%, transparent 65%),
              radial-gradient(ellipse 60% 48% at 78% 70%, rgba(13, 29, 58, 0.45) 0%, transparent 65%)
            `,
          }}
        />

        {/* Layer 2: grid + grain arsip (~0.35x), wrap tiap 240px */}
        <motion.div
          className="absolute -top-[240px] -bottom-[240px] inset-x-0"
          style={{
            y: gridY,
            willChange: reduce ? 'auto' : 'transform',
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: GRID_IMAGE,
              backgroundSize: GRID_SIZE,
              backgroundRepeat: 'repeat',
            }}
          />
          <div
            className="grain absolute inset-0"
            style={{ backgroundImage: `url(${noisePng})` }}
          />
        </motion.div>

        {/* Vignette biru gelap */}
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at center, transparent 48%, rgba(3, 5, 11, 0.65) 100%)' }}
        />

        {/* Kode pinggir film */}
        <div
          className="hidden md:flex flex-col justify-between"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 'calc(var(--page-pad, 24px) * 0.35)',
            paddingTop: '3rem',
            paddingBottom: '3rem',
            opacity: 0.08,
          }}
        >
          <span className="film-edge-text">KODAK 5219 ▸ 14A ▸ 15 EASTMAN SAFETY FILM 2189</span>
          <span className="film-edge-text">KODAK 5219 ▸ 16A ▸ 17 EASTMAN SAFETY FILM 2189</span>
          <span className="film-edge-text">KODAK 5219 ▸ 18A ▸ 19 EASTMAN SAFETY FILM 2189</span>
        </div>

        <Crosshair className="top-6 left-6" />
        <Crosshair className="bottom-6 right-24 sm:right-28 md:right-32" />

        {/* Spotlight biru dingin */}
        <div
          ref={spotRef}
          className="lamp-breathe absolute left-0 top-0 rounded-full"
          style={{
            width: '70vmax',
            height: '70vmax',
            background: 'radial-gradient(circle, rgba(30, 72, 145, 0.14) 0%, transparent 62%)',
            willChange: reduce ? 'auto' : 'transform',
          }}
        />

        <canvas ref={dustRef} className="absolute inset-0 w-full h-full" />
      </div>

      <style>{`
        .grain {
          background-repeat: repeat;
          background-size: 256px 256px;
          opacity: 0.075;
          animation: grainShift 0.85s steps(1) infinite;
        }
        @keyframes grainShift {
          0%     { transform: translate3d(0, 0, 0); }
          12.5%  { transform: translate3d(-31px, 19px, 0); }
          25%    { transform: translate3d(44px, -13px, 0); }
          37.5%  { transform: translate3d(-17px, -42px, 0); }
          50%    { transform: translate3d(51px, 29px, 0); }
          62.5%  { transform: translate3d(-47px, 8px, 0); }
          75%    { transform: translate3d(21px, 49px, 0); }
          87.5%  { transform: translate3d(-36px, -23px, 0); }
          100%   { transform: translate3d(0, 0, 0); }
        }
        .lamp-breathe { animation: breathe 9s ease-in-out infinite; }
        @keyframes breathe { 0%, 100% { opacity: 0.85; } 50% { opacity: 1; } }
        .film-edge-text {
          font-family: var(--font-typewriter, ui-monospace, monospace);
          font-size: 8px;
          letter-spacing: 0.35em;
          color: ${TEXT};
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          white-space: nowrap;
        }
        @media (prefers-reduced-motion: reduce) {
          .grain, .lamp-breathe { animation: none; }
        }
      `}</style>
    </>
  );
});