import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useNavigate } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import noisePng from '@/assets/noise.png';
import { shortFilms } from './works/shortFilms';
import { musicVideos } from './works/musicVideos';
import { commercials } from './works/commercials';
import { commercialReels } from './works/commercialReels';
import { personalProjects } from './works/personalProjects';
import { featuredFilms } from './works/data';
import { slugifyCategory, slugifyProject, normalizeSlug } from './works/types';
import type { Project } from './works/types';
import { FEATURED_WORKS } from './works/featuredList';
import type { WorkType } from './works/featuredList';

/* ------------------------------------------------------------------ */
/* Ambil data karya dari file yang sudah ada (berdasarkan type + title) */
/* ------------------------------------------------------------------ */
const SOURCES: Record<WorkType, Project[]> = {
    shortFilm: shortFilms,
    musicVideo: musicVideos,
    commercial: commercials,
    commercialReels: commercialReels,
    personalProject: personalProjects,
    ongoing: featuredFilms,
};

const isDirectVideo = (u?: string): boolean => {
    if (!u) return false;
    if (/\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u)) return true;
    return u.includes('res.cloudinary.com') && u.includes('/video/');
};

interface ResolvedWork {
    key: string;
    code: string;
    title: string;
    category: string;
    year: string;
    image: string;
    preview?: string;
    to: string;
}

function resolveWorks(): ResolvedWork[] {
    const out: ResolvedWork[] = [];
    FEATURED_WORKS.forEach((entry) => {
        const list = SOURCES[entry.type] ?? [];
        const p = list.find((x) => normalizeSlug(x.title) === normalizeSlug(entry.title));
        if (!p) {
            if (import.meta.env.DEV) {
                console.warn(
                    `[FeaturedWorks] Judul "${entry.title}" tidak ketemu di type "${entry.type}". Judul yang ada:`,
                    list.map((x) => x.title),
                );
            }
            return;
        }
        const preview = isDirectVideo(p.previewVideoUrl)
            ? p.previewVideoUrl
            : isDirectVideo(p.videoUrl)
                ? p.videoUrl
                : undefined;
        out.push({
            key: `${entry.type}-${p.id}`,
            code: `CODE_${String(out.length + 1).padStart(3, '0')} //`,
            title: p.title,
            category: p.category,
            year: p.year,
            image: p.image,
            preview,
            to: `/project/${slugifyCategory(p.category)}/${slugifyProject(p.title)}`,
        });
    });
    return out;
}

/* Warna lembar: biru sinematik, tab pucat seperti pembatas map arsip */
const TONES = [
    { sheet: '#0b1830', tab: '#b7c7e0' },
    { sheet: '#122443', tab: '#9fb4d4' },
    { sheet: '#091325', tab: '#c6d3e8' },
    { sheet: '#193056', tab: '#8ea6cc' },
    { sheet: '#0d1c38', tab: '#aebfda' },
    { sheet: '#14284b', tab: '#bccbe3' },
];

/* ------------------------------------------------------------------ */
/* Satu lembar                                                         */
/* ------------------------------------------------------------------ */
interface SheetProps {
    work: ResolvedWork;
    index: number;
    active: boolean;
    onActivate: (i: number) => void;
    onOpen: (to: string) => void;
}

const Sheet = memo(function Sheet({ work, index, active, onActivate, onOpen }: SheetProps) {
    const tone = TONES[index % TONES.length];
    const vref = useRef<HTMLVideoElement>(null);
    const [armed, setArmed] = useState(false); // video baru dimuat setelah pertama kali aktif
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (active) setArmed(true);
        const v = vref.current;
        if (!v) return;
        if (active) v.play().catch(() => { });
        else v.pause();
    }, [active, armed]);

    const handleClick = () => {
        const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        // Mouse/keyboard: langsung buka. Touch: tap pertama menarik lembar, tap kedua membuka.
        if (canHover || active) onOpen(work.to);
        else onActivate(index);
    };

    const style = { '--sheet': tone.sheet, '--tab': tone.tab, '--ti': index % 3 } as CSSProperties;

    return (
        <button
            type="button"
            data-bento
            aria-label={`${work.title}, ${work.category} ${work.year}`}
            className={`fw-sheet ${active ? 'is-active' : ''}`}
            style={style}
            onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') onActivate(index);
            }}
            onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) onActivate(index);
            }}
            onClick={handleClick}
        >
            <span aria-hidden className="fw-tab">{work.code}</span>
            <span aria-hidden className="fw-bloom" />

            <span className="fw-paper">
                <img src={work.image} alt="" width={800} height={450} loading="eager" decoding="async" className="fw-bg" draggable={false} />
                <span aria-hidden className="fw-shade" />
                <span aria-hidden className="fw-grain" style={{ backgroundImage: `url(${noisePng})` }} />

                {/* Kondisi tertutup: judul vertikal + kode file */}
                <span className="fw-vtitle">{work.title}</span>
                <span aria-hidden className="fw-foot">FILE_{String(index + 1).padStart(2, '0')}//</span>

                {/* Kondisi ditarik keluar: kartu video */}
                <span className="fw-card">
                    <img src={work.image} alt="" loading="eager" decoding="async" className="fw-media fw-kenburns" draggable={false} />
                    {armed && work.preview && !failed && (
                        <video
                            ref={vref}
                            className="fw-media"
                            src={work.preview}
                            poster={work.image}
                            muted
                            loop
                            playsInline
                            autoPlay
                            preload="auto"
                            disablePictureInPicture
                            onContextMenu={(e) => e.preventDefault()}
                            onError={() => setFailed(true)}
                        />
                    )}
                    <span aria-hidden className="fw-scan" />
                </span>

                <span className="fw-info">
                    <span className="fw-info-text">
                        <span className="fw-info-title">{work.title}</span>
                        <span className="fw-info-meta">{work.category} // {work.year}</span>
                    </span>
                    <span className="fw-open">
                        OPEN <ArrowUpRight className="w-3 h-3" />
                    </span>
                </span>

                <span aria-hidden className="fw-glow" />
            </span>
        </button>
    );
});

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */
export function FeaturedWorks() {
    const navigate = useNavigate();
    const works = useMemo(resolveWorks, []);
    const [active, setActive] = useState<number | null>(null);

    if (works.length === 0) return null;

    return (
        <section id="featured-works" className="fw-section select-none">
            <div className="fw-inner">
                <div className="fw-head">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 rounded-full bg-[var(--accent-red)] opacity-85" />
                            <span className="fw-eyebrow">ARCHIVE INDEX // SELECTED FILES</span>
                        </div>
                        <h2 className="fw-heading">BEST WORKS</h2>
                    </div>
                    <button type="button" data-bento className="fw-viewall" onClick={() => navigate('/works/featured')}>
                        VIEW ALL <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                </div>

                <div
                    className={`fw-stack ${active !== null ? 'has-active' : ''}`}
                    onPointerLeave={(e) => {
                        if (e.pointerType === 'mouse') setActive(null);
                    }}
                >
                    {works.map((w, i) => (
                        <Sheet
                            key={w.key}
                            work={w}
                            index={i}
                            active={active === i}
                            onActivate={setActive}
                            onOpen={(to) => navigate(to)}
                        />
                    ))}
                </div>
            </div>

            <style>{`
                .fw-section {
                    --page-pad: clamp(16px, 4vw, 64px);
                    --fw-ease: cubic-bezier(0.16, 1, 0.3, 1);
                    width: 100%;
                    position: relative;
                    box-sizing: border-box;
                    padding-inline: var(--page-pad);
                    padding-block: clamp(56px, 10vh, 120px);
                    background: transparent;
                }
                .fw-section *, .fw-section *::before, .fw-section *::after { box-sizing: border-box; }
                .fw-inner { max-width: 1280px; margin-inline: auto; }

                .fw-head {
                    display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;
                    margin-bottom: clamp(28px, 5vh, 48px);
                }
                .fw-eyebrow {
                    font-family: var(--font-typewriter);
                    font-size: 9.5px; letter-spacing: 0.26em; text-transform: uppercase;
                    color: rgba(255, 255, 255, 0.5);
                }
                .fw-heading {
                    font-family: var(--font-typewriter);
                    font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em;
                    font-size: clamp(36px, 6vw, 84px); line-height: 1.05; color: #fff;
                }
                .fw-viewall {
                    display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0;
                    min-height: 44px; padding: 0 16px;
                    font-family: var(--font-typewriter); font-size: 10.5px; letter-spacing: 0.18em;
                    color: rgba(255, 255, 255, 0.7);
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.12); border-radius: 3px;
                    cursor: pointer; transition: color .25s, border-color .25s, background .25s;
                }
                .fw-viewall:hover { color: #fff; border-color: rgba(90, 150, 255, 0.55); background: rgba(40, 100, 255, 0.1); }

                /* ---------- Tumpukan lembar ---------- */
                .fw-stack { display: flex; flex-direction: column; gap: 32px; padding-top: 26px; }

                .fw-sheet {
                    position: relative; display: block; width: 100%; height: 68px;
                    padding: 0; border: 0; background: none; text-align: left; cursor: pointer;
                    color: #eef2fa; font: inherit;
                    transition: height .55s var(--fw-ease), transform .55s var(--fw-ease), opacity .35s ease;
                }
                .fw-sheet.is-active { height: 310px; z-index: 5; }
                .fw-stack.has-active .fw-sheet:not(.is-active) { opacity: .62; }
                .fw-sheet:focus-visible { outline: 2px solid rgba(160, 200, 255, 0.7); outline-offset: 4px; }

                .fw-tab {
                    position: absolute; z-index: 3; top: -25px; left: calc(14px + var(--ti) * 16px);
                    height: 26px; padding: 0 20px 0 12px; display: flex; align-items: center;
                    background: var(--tab); color: #0a1220;
                    font-family: var(--font-typewriter); font-weight: 700; font-size: 9.5px;
                    letter-spacing: 0.2em; white-space: nowrap;
                    clip-path: polygon(0 100%, 0 20%, 5% 0, calc(100% - 18px) 0, 100% 100%);
                    transition: filter .35s ease, transform .55s var(--fw-ease);
                }
                .fw-sheet.is-active .fw-tab { filter: brightness(1.12); transform: translateY(-2px); }

                .fw-bloom {
                    position: absolute; inset: 0; z-index: 0; border-radius: 12px; pointer-events: none;
                    box-shadow: 0 0 40px -4px rgba(40, 110, 255, 0.6), 0 0 90px -10px rgba(30, 90, 255, 0.4);
                    opacity: 0; transition: opacity .4s ease;
                }
                .fw-sheet.is-active .fw-bloom { opacity: 1; }

                .fw-paper {
                    position: absolute; inset: 0; z-index: 1; overflow: hidden; display: block;
                    border-radius: 4px 12px 10px 10px;
                    background: var(--sheet);
                    box-shadow: 0 14px 28px -14px rgba(0, 0, 0, 0.6),
                                inset 0 1px 0 rgba(190, 215, 255, 0.18),
                                inset 0 0 0 1px rgba(140, 175, 235, 0.12);
                }
                .fw-bg {
                    position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
                    opacity: .34; mix-blend-mode: luminosity; filter: saturate(.85);
                    transition: opacity .55s ease, transform .9s var(--fw-ease);
                }
                .fw-sheet.is-active .fw-bg { opacity: .1; }
                .fw-shade {
                    position: absolute; inset: 0;
                    background: linear-gradient(180deg, rgba(4, 9, 22, 0.05) 0%, rgba(4, 9, 22, 0.7) 100%);
                }
                .fw-grain { position: absolute; inset: 0; background-size: 256px 256px; opacity: .09; mix-blend-mode: overlay; pointer-events: none; }

                /* Judul kondisi tertutup */
                .fw-vtitle {
                    position: absolute; left: 18px; top: 50%; transform: translateY(-50%);
                    max-width: calc(100% - 36px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                    font-family: var(--font-typewriter); font-weight: 700; text-transform: uppercase;
                    font-size: 14px; letter-spacing: 0.14em; color: rgba(238, 242, 250, 0.92);
                    text-shadow: 0 1px 12px rgba(0, 0, 0, 0.8);
                    transition: opacity .25s ease;
                }
                .fw-foot { display: none; }
                .fw-sheet.is-active .fw-vtitle { opacity: 0; }

                /* Kartu video yang "ditarik keluar" */
                .fw-card {
                    position: absolute; left: 12px; right: 12px; top: 12px; bottom: 66px; z-index: 2;
                    overflow: hidden; border-radius: 6px; display: block;
                    border: 1px solid rgba(170, 200, 255, 0.35);
                    background: #050a16;
                    box-shadow: 0 10px 28px -8px rgba(0, 0, 0, 0.7);
                    opacity: 0; transform: translateY(28px) scale(0.985); pointer-events: none;
                    transition: opacity .35s ease, transform .6s var(--fw-ease);
                }
                .fw-sheet.is-active .fw-card { opacity: 1; transform: none; transition-delay: .1s; }
                .fw-media { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
                .fw-kenburns { animation: fwKen 14s ease-in-out infinite alternate; }
                @keyframes fwKen { from { transform: scale(1); } to { transform: scale(1.08); } }
                .fw-scan {
                    position: absolute; inset: 0; pointer-events: none;
                    background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255, 255, 255, 0.018) 2px, rgba(255, 255, 255, 0.018) 4px);
                }

                .fw-info {
                    position: absolute; left: 14px; right: 14px; bottom: 12px; z-index: 2;
                    display: flex; align-items: center; justify-content: space-between; gap: 10px;
                    opacity: 0; transform: translateY(10px);
                    transition: opacity .3s ease, transform .5s var(--fw-ease);
                }
                .fw-sheet.is-active .fw-info { opacity: 1; transform: none; transition-delay: .15s; }
                .fw-info-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
                .fw-info-title {
                    font-family: var(--font-glamour); font-size: 20px; line-height: 1.15;
                    color: #fff; text-shadow: 0 2px 14px rgba(0, 0, 0, 0.7);
                    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                }
                .fw-info-meta {
                    font-family: var(--font-typewriter); font-size: 9px; letter-spacing: 0.2em;
                    text-transform: uppercase; color: rgba(205, 218, 240, 0.65);
                }
                .fw-open {
                    flex-shrink: 0; display: inline-flex; align-items: center; gap: 4px;
                    padding: 7px 11px; border-radius: 9999px;
                    font-family: var(--font-typewriter); font-size: 9.5px; letter-spacing: 0.18em;
                    color: #eaf1ff; background: rgba(40, 100, 255, 0.22); border: 1px solid rgba(120, 170, 255, 0.5);
                }

                /* Glow rim biru, hanya saat aktif */
                .fw-glow {
                    position: absolute; inset: 0; z-index: 3; pointer-events: none; border-radius: inherit;
                    box-shadow: inset 0 0 0 1px rgba(175, 210, 255, 0.55), inset 0 0 22px 3px rgba(80, 150, 255, 0.55), inset 0 0 70px rgba(30, 100, 255, 0.3);
                    opacity: 0; transition: opacity .4s ease;
                }
                .fw-sheet.is-active .fw-glow { opacity: 1; }

                /* ---------- Desktop: lembar berdiri, ditarik ke atas + melebar ---------- */
                @media (min-width: 1024px) {
                    .fw-stack {
                        flex-direction: row; gap: 0; align-items: stretch;
                        height: clamp(440px, 64vh, 580px); padding-top: 26px;
                    }
                    .fw-sheet {
                        height: 100%; width: auto; flex: 1 1 0; min-width: 0; margin-left: -8px;
                        transition: flex-grow .6s var(--fw-ease), transform .55s var(--fw-ease), opacity .35s ease;
                    }
                    .fw-sheet:first-child { margin-left: 0; }
                    .fw-sheet.is-active { height: 100%; flex-grow: 4.4; transform: translateY(-16px); }
                    .fw-paper { box-shadow: -14px 0 28px -10px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(190, 215, 255, 0.18), inset 0 0 0 1px rgba(140, 175, 235, 0.12); }

                    .fw-vtitle {
                        left: 20px; top: auto; bottom: 60px; transform: rotate(180deg);
                        writing-mode: vertical-rl; max-width: none; max-height: calc(100% - 120px);
                        font-size: clamp(15px, 1.5vw, 21px);
                    }
                    .fw-foot {
                        display: block; position: absolute; left: 20px; bottom: 18px;
                        font-family: var(--font-typewriter); font-size: 9.5px; letter-spacing: 0.22em;
                        color: rgba(205, 218, 240, 0.55);
                    }
                    .fw-card { left: 16px; right: 16px; top: 16px; bottom: 92px; }
                    .fw-info { left: 20px; right: 20px; bottom: 20px; }
                    .fw-info-title { font-size: clamp(22px, 2.2vw, 30px); }
                }

                @media (prefers-reduced-motion: reduce) {
                    .fw-sheet, .fw-card, .fw-info, .fw-tab, .fw-bg, .fw-glow, .fw-bloom { transition-duration: .01ms !important; transition-delay: 0s !important; }
                    .fw-sheet.is-active { transform: none; }
                    .fw-kenburns { animation: none; }
                }
            `}</style>
        </section>
    );
}