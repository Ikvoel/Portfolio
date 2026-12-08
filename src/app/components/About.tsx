import { useState, useRef, useEffect, useCallback } from "react";
import { ChevronLeft } from "lucide-react";

import bts1 from "@/assets/images/bts/1.webp";
import bts2 from "@/assets/images/bts/2.webp";
import bts3 from "@/assets/images/bts/3.webp";
import bts4 from "@/assets/images/bts/4.webp";
import bts5 from "@/assets/images/bts/5.webp";
import tpwt1 from "@/assets/images/tpwt/tpwt1.webp";

interface BTSPhoto {
  id: number;
  src: string;
  alt: string;
  label: string;
  role: string;
  date: string;
}

const btsPhotos: BTSPhoto[] = [
  { id: 1, src: bts1, alt: "Directing on set", label: "EVIDENCE #001 // BTS", role: "Directing On Set", date: "2026.04" },
  { id: 2, src: bts2, alt: "Camera operation & rig setup", label: "EVIDENCE #002 // BTS", role: "Camera Rig Setup", date: "2026.05" },
  { id: 3, src: bts3, alt: "Field lighting arrangement", label: "EVIDENCE #003 // BTS", role: "Field Lighting", date: "2026.06" },
  { id: 4, src: bts4, alt: "Technical camera handling", label: "EVIDENCE #004 // BTS", role: "Camera Ops", date: "2026.07" },
  { id: 5, src: bts5, alt: "Location environment & scene staging", label: "EVIDENCE #005 // BTS", role: "Location Staging", date: "2026.08" },
  { id: 6, src: tpwt1, alt: "Cinematic film still on set", label: "EVIDENCE #006 // BTS", role: "Filmography Still", date: "2026.09" },
];

/* ------------------------------------------------------------------ */
/* Shared photo stack (desktop + mobile)                               */
/* Desktop sizes scale with the collage container (cqw)                */
/* ------------------------------------------------------------------ */
interface PhotoStackProps {
  current: BTSPhoto;
  next1: BTSPhoto;
  next2: BTSPhoto;
  isSlidingOut: boolean;
  imgError: boolean;
  onImgError: () => void;
  onClick: () => void;
  size: "desktop" | "mobile";
}

function PhotoStack({ current, next1, next2, isSlidingOut, imgError, onImgError, onClick, size }: PhotoStackProps) {
  const d = size === "desktop";
  const borderStyle = d ? { borderWidth: "clamp(4px, 0.6cqw, 8px)" } : undefined;
  return (
    <div
      className="relative w-full aspect-[3/4] cursor-pointer group"
      onClick={onClick}
      title={d ? "Click to view next photo" : "Tap to see next photo"}
    >
      {/* 2nd background photo */}
      <div className="photo-card-stacked-2">
        <div
          className={`w-full h-full bg-[#18181c] ${d ? "" : "border-2"} border-solid border-[#f0ede6] overflow-hidden`}
          style={borderStyle}
        >
          <img src={next2.src} alt="Stacked BTS" width={800} height={1067} loading="eager" decoding="async" className="w-full h-full object-cover grayscale opacity-50" draggable={false} />
        </div>
      </div>

      {/* 1st background photo */}
      <div className="photo-card-stacked-1">
        <div
          className={`w-full h-full bg-[#18181c] ${d ? "" : "border-2"} border-solid border-[#f4f1ea] overflow-hidden`}
          style={borderStyle}
        >
          <img src={next1.src} alt="Stacked BTS" width={800} height={1067} loading="eager" decoding="async" className="w-full h-full object-cover grayscale opacity-70" draggable={false} />
        </div>
      </div>

      {/* Active photo */}
      <div className={`photo-card-active ${isSlidingOut ? "photo-slide-out" : ""}`}>
        <div
          className={`w-full h-full bg-[#121215] ${d ? "shadow-2xl" : "border-[3px] shadow-xl"} border-solid border-[#faf8f4] relative overflow-hidden`}
          style={borderStyle}
        >
          {!imgError ? (
            <img
              src={current.src}
              alt={current.alt}
              width={800}
              height={1067}
              loading="eager"
              decoding="async"
              onError={onImgError}
              className={`w-full h-full object-cover grayscale ${d ? "transition-transform duration-500 group-hover:scale-105" : ""}`}
              draggable={false}
            />
          ) : (
            <div className="w-full h-full bg-[#161618] flex items-center justify-center p-3 text-center">
              <span className={`inquiry-meta text-white/50 ${d ? "ps-cap-d" : "text-[8px]"}`}>{current.label}</span>
            </div>
          )}

          {/* Top caption banner */}
          <div className={`absolute top-0 inset-x-0 ${d ? "py-[0.7cqw]" : "py-0.5"} bg-black/85 border-b border-white/10 text-center z-10`}>
            <span
              className={`inquiry-label uppercase text-white/60 ${d ? "ps-cap-d tracking-[0.25em]" : "text-[7px] tracking-[0.2em]"}`}
            >
              {current.label}
            </span>
          </div>

          {/* Role tag */}
          <div
            className={`absolute ${d ? "bottom-[1cqw] right-[1cqw] px-[1cqw]" : "bottom-1 right-1 px-1"} z-10 py-0.5 rounded-xs bg-black/75 border border-white/10`}
          >
            <span className={`inquiry-meta text-white/50 tracking-wider ${d ? "ps-role-d" : "text-[6.5px]"}`}>{current.role}</span>
          </div>
        </div>

        {/* Drafting tape */}
        <div
          className={`${d ? "drafting-tape -top-2 left-4" : "drafting-tape-mobile -top-1.5 left-2"} absolute z-30 pointer-events-none`}
        />

        {/* Paperclip */}
        <div className={`absolute ${d ? "-top-3.5 right-[8%]" : "-top-2.5 right-4"} z-30 pointer-events-none`}>
          <svg
            width={d ? 22 : 16}
            height={d ? 46 : 34}
            viewBox="0 0 18 40"
            fill="none"
            className="drop-shadow-lg opacity-90"
            style={d ? { width: "clamp(22px, 2.6cqw, 34px)", height: "auto" } : undefined}
          >
            <path
              d="M9 1C5 1 1 5 1 9v20c0 5 4 9 9 9s8-4 8-9V7c0-3-3-6-6-6S6 4 6 7v18c0 2 2 4 4 4s3-2 3-4V9"
              stroke="#e6e4df"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Stamp: anchored to the photo's bottom-left corner, inside the photo wrapper */}
      <div
        className={`${d ? "collage-layer-stamp-desktop" : "collage-layer-stamp-mobile -bottom-3.5 -left-3.5"} pointer-events-none absolute z-30`}
      >
        <div className={`inquiry-red-stamp-multiply ${d ? "stamp-d" : "text-[7px] py-0.5 px-1.5"}`}>
          <span>VERIFIED</span>
          <span>CLASSIFIED // 2026</span>
          <span className={`${d ? "stamp-d-sub" : "text-[5.5px]"} opacity-75 mt-0.5`}>HSNO DEPT. CINEMA</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */
export function About() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSlidingOut, setIsSlidingOut] = useState(false);
  const [imgErrorMap, setImgErrorMap] = useState<Record<number, boolean>>({});

  const touchStartX = useRef<number | null>(null);

  // Preload & decode next image
  useEffect(() => {
    const nextIdx = (activeIndex + 1) % btsPhotos.length;
    const img = new Image();
    img.decoding = 'async';
    img.src = btsPhotos[nextIdx].src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  }, [activeIndex]);

  const nextPhoto = useCallback(() => {
    if (isSlidingOut) return;
    setIsSlidingOut(true);
    setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % btsPhotos.length);
      setIsSlidingOut(false);
    }, 350);
  }, [isSlidingOut]);

  const prevPhoto = useCallback(() => {
    if (isSlidingOut) return;
    setIsSlidingOut(true);
    setTimeout(() => {
      setActiveIndex((prev) => (prev - 1 + btsPhotos.length) % btsPhotos.length);
      setIsSlidingOut(false);
    }, 350);
  }, [isSlidingOut]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") nextPhoto();
      if (e.key === "ArrowLeft") prevPhoto();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextPhoto, prevPhoto]);

  // Touch swipe support
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (diff < -35) {
      nextPhoto();
    } else if (diff > 35) {
      prevPhoto();
    }
    touchStartX.current = null;
  };

  const scrollToNext = () => {
    const el = document.getElementById("featured-projects") || document.getElementById("works-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollBy({ top: window.innerHeight, behavior: "smooth" });
    }
  };

  const currentPhoto = btsPhotos[activeIndex];
  const nextPhoto1 = btsPhotos[(activeIndex + 1) % btsPhotos.length];
  const nextPhoto2 = btsPhotos[(activeIndex + 2) % btsPhotos.length];

  const stackProps = {
    current: currentPhoto,
    next1: nextPhoto1,
    next2: nextPhoto2,
    isSlidingOut,
    imgError: !!imgErrorMap[currentPhoto.id],
    onImgError: () => setImgErrorMap((prev) => ({ ...prev, [currentPhoto.id]: true })),
    onClick: nextPhoto,
  };

  return (
    <section id="about-section" className="about-scrapbook-section select-none">
      <div className="w-full flex-1 flex flex-col justify-center min-w-0 z-20 my-auto">
        {/* ======================================================================= */}
        {/* DESKTOP (≥ 1024px): centered 2-column composition                       */}
        {/* ======================================================================= */}
        <div className="hidden lg:grid w-full min-w-0 items-center about-desktop-grid">
          {/* LEFT: scrapbook collage (scales with its own width) */}
          <div className="flex flex-col items-start justify-center w-full min-w-0">
            {/* Eyebrow */}
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-[var(--accent-red)] opacity-85" />
              <span className="inquiry-meta text-[9.5px] lg:text-[10.5px] tracking-[0.28em] uppercase text-white/50">
                CLASSIFIED PERSONNEL FILE // DOSSIER #2026-SNO
              </span>
            </div>

            {/* Collage: [ paper ][ photo column pulled over the paper's reserved right padding ] */}
            <div
              className="collage-desktop relative w-full max-w-[980px] pt-8 pb-14 pl-2 pr-8 flex items-start"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {/* Paper + camera slip */}
              <div className="collage-paper-wrap relative z-[2]">
                <div className="collage-paper desktop-layer-paper relative bg-[#eae3d2] rounded-xs border border-[#a09682]/60 shadow-2xl">
                  {/* Header */}
                  <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#a89d8b]/60">
                    <div className="flex items-center gap-2">
                      <span className="paper-title-tag">CONFIDENTIAL</span>
                      <span className="paper-header-text">HSNO DOSSIER 191</span>
                    </div>
                  </div>

                  {/* Form fields */}
                  <div className="paper-fields">
                    <div className="paper-field">
                      <span className="paper-label">NAME:</span>
                      <span className="paper-value">Muhammad Nur Husein</span>
                    </div>
                    <div className="paper-field">
                      <span className="paper-label">AKA:</span>
                      <span className="paper-value">"Seno"</span>
                    </div>
                    <div className="paper-field">
                      <span className="paper-label">LOCATION:</span>
                      <span className="paper-value">Jakarta, Indonesia</span>
                    </div>
                    <div className="paper-field">
                      <span className="paper-label">OCCUPATION:</span>
                      <span className="paper-value">Filmmaker, Visual Storyteller</span>
                    </div>
                    <div className="paper-field">
                      <span className="paper-label">SPECIALIZATION:</span>
                      <span className="paper-value">Narrative & Experimental Film</span>
                    </div>
                  </div>

                  {/* Story */}
                  <div className="paper-story-section pt-1">
                    <span className="paper-story-heading">TELL US ABOUT YOUR STORY</span>
                    <div className="paper-lined-notebook mt-2 p-3 relative z-10">
                      <p className="paper-story-body break-words">
                        Based in Jakarta, a multidisciplinary filmmaker focusing on emotionally-driven narratives,
                        intimate visuals, and atmospheric storytelling. Currently exploring themes of identity,
                        isolation, and psychological tension through narrative and experimental film.
                      </p>
                    </div>
                  </div>

                  {/* Paper details (empty zones only) */}
                  <div className="paper-crease-line absolute top-[52%] inset-x-0 h-px pointer-events-none" />
                  <div className="coffee-ring-stain absolute bottom-4 right-6 pointer-events-none" />
                </div>

                {/* Camera log slip: overlaps only the paper's reserved bottom padding */}
                <div className="collage-slip desktop-layer-filmslip pointer-events-none">
                  <div className="slip-inner relative flex flex-col justify-between bg-[#ded7c4] border border-[#a09682]/60 rounded-xs shadow-xl">
                    <div className="ticket-notch-left absolute top-0 bottom-0 left-0 w-1.5" />
                    <div className="flex items-center justify-between border-b border-[#a89d8b]/50 pb-1 pl-1">
                      <span className="slip-h font-mono font-bold tracking-widest text-[#454037]">CAMERA LOG</span>
                      <span className="slip-h font-mono font-bold text-[#b33939] tracking-wider">CAM A</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 my-1 pl-1 font-mono text-[#24211c]">
                      <div>
                        <span className="slip-k block text-[#6b6456]">ROLL</span>
                        <span className="slip-v font-bold">01</span>
                      </div>
                      <div>
                        <span className="slip-k block text-[#6b6456]">SCENE</span>
                        <span className="slip-v font-bold">04</span>
                      </div>
                      <div>
                        <span className="slip-k block text-[#6b6456]">TAKE</span>
                        <span className="slip-v font-bold">02</span>
                      </div>
                    </div>
                    <div className="slip-f flex items-center justify-between pt-1 border-t border-[#a89d8b]/40 pl-1 font-mono text-[#454037]">
                      <span>20/11/2026</span>
                      <span>24 FPS // 5600K</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Photo column */}
              <div className="collage-photo-col relative z-10 shrink-0">
                {/* Film strip peeking from behind the photo */}
                <div className="collage-filmstrip desktop-layer-filmstrip absolute -z-10 pointer-events-none">
                  <div className="filmstrip-inner flex flex-col justify-between p-[1cqw] h-full bg-[#18181c] border border-white/15 rounded-xs shadow-lg">
                    <div className="fs-t flex justify-between items-center text-white/40 tracking-widest font-mono">
                      <span>KODAK 400TX</span>
                      <span>24A</span>
                    </div>
                    <div className="flex justify-around my-auto">
                      {[1, 2, 3].map((f) => (
                        <div
                          key={f}
                          className="bg-black/60 border border-white/20 rounded-xs"
                          style={{ width: "clamp(16px, 2.2cqw, 28px)", height: "clamp(24px, 3.1cqw, 40px)" }}
                        />
                      ))}
                    </div>
                    <div className="fs-t flex justify-between items-center text-white/30 tracking-widest font-mono">
                      <span>ISO 400 // 35MM</span>
                      <span>SAFETY FILM</span>
                    </div>
                  </div>
                </div>

                <PhotoStack size="desktop" {...stackProps} />
              </div>
            </div>
          </div>

          {/* RIGHT: heading, BTS controls, page progression */}
          <div className="flex flex-col items-start justify-center w-full min-w-0">
            <div className="w-full flex flex-col items-start text-left">
              <h2
                className="inquiry-heading font-bold text-white tracking-wide uppercase"
                style={{ fontSize: "clamp(48px, 6vw, 96px)", lineHeight: 1.05 }}
              >
                ABOUT
              </h2>

              <p className="inquiry-subheading text-white/70 tracking-[0.16em] uppercase mt-3 font-normal text-sm lg:text-base">
                Visual storyteller, cinematographer, and director crafting emotion through rhythm, lens, and atmospheric light.
              </p>

              <div className="w-full h-px bg-white/15 my-6 lg:my-8" />

              {/* BTS Photo Controls */}
              <div className="w-full bg-[var(--bg-raised)] border border-white/10 rounded-sm p-4 lg:p-5 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="inquiry-label text-[9px] lg:text-[10px] tracking-[0.25em] uppercase text-white/50">
                    BEHIND THE SCENES ARCHIVE
                  </span>
                  <span className="inquiry-meta text-[10px] text-white/70 tracking-widest font-mono bts-counter-display">
                    0{activeIndex + 1} / 0{btsPhotos.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 mb-4">
                  {btsPhotos.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveIndex(i)}
                      className="h-1.5 rounded-full transition-all duration-300"
                      style={{
                        width: i === activeIndex ? "24px" : "6px",
                        background: i === activeIndex ? "var(--accent-red)" : "rgba(255, 255, 255, 0.2)",
                      }}
                      aria-label={`Go to photo ${i + 1}`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-3 w-full">
                  <button
                    type="button"
                    onClick={prevPhoto}
                    className="p-2.5 rounded-xs bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-white/70 hover:text-white"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button type="button" onClick={nextPhoto} className="inquiry-btn group flex-1 min-h-[48px] px-4">
                    <span className="text-[10.5px] lg:text-[11.5px]">NEXT PHOTO →</span>
                  </button>
                </div>
              </div>

              <button type="button" className="inquiry-btn group w-full min-h-[48px] px-6" onClick={scrollToNext}>
                <span className="text-[10.5px] lg:text-[11.5px]">→ PROCEED TO NEXT PAGE</span>
              </button>
            </div>
          </div>
        </div>

        {/* ======================================================================= */}
        {/* MOBILE (< 1024px): strict normal flow                                   */}
        {/* ======================================================================= */}
        <div className="lg:hidden flex flex-col items-start w-full min-w-0 py-2 gap-3.5 sm:gap-4">
          {/* Eyebrow */}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[var(--accent-red)] opacity-85" />
            <span className="inquiry-meta text-[8.5px] sm:text-[9.5px] tracking-[0.25em] uppercase text-white/50">
              CLASSIFIED PERSONNEL FILE // DOSSIER #2026-SNO
            </span>
          </div>

          {/* Heading */}
          <h2
            className="inquiry-heading font-bold text-white tracking-wide uppercase text-left"
            style={{ fontSize: "clamp(36px, 9.5vw, 54px)", lineHeight: 1.05 }}
          >
            ABOUT
          </h2>

          <p className="inquiry-subheading text-white/70 tracking-[0.14em] uppercase text-xs leading-relaxed text-left">
            Visual storyteller, cinematographer, and director crafting emotion through rhythm, lens, and atmospheric light.
          </p>

          {/* SCRAPBOOK MOBILE: normal flow with reserved overlap zones */}
          <div className="w-full flex flex-col items-stretch my-2">
            {/* Row A: photo stack above the paper */}
            <div className="w-full flex justify-end z-20 relative mb-[-40px] pr-2">
              <div className="w-[60%] max-w-[220px]">
                <PhotoStack size="mobile" {...stackProps} />
              </div>
            </div>

            {/* Row B: main paper (height: auto) */}
            <div
              className="w-full bg-[#eae3d2] rounded-xs border border-[#a09682]/60 shadow-xl relative z-10 p-4 sm:p-5"
              style={{
                paddingTop: "80px",
                paddingBottom: "36px",
                transform: "rotate(-1deg)",
              }}
            >
              <div className="flex items-center justify-between pb-1.5 mb-3 border-b border-[#a89d8b]">
                <span className="paper-title-tag text-[7px]">CONFIDENTIAL</span>
                <span className="paper-header-text text-[7.5px]">HSNO DOSSIER 191</span>
              </div>

              <div className="space-y-2 mb-3.5 w-full">
                <div className="paper-field-stacked">
                  <span className="paper-label-mobile">NAME:</span>
                  <span className="paper-value-mobile">Muhammad Nur Husein</span>
                </div>
                <div className="paper-field-stacked">
                  <span className="paper-label-mobile">AKA:</span>
                  <span className="paper-value-mobile">"Seno"</span>
                </div>
                <div className="paper-field-stacked">
                  <span className="paper-label-mobile">LOCATION:</span>
                  <span className="paper-value-mobile">Jakarta, Indonesia</span>
                </div>
                <div className="paper-field-stacked">
                  <span className="paper-label-mobile">OCCUPATION:</span>
                  <span className="paper-value-mobile">Filmmaker, Visual Storyteller</span>
                </div>
                <div className="paper-field-stacked">
                  <span className="paper-label-mobile">SPECIALIZATION:</span>
                  <span className="paper-value-mobile">Narrative & Experimental Film</span>
                </div>
              </div>

              <div className="paper-story-section pt-1">
                <span className="paper-story-heading-mobile">TELL US ABOUT YOUR STORY</span>
                <div className="paper-lined-notebook mt-1.5 p-2.5 relative z-20">
                  <p className="paper-story-body-mobile break-words">
                    Based in Jakarta, a multidisciplinary filmmaker focusing on emotionally-driven narratives,
                    intimate visuals, and atmospheric storytelling. Currently exploring themes of identity,
                    isolation, and psychological tension through narrative and experimental film.
                  </p>
                </div>
              </div>

              <div className="paper-crease-line absolute top-[52%] inset-x-0 h-px pointer-events-none" />
              <div className="coffee-ring-stain-mobile absolute top-3 left-2.5 pointer-events-none" />
            </div>

            {/* Row C: camera log slip below the paper */}
            <div className="w-full flex justify-start z-20 relative mt-[-24px] pl-2">
              <div
                className="w-[54%] max-w-[210px] bg-[#ded7c4] border border-[#a09682]/60 rounded-xs shadow-lg p-2 font-mono relative overflow-hidden"
                style={{ transform: "rotate(-3deg)" }}
              >
                <div className="ticket-notch-left absolute top-0 bottom-0 left-0 w-1.5" />
                <div className="flex items-center justify-between border-b border-[#a89d8b]/50 pb-1 pl-1">
                  <span className="text-[7.5px] font-bold text-[#454037] tracking-wider">CAMERA LOG</span>
                  <span className="text-[7px] text-[#b33939] font-bold">CAM A</span>
                </div>
                <div className="grid grid-cols-3 gap-1 my-1 pl-1 text-[7.5px] text-[#24211c]">
                  <div>
                    <span className="block text-[6px] text-[#6b6456]">ROLL</span>
                    <span className="font-bold">01</span>
                  </div>
                  <div>
                    <span className="block text-[6px] text-[#6b6456]">SCENE</span>
                    <span className="font-bold">04</span>
                  </div>
                  <div>
                    <span className="block text-[6px] text-[#6b6456]">TAKE</span>
                    <span className="font-bold">02</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-[#a89d8b]/40 pl-1 text-[6.5px] text-[#454037]">
                  <span>20/11/2026</span>
                  <span>24 FPS // 5600K</span>
                </div>
              </div>
            </div>
          </div>

          {/* BTS Controls */}
          <div className="w-full flex flex-col gap-2.5 mt-1">
            <div className="flex items-center justify-between w-full">
              <span className="inquiry-label text-[8px] tracking-[0.2em] uppercase text-white/50">BTS ARCHIVE</span>
              <div className="flex items-center gap-1">
                {btsPhotos.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    className="h-1 rounded-full transition-all duration-300"
                    style={{
                      width: i === activeIndex ? "16px" : "4px",
                      background: i === activeIndex ? "var(--accent-red)" : "rgba(255, 255, 255, 0.2)",
                    }}
                    aria-label={`Go to photo ${i + 1}`}
                  />
                ))}
              </div>
              <span className="inquiry-meta text-[9px] text-white/70 tracking-widest font-mono bts-counter-display">
                0{activeIndex + 1} / 0{btsPhotos.length}
              </span>
            </div>

            <button type="button" onClick={nextPhoto} className="inquiry-btn group w-full min-h-[48px] px-4">
              <span className="text-[10px]">NEXT PHOTO →</span>
            </button>

            <button type="button" className="inquiry-btn group w-full min-h-[48px] px-4" onClick={scrollToNext}>
              <span className="text-[10px]">→ PROCEED TO NEXT PAGE</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .about-scrapbook-section {
          --page-pad: clamp(16px, 4vw, 64px);
          width: 100%;
          min-height: 100dvh;
          position: relative;
          overflow: hidden;
          box-sizing: border-box;
          padding-inline: var(--page-pad);
          padding-top: clamp(24px, 4vh, 48px);
          padding-bottom: clamp(24px, 4vh, 48px);
          background: transparent;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .about-scrapbook-section *,
        .about-scrapbook-section *::before,
        .about-scrapbook-section *::after {
          box-sizing: border-box;
        }

        /* ---------- Desktop: one centered composition, tight gap between collage and panel ---------- */
        @media (min-width: 1024px) {
          .about-desktop-grid {
            grid-template-columns: minmax(0, 1fr) clamp(340px, 28vw, 460px);
            column-gap: clamp(32px, 5vw, 96px);
            max-width: 1560px;
            margin-inline: auto;
          }
        }

        /* ---------- Collage: everything scales with the collage width (cqw) ---------- */
        .collage-desktop {
          container-type: inline-size;
          --overlap: 12cqw;                         /* photo column overlaps the paper by this much */
          --safe-gap: clamp(28px, 3.6cqw, 44px);    /* clearance between text and photo */
        }

        .collage-paper-wrap {
          flex: 1 1 0;
          min-width: 0;
        }

        .collage-paper {
          padding: clamp(20px, 3.4cqw, 36px);
          padding-right: calc(var(--overlap) + var(--safe-gap));  /* text never goes under the photo */
          padding-bottom: clamp(60px, 9cqw, 96px);                /* reserved for the camera slip */
        }

        .collage-photo-col {
          width: clamp(240px, 38cqw, 400px);
          margin-left: calc(var(--overlap) * -1);
          margin-top: -3cqw;
        }

        .collage-filmstrip {
          top: -3cqw;
          right: -3.5cqw;
          width: 62%;
          max-width: 220px;
          height: clamp(110px, 16cqw, 170px);
        }

        .collage-slip {
          position: absolute;
          left: 3%;
          bottom: calc(clamp(60px, 9cqw, 96px) * -0.5);
          width: 40%;
          max-width: 300px;
          z-index: 20;
        }

        .slip-inner { padding: clamp(8px, 1.3cqw, 14px); }
        .slip-h { font-size: clamp(8px, 1.15cqw, 12px); }
        .slip-k { font-size: clamp(6.5px, 0.9cqw, 10px); }
        .slip-v { font-size: clamp(9px, 1.35cqw, 15px); }
        .slip-f { font-size: clamp(7px, 1cqw, 11px); }
        .fs-t { font-size: clamp(7px, 0.95cqw, 11px); }

        .desktop-layer-filmstrip { transform: rotate(6deg); }
        .desktop-layer-paper { transform: rotate(-1.5deg); }
        .desktop-layer-filmslip { transform: rotate(-4deg); }

        .ps-cap-d { font-size: clamp(8px, 1.05cqw, 12px); }
        .ps-role-d { font-size: clamp(7.5px, 1cqw, 11px); }

        .stamp-d {
          font-size: clamp(9px, 1.25cqw, 13px);
          padding: 0.35em 0.8em;
        }
        .stamp-d-sub { font-size: 0.78em; }

        /* ---------- Paper typography (desktop scales with cqw) ---------- */
        .paper-title-tag {
          font-family: var(--font-typewriter);
          font-size: clamp(9px, 1.2cqw, 12px);
          letter-spacing: 0.15em;
          color: #b33939;
          border: 1px solid rgba(179, 57, 57, 0.45);
          padding: 1px 4px;
          border-radius: 2px;
          background: rgba(179, 57, 57, 0.06);
        }

        .paper-header-text {
          font-family: var(--font-typewriter);
          font-size: clamp(10px, 1.35cqw, 14px);
          letter-spacing: 0.15em;
          color: #4a453e;
          text-transform: uppercase;
        }

        .paper-fields {
          display: flex;
          flex-direction: column;
          gap: clamp(6px, 1cqw, 12px);
          margin-bottom: clamp(14px, 2cqw, 24px);
        }

        .paper-field {
          display: flex;
          align-items: baseline;
          gap: 0.6rem;
          border-bottom: 1px solid rgba(160, 150, 130, 0.4);
          padding-bottom: 2px;
        }

        .paper-label {
          font-family: var(--font-typewriter);
          color: #3b3731;
          font-size: clamp(11px, 1.55cqw, 16px);
          letter-spacing: 0.08em;
          flex-shrink: 0;
        }

        .paper-value {
          font-family: var(--font-handwriting);
          color: #171615;
          font-size: clamp(19px, 2.9cqw, 30px);
          font-weight: 600;
          line-height: 1.15;
          overflow-wrap: anywhere;
        }

        .paper-story-heading {
          font-family: var(--font-typewriter);
          font-size: clamp(10px, 1.4cqw, 14px);
          letter-spacing: 0.16em;
          color: #454038;
          font-weight: 700;
          text-transform: uppercase;
          display: block;
        }

        .paper-lined-notebook {
          border-radius: 2px;
          background: repeating-linear-gradient(
            transparent,
            transparent 24px,
            rgba(150, 140, 120, 0.3) 24px,
            rgba(150, 140, 120, 0.3) 25px
          );
        }

        .paper-story-body {
          font-family: var(--font-handwriting);
          color: #171615;
          font-size: clamp(18px, 2.6cqw, 27px);
          line-height: 1.4;
          font-weight: 500;
          overflow-wrap: anywhere;
        }

        /* When the collage gets narrow, stack LABEL above VALUE so values never get squeezed */
        @container (max-width: 700px) {
          .collage-desktop .paper-field {
            flex-direction: column;
            gap: 0;
          }
        }

        /* ---------- Mobile paper typography (unchanged) ---------- */
        .paper-field-stacked {
          display: flex;
          flex-direction: column;
          border-bottom: 1px solid rgba(160, 150, 130, 0.4);
          padding-bottom: 3px;
        }

        .paper-label-mobile {
          font-family: var(--font-typewriter);
          color: #4a453e;
          font-size: 10.5px;
          letter-spacing: 0.08em;
          line-height: 1.2;
        }

        .paper-value-mobile {
          font-family: var(--font-handwriting);
          color: #171615;
          font-size: 18.5px;
          font-weight: 600;
          line-height: 1.2;
          overflow-wrap: anywhere;
        }

        .paper-story-heading-mobile {
          font-family: var(--font-typewriter);
          font-size: 10px;
          letter-spacing: 0.16em;
          color: #454038;
          font-weight: 700;
          text-transform: uppercase;
          display: block;
        }

        .paper-story-body-mobile {
          font-family: var(--font-handwriting);
          color: #1b1b1b;
          font-size: 18px;
          line-height: 1.35;
          font-weight: 500;
          overflow-wrap: anywhere;
        }

        @media (min-width: 640px) {
          .paper-story-body-mobile { font-size: 19px; }
        }

        /* ---------- Paper texture ---------- */
        .paper-crease-line {
          background: rgba(0, 0, 0, 0.04);
          border-bottom: 1px solid rgba(255, 255, 255, 0.35);
        }

        .coffee-ring-stain {
          width: clamp(56px, 7cqw, 84px);
          height: clamp(56px, 7cqw, 84px);
          border-radius: 50%;
          border: 3px solid rgba(110, 75, 45, 0.1);
          box-shadow: inset 0 0 6px rgba(110, 75, 45, 0.08), 0 0 2px rgba(110, 75, 45, 0.05);
          opacity: 0.06;
          filter: blur(0.4px);
        }

        .coffee-ring-stain-mobile {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: 2.5px solid rgba(110, 75, 45, 0.1);
          box-shadow: inset 0 0 5px rgba(110, 75, 45, 0.08);
          opacity: 0.06;
          filter: blur(0.3px);
        }

        .drafting-tape {
          width: clamp(44px, 5.2cqw, 66px);
          height: clamp(16px, 1.9cqw, 24px);
          background: rgba(246, 241, 230, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.4);
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
          transform: rotate(-15deg);
        }

        .drafting-tape-mobile {
          width: 36px;
          height: 14px;
          background: rgba(246, 241, 230, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.4);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
          transform: rotate(-15deg);
        }

        .ticket-notch-left {
          background-image: radial-gradient(circle at 0px 8px, transparent 4px, #ded7c4 4.5px);
          background-size: 6px 16px;
        }

        /* ---------- Photo stack ---------- */
        .photo-card-stacked-2 {
          position: absolute;
          inset: 0;
          transform: translate(10px, 12px) rotate(5deg);
          z-index: 6;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
        }

        .photo-card-stacked-1 {
          position: absolute;
          inset: 0;
          transform: translate(5px, 6px) rotate(-3deg);
          z-index: 7;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
        }

        .photo-card-active {
          position: absolute;
          inset: 0;
          transform: rotate(3deg);
          z-index: 8;
          transition: transform 0.35s ease-out, opacity 0.35s ease-out;
        }

        .photo-slide-out {
          transform: translate(40px, -15px) rotate(8deg);
          opacity: 0.3;
        }

        .inquiry-red-stamp-multiply {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          font-family: var(--font-typewriter);
          letter-spacing: 0.12em;
          color: #ba2f2f;
          text-transform: uppercase;
          border: 1.5px solid rgba(186, 47, 47, 0.85);
          border-radius: 2px;
          background: rgba(186, 47, 47, 0.08);
          mix-blend-mode: multiply;
          opacity: 0.88;
          line-height: 1.25;
          text-shadow: 0 0 0.5px rgba(186, 47, 47, 0.6);
        }

        .collage-layer-stamp-desktop {
          bottom: -1.8cqw;
          left: -1.8cqw;
          transform: rotate(-8deg);
        }
        .collage-layer-stamp-mobile { transform: rotate(-8deg); }

        @media (prefers-reduced-motion: reduce) {
          .photo-card-active,
          .photo-slide-out {
            transition: none !important;
            transform: rotate(3deg) !important;
          }
        }
      `}</style>
    </section>
  );
}