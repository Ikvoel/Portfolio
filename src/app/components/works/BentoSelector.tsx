'use client';
import { useId } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { useNavigate } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { FILTERS, FILTER_SLUG } from './types';
import type { FilterId } from './types';
import { categoryPalette } from './palette';

export { SortControl, CreditCard, EmptyState, PhotoCard, AudioList } from './cards';

interface BentoSelectorProps {
    onSelect?: (id: FilterId) => void;
    countFor: (id: FilterId) => number;
    pools: Partial<Record<FilterId, string[]>>;
    nonce: number;
}

/* ---- Tunable animation constants ---- */
const WALLET_SPRING = {
    type: 'spring' as const,
    stiffness: 260,
    damping: 20,
    mass: 0.9,
};

const RETRACT_TRANSITION = {
    duration: 0.32,
    ease: 'easeInOut' as const,
};

const PAPER_STAGGER_S = 0;
const THUMB_STAGGER_S = 0.05;

const FOLDER_CSS = `
.bento-grid {
  overflow: visible;
}

.bento-folder {
  overflow: visible;
  transition: opacity 300ms ease-out, filter 300ms ease-out;
}

.bento-folder-action {
  background: rgba(15, 32, 74, 0.55);
  border: 1px solid rgba(200, 225, 255, 0.32);
  transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1), background-color 300ms ease, border-color 300ms ease;
}

@media (hover: hover) and (pointer: fine) {
  .bento-grid:hover .bento-folder:not(:hover) {
    opacity: 0.55;
    filter: blur(1px);
  }
  .bento-folder:hover .bento-folder-action,
  .bento-folder:focus-visible .bento-folder-action {
    transform: translate(1px, -1px) scale(1.06);
    background: rgba(30, 94, 255, 0.48);
    border-color: rgba(215, 235, 255, 0.72);
  }
  .bento-folder-front-glass {
    -webkit-backdrop-filter: blur(10px) saturate(1.3);
    backdrop-filter: blur(10px) saturate(1.3);
  }
}

@media (max-width: 768px) {
  .bento-folder-front-glass {
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bento-folder {
    transition: opacity 200ms ease-out !important;
  }
}
`;

export function BentoSelector({ onSelect, countFor, pools, nonce }: BentoSelectorProps) {
    const navigate = useNavigate();
    const reduce = !!useReducedMotion();
    const uid = useId().replace(/:/g, '');
    const backClipId = `bento-folder-back-${uid}`;
    const frontClipId = `bento-folder-front-${uid}`;

    const pocketVariants: Variants = {
        rest: { y: 0, transition: RETRACT_TRANSITION },
        open: { y: reduce ? 0 : 2, transition: WALLET_SPRING },
    };

    const glowVariants: Variants = {
        rest: { opacity: 0, transition: { duration: 0.28, ease: 'easeInOut' } },
        open: { opacity: 1, transition: { duration: 0.3, ease: 'easeOut' } },
    };

    const blurVariants: Variants = {
        rest: {
            filter: 'blur(14px) saturate(1.4) brightness(1.08)',
            transition: { duration: 0.32, ease: 'easeInOut' },
        },
        open: {
            filter: 'blur(8px) saturate(1.5) brightness(1.15)',
            transition: { duration: 0.38, ease: 'easeOut' },
        },
    };

    return (
        <div className="bento-grid grid grid-cols-2 md:grid-cols-6 gap-3 md:gap-3.5 max-w-6xl mx-auto">
            <style>{FOLDER_CSS}</style>

            {/* Shared SVG clipPaths (objectBoundingBox) for folder backplate & frosted front pocket */}
            <svg width="0" height="0" aria-hidden="true" className="absolute pointer-events-none">
                <defs>
                    <clipPath id={backClipId} clipPathUnits="objectBoundingBox">
                        <path d="M 0,0.08 Q 0,0 0.04,0 L 0.34,0 Q 0.37,0 0.39,0.04 L 0.43,0.10 Q 0.45,0.13 0.49,0.13 L 0.96,0.13 Q 1,0.13 1,0.21 L 1,0.92 Q 1,1 0.96,1 L 0.04,1 Q 0,1 0,0.92 Z" />
                    </clipPath>
                    <clipPath id={frontClipId} clipPathUnits="objectBoundingBox">
                        <path d="M 0,0.12 Q 0,0 0.04,0 L 0.31,0 Q 0.34,0 0.36,0.05 L 0.41,0.14 Q 0.43,0.18 0.47,0.18 L 0.96,0.18 Q 1,0.18 1,0.28 L 1,0.88 Q 1,1 0.96,1 L 0.04,1 Q 0,1 0,0.88 Z" />
                    </clipPath>
                </defs>
            </svg>

            {FILTERS.map((f, i) => {
                const pal = categoryPalette[f.id];
                const count = countFor(f.id);
                const Icon = pal.icon;
                const pool = pools[f.id] || [];
                const bgImg = pool.length > 0 ? pool[(nonce + i) % pool.length] : undefined;
                const fileCode = `FILE // ${String(i + 1).padStart(2, '0')}`;
                const isWide = pal.spanClass.includes('md:col-span-4');

                const paperVariants: Variants = {
                    rest: {
                        y: 0,
                        x: 0,
                        rotate: 0,
                        transition: RETRACT_TRANSITION,
                    },
                    open: reduce
                        ? { y: -8, x: 0, rotate: 0, transition: { duration: 0.2, ease: 'easeOut' } }
                        : {
                              y: '-30%',
                              x: '2%',
                              rotate: isWide ? -2.4 : -6,
                              transition: { ...WALLET_SPRING, delay: PAPER_STAGGER_S },
                          },
                };

                const thumbVariants: Variants = {
                    rest: {
                        y: 0,
                        x: 0,
                        rotate: 0,
                        transition: RETRACT_TRANSITION,
                    },
                    open: reduce
                        ? { y: -8, x: 0, rotate: 0, transition: { duration: 0.2, ease: 'easeOut' } }
                        : {
                              y: '-18%',
                              x: '-1%',
                              rotate: isWide ? -1 : -2.5,
                              transition: { ...WALLET_SPRING, delay: THUMB_STAGGER_S },
                          },
                };

                return (
                    <motion.button
                        key={f.id}
                        type="button"
                        data-bento="true"
                        aria-label={`${f.label}, ${count} karya`}
                        initial="rest"
                        animate="rest"
                        whileHover="open"
                        whileFocus="open"
                        whileTap="open"
                        onClick={() => {
                            if (onSelect) {
                                onSelect(f.id);
                            } else {
                                navigate(`/works/${FILTER_SLUG[f.id]}`);
                            }
                        }}
                        style={{ isolation: 'isolate' }}
                        className={`bento-folder group relative text-left h-[196px] md:h-[238px] cursor-pointer outline-none select-none hover:z-20 focus-visible:z-20 active:z-20 focus-visible:ring-2 focus-visible:ring-sky-200/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#050811] rounded-[18px] ${pal.spanClass}`}
                    >
                        {/* z-0: Folder Back Panel (with headroom above pocket) */}
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 pointer-events-none"
                            style={{
                                zIndex: 0,
                                clipPath: `url(#${backClipId})`,
                                background: 'linear-gradient(155deg, #0d2b78 0%, #071746 48%, var(--bg-base, #050811) 100%)',
                                boxShadow: 'inset 0 1px 0 rgba(190, 220, 255, 0.25), inset 0 -16px 32px rgba(2, 6, 18, 0.7)',
                            }}
                        >
                            <div
                                className="absolute inset-0 opacity-35"
                                style={{
                                    backgroundImage:
                                        'linear-gradient(to right, rgba(160,190,235,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(160,190,235,0.08) 1px, transparent 1px)',
                                    backgroundSize: '28px 28px',
                                }}
                            />
                            <span
                                className="absolute top-[4.5%] left-[5.5%] text-[8.5px] md:text-[9.5px] tracking-[0.2em] uppercase text-blue-100/60"
                                style={{ fontFamily: 'var(--font-typewriter)' }}
                            >
                                {fileCode}
                            </span>
                        </div>

                        {/* z-1: Back Card (thin bluish-white archive paper) */}
                        <motion.div
                            aria-hidden="true"
                            variants={paperVariants}
                            className="absolute left-[7%] right-[7%] top-[33%] bottom-[12%] rounded-[10px] pointer-events-none"
                            style={{
                                zIndex: 1,
                                background: 'linear-gradient(180deg, rgba(226, 238, 255, 0.82) 0%, rgba(190, 212, 248, 0.58) 100%)',
                                border: '1px solid rgba(255, 255, 255, 0.55)',
                                boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.35)',
                            }}
                        />

                        {/* z-2: Front Card (category thumbnail peeking 10-15% above pocket lip) */}
                        <motion.div
                            aria-hidden="true"
                            variants={thumbVariants}
                            className="absolute left-[4.5%] right-[4.5%] top-[28%] bottom-[7%] rounded-[12px] overflow-hidden pointer-events-none"
                            style={{
                                zIndex: 2,
                                border: '1px solid rgba(255, 255, 255, 0.26)',
                                boxShadow: '0 8px 22px rgba(2, 6, 20, 0.65)',
                                background: 'linear-gradient(145deg, #0b1e54 0%, #061030 60%, #04091c 100%)',
                            }}
                        >
                            {bgImg ? (
                                <img
                                    src={bgImg}
                                    alt=""
                                    loading="eager"
                                    decoding="async"
                                    {...({ fetchpriority: 'high' } as Record<string, string>)}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div
                                    className="w-full h-full"
                                    style={{
                                        backgroundImage:
                                            'radial-gradient(circle at 30% 25%, rgba(30, 94, 255, 0.28), transparent 60%), linear-gradient(to right, rgba(160,190,235,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(160,190,235,0.09) 1px, transparent 1px)',
                                        backgroundSize: '100% 100%, 24px 24px, 24px 24px',
                                    }}
                                />
                            )}
                            <div
                                className="absolute inset-0"
                                style={{
                                    background: 'linear-gradient(180deg, rgba(6, 14, 38, 0.08) 0%, rgba(4, 9, 24, 0.35) 100%)',
                                }}
                            />
                        </motion.div>

                        {/* z-3: Front Frosted Glass Pocket (strictly 2D, always in front of cards) */}
                        <motion.div
                            aria-hidden="true"
                            variants={pocketVariants}
                            className="absolute inset-x-0 bottom-0 h-[58%] pointer-events-none"
                            style={{
                                zIndex: 3,
                                clipPath: `url(#${frontClipId})`,
                            }}
                        >
                            {/* Aligned blurred thumbnail copy behind the glass */}
                            <div className="absolute inset-x-0 bottom-0 h-[172.41%] overflow-hidden pointer-events-none">
                                <div className="absolute left-[4.5%] right-[4.5%] top-[28%] bottom-[7%] rounded-[12px] overflow-hidden">
                                    {bgImg ? (
                                        <motion.img
                                            variants={blurVariants}
                                            src={bgImg}
                                            alt=""
                                            loading="eager"
                                            decoding="async"
                                            className="w-full h-full object-cover scale-[1.15]"
                                        />
                                    ) : (
                                        <motion.div
                                            variants={blurVariants}
                                            className="w-full h-full scale-[1.15]"
                                            style={{
                                                background: 'radial-gradient(circle at 30% 25%, rgba(30, 94, 255, 0.42), rgba(7, 19, 54, 0.92) 70%)',
                                            }}
                                        />
                                    )}
                                </div>
                            </div>

                            {/* Cool blue-white glass layer */}
                            <div
                                className="bento-folder-front-glass absolute inset-0"
                                style={{
                                    background:
                                        'linear-gradient(135deg, rgba(220, 235, 255, 0.22) 0%, rgba(160, 198, 255, 0.12) 48%, rgba(12, 32, 82, 0.36) 100%)',
                                    border: '1px solid rgba(255, 255, 255, 0.35)',
                                    boxShadow:
                                        'inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -18px 34px rgba(4, 10, 28, 0.55)',
                                }}
                            />

                            {/* Thin center/bottom vignette for text contrast */}
                            <div
                                className="absolute inset-0"
                                style={{
                                    background:
                                        'radial-gradient(90% 80% at 50% 65%, rgba(4, 10, 28, 0.36) 0%, rgba(4, 10, 28, 0.16) 70%, transparent 100%)',
                                }}
                            />

                            {/* Crisp 1px top lip & border outline */}
                            <svg
                                viewBox="0 0 100 100"
                                preserveAspectRatio="none"
                                aria-hidden="true"
                                className="absolute inset-0 w-full h-full pointer-events-none"
                            >
                                <path
                                    d="M 0,12 Q 0,0 4,0 L 31,0 Q 34,0 36,5 L 41,14 Q 43,18 47,18 L 96,18 Q 100,18 100,28 L 100,88 Q 100,100 96,100 L 4,100 Q 0,100 0,88 Z"
                                    fill="none"
                                    stroke="rgba(220, 236, 255, 0.38)"
                                    strokeWidth="1.2"
                                    vectorEffect="non-scaling-stroke"
                                />
                            </svg>
                        </motion.div>

                        {/* z-4: Front Pocket Text Content */}
                        <motion.div
                            variants={pocketVariants}
                            className="absolute inset-x-0 bottom-0 h-[58%] flex flex-col justify-between px-4 pb-3.5 pt-5 md:px-5 md:pb-4 md:pt-6 pointer-events-none"
                            style={{ zIndex: 4 }}
                        >
                            <div className="flex justify-end">
                                <span
                                    className="metadata text-[9px] md:text-[10px] tracking-[0.16em] text-blue-100/75"
                                    style={{
                                        writingMode: 'vertical-rl',
                                        textShadow: '0 1px 4px rgba(2, 6, 18, 0.8)',
                                    }}
                                >
                                    {count} karya
                                </span>
                            </div>

                            <div className="mt-auto flex items-end justify-between gap-2">
                                <div
                                    className="flex items-center gap-2 min-w-0 text-blue-50"
                                    style={{ textShadow: '0 1px 8px rgba(2, 6, 18, 0.85)' }}
                                >
                                    <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 text-sky-200/90" />
                                    <h3 className="film-title text-sm md:text-base font-normal leading-none truncate">
                                        {f.label}
                                    </h3>
                                </div>

                                <span
                                    aria-hidden="true"
                                    className="bento-folder-action shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] md:text-[10px] tracking-[0.14em] uppercase text-blue-50/90"
                                    style={{ fontFamily: 'var(--font-typewriter)' }}
                                >
                                    <span className="hidden sm:inline">OPEN</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                </span>
                            </div>
                        </motion.div>

                        {/* z-5: Blue Rim Glow Layer (opacity 0 -> 1 on hover / focus / tap) */}
                        <motion.div
                            aria-hidden="true"
                            variants={glowVariants}
                            className="absolute inset-0 pointer-events-none"
                            style={{
                                zIndex: 5,
                                filter: 'drop-shadow(0 0 18px rgba(30, 94, 255, 0.5)) drop-shadow(0 10px 24px rgba(10, 45, 160, 0.42))',
                            }}
                        >
                            {/* Folder outer rim highlight */}
                            <div
                                className="absolute inset-0"
                                style={{
                                    clipPath: `url(#${backClipId})`,
                                    boxShadow: 'inset 0 1.5px 0 rgba(215, 235, 255, 0.72), inset 0 0 18px rgba(60, 130, 255, 0.35)',
                                }}
                            />
                            {/* Front pocket rim highlight */}
                            <div
                                className="absolute inset-x-0 bottom-0 h-[58%]"
                                style={{
                                    clipPath: `url(#${frontClipId})`,
                                    boxShadow:
                                        'inset 0 1.5px 0 rgba(215, 235, 255, 0.92), inset 0 0 18px 2px rgba(100, 170, 255, 0.68), inset 0 0 44px 6px rgba(30, 94, 255, 0.48)',
                                }}
                            />
                        </motion.div>
                    </motion.button>
                );
            })}
        </div>
    );
}
