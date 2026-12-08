import { useState, useEffect, useRef } from "react";
import { ChevronDown, Play } from "lucide-react";
import { ShowreelModal } from "./ShowreelModal";
import hsno from "@/assets/images/logo/hsno.png";
import logokotak from "@/assets/images/logo/logokotak.png";
import defaultProfilePhoto from "@/assets/images/bts/1.webp";

// Background ambient video — loops silently behind the hero section
const BG_VIDEO_URL = "https://res.cloudinary.com/asfa6j6o/video/upload/v1785344176/web_play_bg_dvwrqm.mp4";

// Actual showreel — plays in the modal when clicking "See Showreel"
const SHOWREEL_VIDEO_URL = "https://res.cloudinary.com/asfa6j6o/video/upload/v1784634115/MyHandHerSignature_Trailer_lhj3ob.mp4";

// Robust SVG silhouette fallback if the image fails to load
const FALLBACK_PHOTO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 260' fill='%23121316'%3E%3Crect width='200' height='260' fill='%23141518'/%3E%3Ccircle cx='100' cy='95' r='38' fill='%232a2b30'/%3E%3Cpath d='M40 220 c0-35 25-55 60-55 s60 20 60 55' fill='%232a2b30'/%3E%3Ctext x='100' y='245' fill='%23666' font-size='9' font-family='monospace' text-anchor='middle' letter-spacing='2'%3EPHOTO ID %23001%3C/text%3E%3C/svg%3E";

const HIGH_PRIORITY_ATTRS = { fetchpriority: "high" } as Record<string, string>;

export function Hero() {
  const [isShowreelOpen, setIsShowreelOpen] = useState(false);
  const [photoSrc, setPhotoSrc] = useState(defaultProfilePhoto);
  const sectionRef = useRef<HTMLElement>(null);
  const desktopVideoRef = useRef<HTMLVideoElement>(null);
  const mobileVideoRef = useRef<HTMLVideoElement>(null);

  // Only play the currently visible Hero ambient video while Hero is in viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const syncPlayback = (visible: boolean) => {
      const vids = [desktopVideoRef.current, mobileVideoRef.current];
      for (const v of vids) {
        if (!v) continue;
        const isShown = visible && v.offsetParent !== null;
        if (isShown) {
          v.muted = true;
          v.play().catch(() => { });
        } else {
          v.pause();
        }
      }
    };

    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        syncPlayback(!!entry?.isIntersecting);
      },
      { threshold: 0.1 }
    );
    obs.observe(el);

    const onResize = () => {
      const rect = el.getBoundingClientRect();
      const inView = rect.bottom > 0 && rect.top < window.innerHeight;
      syncPlayback(inView);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      obs.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const scrollToNext = () => {
    const el = document.getElementById("filmography-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
    }
  };

  const today = new Date();
  const dateStr = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;

  return (
    <section ref={sectionRef} className="hero-page-shell select-none">
      {/* ========================================================================= */}
      {/* ROW 1: HEADER (Snaps to --page-pad left & right margins)                   */}
      {/* ========================================================================= */}
      <header className="hero-header w-full flex items-center justify-between min-w-0 z-20">
        {/* Left: Brand Logo + Date/Reference */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
          <img
            src={hsno}
            alt="HSNO Logo"
            width={1208}
            height={451}
            loading="eager"
            decoding="async"
            {...HIGH_PRIORITY_ATTRS}
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            className="w-auto h-6 sm:h-7 lg:h-8 select-none drop-shadow shrink-0"
          />
          <div className="h-3.5 w-px bg-white/20 hidden sm:block shrink-0" />
          <span className="inquiry-meta text-[8.5px] sm:text-[9.5px] lg:text-[10px] tracking-[0.2em] text-white/50 truncate">
            <span className="hidden sm:inline">DATE: </span>{dateStr}
            <span className="hidden md:inline"> // FORM REF: C3FO_2149</span>
          </span>
        </div>

        {/* Right: Time + Personnel Dossier Pill */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="inquiry-meta text-[8.5px] sm:text-[9.5px] lg:text-[10px] tracking-[0.18em] text-white/50">
            <span className="hidden sm:inline">TIME: </span>12:54 P
          </span>
          <div className="h-3 w-px bg-white/20 hidden sm:block shrink-0" />
          <span className="inquiry-meta text-[8px] sm:text-[9px] tracking-[0.22em] text-white/40 uppercase border border-white/15 px-2 py-0.5 rounded-sm bg-white/[0.02]">
            PERSONNEL DOSSIER
          </span>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* ROW 2: MAIN (Vertically Centered Content)                                 */}
      {/* ========================================================================= */}
      <main className="hero-main w-full min-w-0 z-20 my-auto">
        {/* ----------------------------------------------------------------------- */}
        {/* DESKTOP (≥ 1024px): 12-Column Grid System with Full-Width Divider       */}
        {/* ----------------------------------------------------------------------- */}
        <div className="hidden lg:flex flex-col w-full min-w-0">
          {/* Header block: Seal + Department + Title */}
          <div className="w-full flex items-center justify-between min-w-0 pb-2.5">
            <div className="flex items-center gap-3.5">
              <div className="inquiry-seal w-11 h-11 lg:w-12 lg:h-12 rounded-full flex items-center justify-center shrink-0">
                <img
                  src={logokotak}
                  alt="Seal"
                  width={2000}
                  height={2000}
                  loading="eager"
                  decoding="async"
                  {...HIGH_PRIORITY_ATTRS}
                  draggable={false}
                  className="w-7 h-7 lg:w-7.5 lg:h-7.5 object-contain select-none"
                />
              </div>
              <div className="text-left">
                <span className="inquiry-label text-[9.5px] lg:text-[10.5px] tracking-[0.3em] uppercase text-white/45 block">
                  HSNO Creative Department
                </span>
                <h1 className="inquiry-title text-2xl lg:text-3xl tracking-[0.2em] text-white/90 font-normal leading-tight">
                  INQUIRY FORM
                </h1>
              </div>
            </div>
          </div>

          {/* Full content width divider across both columns */}
          <div className="w-full h-px bg-white/15 mb-5 lg:mb-6" />

          {/* 12-Column Grid: Left block and Photo group vertically centered to each other */}
          <div className="grid grid-cols-12 w-full min-w-0 items-center hero-desktop-grid">
            {/* Columns 1–7 (Left): FROM line, Big Name, Role, Footnote, CTAs */}
            <div className="col-span-7 flex flex-col justify-center items-start w-full min-w-0">
              {/* FROM line */}
              <span className="inquiry-label text-[9px] lg:text-[10px] tracking-[0.22em] uppercase text-white/45 block text-left">
                From: Creative Department — Inquiry Form No. 191 // {dateStr}
              </span>

              {/* FROM line -> name: 16px */}
              <div className="w-full text-left mt-4">
                <h2
                  className="inquiry-heading font-bold text-white tracking-wide uppercase"
                  style={{
                    fontSize: "clamp(48px, 5.2vw, 98px)",
                    lineHeight: 1.04,
                  }}
                >
                  MUHAMMAD NUR HUSEIN
                </h2>

                {/* Name -> role: 24px */}
                <p
                  className="inquiry-subheading text-white/70 tracking-[0.18em] uppercase mt-6 font-normal"
                  style={{
                    fontSize: "clamp(13px, 1.25vw, 18px)",
                    lineHeight: 1.3,
                  }}
                >
                  CINEMATOGRAPHER & VISUAL STORYTELLER
                </p>
              </div>

              {/* Role -> footnote: 24px */}
              <div className="max-w-xl text-left mt-6">
                <span className="inquiry-label text-[9px] lg:text-[10px] tracking-[0.2em] uppercase text-white/40 block mb-1">
                  Footnote:
                </span>
                <p className="inquiry-body text-xs lg:text-[13.5px] text-white/50 leading-relaxed font-mono">
                  Crafting visual narratives through emotionally-driven cinematography. Specializing in narrative film, commercial direction, and visual rhythm. Based in Jakarta, Indonesia.
                </p>
              </div>

              {/* Footnote -> buttons: 32px */}
              <div className="flex items-center gap-4 mt-8 w-full">
                <button
                  type="button"
                  className="inquiry-btn group min-h-[48px] px-6"
                  onClick={() => setIsShowreelOpen(true)}
                >
                  <div className="inquiry-btn-icon">
                    <Play className="w-3.5 h-3.5 text-white ml-0.5" fill="white" />
                  </div>
                  <span className="text-[10.5px] lg:text-[11.5px]">See Showreel</span>
                </button>

                <button
                  type="button"
                  className="inquiry-btn group min-h-[48px] px-6"
                  onClick={scrollToNext}
                >
                  <span className="text-[10.5px] lg:text-[11.5px]">→ Proceed to next page</span>
                </button>
              </div>
            </div>

            {/* Columns 8–12 (Right): Photo group aligned to the header's right edge */}
            <div className="col-span-5 flex flex-col items-end justify-center w-full min-w-0">
              <div className="relative flex flex-col items-stretch w-full max-w-[clamp(300px,22vw,400px)]">
                {/* Photo with wrapper (relative for absolute stamp & paperclip) */}
                <div className="relative p-2 pb-1 w-full">
                  <div
                    className="inquiry-photo-frame relative w-full aspect-[3/4] bg-[var(--bg-raised)] shadow-2xl overflow-hidden"
                    style={{ transform: "rotate(2deg)" }}
                  >
                    <img
                      src={photoSrc}
                      alt="Muhammad Nur Husein"
                      width={800}
                      height={1067}
                      loading="eager"
                      decoding="async"
                      {...HIGH_PRIORITY_ATTRS}
                      draggable={false}
                      onContextMenu={(e) => e.preventDefault()}
                      onError={() => {
                        if (photoSrc !== FALLBACK_PHOTO) setPhotoSrc(FALLBACK_PHOTO);
                      }}
                      className="w-full h-full object-cover grayscale select-none"
                    />
                    {/* Caption at top so bottom-left stamp never covers it */}
                    <div className="absolute top-0 inset-x-0 py-1 bg-black/85 border-b border-white/10 text-center z-10">
                      <span className="inquiry-label text-[8px] lg:text-[9px] tracking-[0.25em] uppercase text-white/50">
                        EVIDENCE #001 // SENO
                      </span>
                    </div>
                  </div>

                  {/* Paperclip */}
                  <div className="absolute top-0 right-7 z-20 pointer-events-none">
                    <svg width="22" height="46" viewBox="0 0 18 40" fill="none" className="drop-shadow-lg opacity-90">
                      <path
                        d="M9 1C5 1 1 5 1 9v20c0 5 4 9 9 9s8-4 8-9V7c0-3-3-6-6-6S6 4 6 7v18c0 2 2 4 4 4s3-2 3-4V9"
                        stroke="white"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* Stamp: Anchored to photo's bottom-left corner, overlapping by ~25-30%, rotate(-8deg), z-index 30 */}
                  <div
                    className="inquiry-red-stamp absolute -bottom-5 -left-5 z-30 text-[9px] lg:text-[10px] py-1.5 px-3 pointer-events-none"
                    style={{ transform: "rotate(-8deg)" }}
                  >
                    <span>INQUIRY FORM</span>
                    <span>NO. 191 — {today.getFullYear()}</span>
                    <span className="text-[7.5px] opacity-75 mt-0.5">VERIFIED // CLASSIFIED</span>
                  </div>
                </div>

                {/* 16px gap between photo and live feed box */}
                <div className="px-2 w-full mt-4">
                  <div className="inquiry-video-embed relative w-full h-16 lg:h-20 overflow-hidden rounded-sm">
                    <video
                      ref={desktopVideoRef}
                      poster={defaultProfilePhoto}
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      // @ts-ignore
                      controlsList="nodownload noplaybackrate nofullscreen"
                      disablePictureInPicture
                      onContextMenu={(e) => e.preventDefault()}
                      className="w-full h-full object-cover pointer-events-none opacity-25"
                    >
                      <source src={BG_VIDEO_URL} type="video/mp4" />
                    </video>
                    <div className="absolute inset-0 pointer-events-none inquiry-scanlines" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0d0e12] via-transparent to-[#0d0e12] pointer-events-none" />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="inquiry-label text-[8px] lg:text-[9px] tracking-[0.35em] uppercase opacity-60">
                        ▸ Live Feed — Encrypted Channel ◂
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------------------------- */}
        {/* MOBILE (< 1024px): Strict Visual Hierarchy with Pinned CTAs             */}
        {/* ----------------------------------------------------------------------- */}
        <div
          className="lg:hidden flex flex-col justify-between w-full h-full min-w-0 py-1"
          style={{ gap: "clamp(12px, 2.2vh, 22px)" }}
        >
          {/* Top Section of MAIN: Header + Name + Role */}
          <div className="w-full flex flex-col items-start gap-2.5">
            {/* 1. Logo + "INQUIRY FORM" header (Left-aligned) */}
            <div className="flex items-center gap-2.5 w-full">
              <div className="inquiry-seal w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                <img
                  src={logokotak}
                  alt="Seal"
                  width={2000}
                  height={2000}
                  loading="eager"
                  decoding="async"
                  {...HIGH_PRIORITY_ATTRS}
                  draggable={false}
                  className="w-5 h-5 object-contain select-none"
                />
              </div>
              <div className="text-left">
                <span className="inquiry-label text-[8px] tracking-[0.22em] uppercase text-white/45 block">
                  HSNO Creative Department
                </span>
                <h1 className="inquiry-title text-base sm:text-lg tracking-[0.18em] text-white/90 font-normal leading-tight">
                  INQUIRY FORM
                </h1>
              </div>
            </div>

            {/* 2. Divider */}
            <div className="w-full h-px bg-white/15 my-0.5" />

            {/* 3. "FROM:" line */}
            <span className="inquiry-label text-[8px] sm:text-[8.5px] tracking-[0.2em] uppercase text-white/45 block text-left">
              From: Creative Department — Inquiry Form No. 191 // {dateStr}
            </span>

            {/* 4. NAME (Largest element on screen, clamp(40px, 11vw, 56px), 2 lines OK) */}
            <div className="text-left w-full mt-0.5">
              <h2
                className="inquiry-heading font-bold text-white tracking-wide uppercase"
                style={{ fontSize: "clamp(40px, 10.8vw, 56px)", lineHeight: 1.04 }}
              >
                MUHAMMAD NUR HUSEIN
              </h2>
              {/* 5. Role */}
              <p className="inquiry-subheading text-[11px] sm:text-xs text-white/70 tracking-[0.16em] uppercase mt-1.5 font-normal">
                CINEMATOGRAPHER & VISUAL STORYTELLER
              </p>
            </div>
          </div>

          {/* Middle Section of MAIN: Photo Group, Footnote, Live Feed */}
          <div className="w-full flex flex-col items-start gap-2.5">
            {/* 6. Photo Group (supporting element: width ~55-60%, max 240px, rotated ~3deg, stamp bottom-right) */}
            <div className="relative w-[58%] max-w-[220px] self-start p-1.5">
              <div
                className="inquiry-photo-frame relative w-full aspect-[3/4] bg-[var(--bg-raised)] shadow-xl overflow-hidden"
                style={{ transform: "rotate(3deg)" }}
              >
                <img
                  src={photoSrc}
                  alt="Muhammad Nur Husein"
                  width={800}
                  height={1067}
                  loading="eager"
                  decoding="async"
                  {...HIGH_PRIORITY_ATTRS}
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  onError={() => {
                    if (photoSrc !== FALLBACK_PHOTO) setPhotoSrc(FALLBACK_PHOTO);
                  }}
                  className="w-full h-full object-cover grayscale select-none"
                />
                {/* Caption at top so bottom-right stamp never covers it */}
                <div className="absolute top-0 inset-x-0 py-0.5 bg-black/85 border-b border-white/10 text-center z-10">
                  <span className="inquiry-label text-[7px] tracking-[0.2em] uppercase text-white/50">
                    EVIDENCE #001 // SENO
                  </span>
                </div>
              </div>

              {/* Paperclip */}
              <div className="absolute top-0 right-4 z-20 pointer-events-none">
                <svg width="16" height="34" viewBox="0 0 18 40" fill="none" className="drop-shadow opacity-90">
                  <path
                    d="M9 1C5 1 1 5 1 9v20c0 5 4 9 9 9s8-4 8-9V7c0-3-3-6-6-6S6 4 6 7v18c0 2 2 4 4 4s3-2 3-4V9"
                    stroke="white"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Stamp: Anchored to photo's bottom-right corner, overlapping by ~25-30%, rotate(-8deg), z-index 30 */}
              <div
                className="inquiry-red-stamp absolute -bottom-3.5 -right-3.5 z-30 text-[7.5px] sm:text-[8px] py-1 px-2 pointer-events-none"
                style={{ transform: "rotate(-8deg)" }}
              >
                <span>INQUIRY FORM</span>
                <span>NO. 191 — {today.getFullYear()}</span>
                <span className="text-[6.5px] opacity-75 mt-0.5">VERIFIED // CLASSIFIED</span>
              </div>
            </div>

            {/* 7. Footnote */}
            <div className="text-left w-full mt-0.5">
              <span className="inquiry-label text-[7.5px] tracking-[0.2em] uppercase block text-white/35 mb-0.5">
                Footnote:
              </span>
              <p className="inquiry-body text-[9.5px] sm:text-[10px] leading-relaxed text-white/50">
                Crafting visual narratives through emotionally-driven cinematography.<br />
                Based in Jakarta, Indonesia.
              </p>
            </div>

            {/* 8. Live Feed Box */}
            <div className="inquiry-video-embed relative w-full h-9 sm:h-10 overflow-hidden rounded-sm shrink-0">
              <video
                ref={mobileVideoRef}
                poster={defaultProfilePhoto}
                loop
                muted
                playsInline
                preload="metadata"
                // @ts-ignore
                controlsList="nodownload noplaybackrate nofullscreen"
                disablePictureInPicture
                onContextMenu={(e) => e.preventDefault()}
                className="w-full h-full object-cover pointer-events-none opacity-25"
              >
                <source src={BG_VIDEO_URL} type="video/mp4" />
              </video>
              <div className="absolute inset-0 pointer-events-none inquiry-scanlines" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0d0e12] via-transparent to-[#0d0e12] pointer-events-none" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="inquiry-label text-[7px] tracking-[0.35em] uppercase opacity-55">
                  ▸ Live Feed — Encrypted Channel ◂
                </span>
              </div>
            </div>
          </div>

          {/* 9. CTAs pinned to bottom of MAIN (margin-top: auto) directly above footer */}
          <div className="grid grid-cols-2 gap-2.5 w-full min-w-0 mt-auto pt-1">
            <button
              type="button"
              className="inquiry-btn group w-full min-h-[48px] px-2 min-w-0"
              onClick={() => setIsShowreelOpen(true)}
            >
              <div className="inquiry-btn-icon">
                <Play className="w-3.5 h-3.5 text-white ml-0.5" fill="white" />
              </div>
              <span className="text-[10px] truncate">See Showreel</span>
            </button>

            <button
              type="button"
              className="inquiry-btn group w-full min-h-[48px] px-2 min-w-0"
              onClick={scrollToNext}
            >
              <span className="text-[10px] truncate">→ Next page</span>
            </button>
          </div>
        </div>
      </main>

      {/* ========================================================================= */}
      {/* ROW 3: FOOTER (Snaps to --page-pad left & right margins)                   */}
      {/* ========================================================================= */}
      <footer className="hero-footer w-full flex items-center justify-between min-w-0 z-20 pt-2 border-t border-white/10">
        {/* Left: Copy No. 27 + Warning */}
        <div className="text-left shrink-0">
          <span className="inquiry-label text-[7.5px] sm:text-[8.5px] tracking-[0.2em] uppercase text-white/45 block">
            Copy No. 27 of 50
          </span>
          <p className="inquiry-body text-[6.5px] sm:text-[7.5px] leading-tight text-white/30">
            The making of an exact copy of this form is strictly forbidden.
          </p>
        </div>

        {/* Center: Scroll Down Chevron */}
        <div
          className="flex flex-col items-center cursor-pointer group transition-transform duration-300 hover:translate-y-0.5 shrink-0"
          onClick={scrollToNext}
          role="button"
          tabIndex={0}
          aria-label="Scroll to next section"
        >
          <div className="rounded-full p-1.5 sm:p-2 bg-white/5 group-hover:bg-white/10 transition-colors border border-white/10">
            <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/70" />
          </div>
        </div>

        {/* Right: Geographic Coordinates with Reserved Padding for Mute Button */}
        <div className="text-right pe-16 sm:pe-20 md:pe-24 shrink-0">
          <span className="inquiry-meta text-[7.5px] sm:text-[8.5px] lg:text-[9.5px] tracking-[0.2em] text-white/45 block">
            JAKARTA // INDONESIA
          </span>
          <span className="inquiry-meta text-[6.5px] sm:text-[7.5px] lg:text-[8px] tracking-widest text-white/30 block">
            LAT -6.2088° S, LONG 106.8456° E
          </span>
        </div>
      </footer>

      {/* Showreel Modal */}
      <ShowreelModal
        isOpen={isShowreelOpen}
        onClose={() => setIsShowreelOpen(false)}
        videoUrl={SHOWREEL_VIDEO_URL}
      />

      <style>{`
        .hero-page-shell {
          --page-pad: clamp(16px, 4vw, 64px);
          display: grid;
          grid-template-rows: auto 1fr auto;
          min-height: 100dvh;
          height: 100dvh;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
          padding-inline: var(--page-pad);
          padding-top: max(env(safe-area-inset-top), clamp(10px, 2vh, 26px));
          padding-bottom: max(env(safe-area-inset-bottom), clamp(10px, 2vh, 26px));
          overflow: hidden;
          position: relative;
          background: transparent;
        }

        .hero-page-shell *,
        .hero-page-shell *::before,
        .hero-page-shell *::after {
          box-sizing: border-box;
        }

        .hero-desktop-grid {
          column-gap: clamp(24px, 4vw, 80px);
        }

        .inquiry-meta {
          font-family: var(--font-typewriter);
          letter-spacing: 0.1em;
        }

        .inquiry-seal {
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(255, 255, 255, 0.03);
        }

        .inquiry-label {
          font-family: var(--font-typewriter);
        }

        .inquiry-title {
          font-family: var(--font-typewriter);
        }

        .inquiry-heading {
          font-family: var(--font-typewriter);
        }

        .inquiry-subheading {
          font-family: var(--font-typewriter);
        }

        .inquiry-body {
          font-family: var(--font-typewriter);
        }

        .inquiry-photo-frame {
          border: 3px solid rgba(255, 255, 255, 0.12);
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.6);
        }

        .inquiry-video-embed {
          background: var(--bg-raised);
          border: 1px solid rgba(255, 255, 255, 0.15);
          box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.7);
        }

        .inquiry-scanlines {
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(255, 255, 255, 0.018) 2px,
            rgba(255, 255, 255, 0.018) 4px
          );
        }

        .inquiry-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          font-family: var(--font-typewriter);
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.65);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 3px;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .inquiry-btn:hover {
          background: rgba(255, 255, 255, 0.07);
          border-color: rgba(205, 92, 92, 0.4);
          color: rgba(255, 255, 255, 0.95);
          box-shadow: 0 0 16px rgba(205, 92, 92, 0.12);
        }

        .inquiry-btn-icon {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: rgba(205, 92, 92, 0.18);
          border: 1px solid rgba(205, 92, 92, 0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .inquiry-red-stamp {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          font-family: var(--font-typewriter);
          letter-spacing: 0.12em;
          color: #ea5a5a;
          text-transform: uppercase;
          border: 1.5px solid rgba(234, 90, 90, 0.7);
          border-radius: 2px;
          background: rgba(234, 90, 90, 0.08);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5), inset 0 0 6px rgba(234, 90, 90, 0.15);
          mix-blend-mode: screen;
          opacity: 0.88;
          line-height: 1.25;
          text-shadow: 0 0 0.5px rgba(234, 90, 90, 0.8);
          user-select: none;
          pointer-events: none;
        }
      `}</style>
    </section>
  );
}
