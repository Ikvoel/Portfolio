'use client';
import { motion, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router';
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

/* ---- Look tokens ---- */
const SHOW_PHOTO = true;     // false = full glass tanpa foto
const PHOTO_OPACITY = 0.12;  // 0.10 - 0.15

// Latar biru di belakang tile: ini yang di-blur sama kaca, jadi wajib ada
const FIELD_BG = [
    'radial-gradient(55% 45% at 18% 8%, rgba(40,110,255,0.95) 0%, transparent 70%)',
    'radial-gradient(50% 45% at 92% 30%, rgba(20,80,255,0.9) 0%, transparent 70%)',
    'radial-gradient(60% 50% at 40% 95%, rgba(10,60,255,0.85) 0%, transparent 70%)',
    '#020a3d',
].join(', ');

// Kaca: tengah gelap, pinggir terang
const GLASS_BG =
    'radial-gradient(115% 115% at 50% 45%, rgba(2,10,70,0.88) 0%, rgba(4,32,150,0.62) 55%, rgba(24,90,255,0.75) 100%)';

const GLASS_SHADOW = [
    'inset 0 0 0 1px rgba(160,200,255,0.55)',
    'inset 0 0 16px 3px rgba(90,160,255,0.95)',
    'inset 0 0 56px 6px rgba(30,100,255,0.55)',
    'inset 4px 5px 14px -2px rgba(225,238,255,0.6)',
    '0 18px 36px -18px rgba(0,16,120,0.9)',
].join(', ');

export function BentoSelector({ onSelect, countFor, pools, nonce }: BentoSelectorProps) {
    const navigate = useNavigate();
    const reduce = useReducedMotion();

    return (
        <div
            className="group/grid relative max-w-6xl mx-auto overflow-hidden rounded-[2.5rem] p-4 md:p-5"
            style={{ background: FIELD_BG }}
        >
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4 md:gap-5">
                {FILTERS.map((f, i) => {
                    const pal = categoryPalette[f.id];
                    const count = countFor(f.id);
                    const Icon = pal.icon;
                    const pool = pools[f.id] || [];
                    const bgImg = SHOW_PHOTO && pool.length > 0 ? pool[(nonce + i) % pool.length] : undefined;

                    return (
                        <motion.button
                            key={f.id}
                            type="button"
                            aria-label={`${f.label}, ${count} karya`}
                            onClick={() => {
                                if (onSelect) onSelect(f.id);
                                navigate(`/works/${FILTER_SLUG[f.id]}`);
                            }}
                            whileHover={reduce ? undefined : { y: -2 }}
                            whileTap={reduce ? undefined : { scale: 0.975 }}
                            initial={reduce ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.35, delay: reduce ? 0 : i * 0.04 }}
                            className={`group relative overflow-hidden rounded-[32px] p-5 md:p-6 text-left flex flex-col justify-between min-h-[180px] md:min-h-[220px] cursor-pointer outline-none transition-[opacity,filter] duration-300 focus-visible:ring-2 focus-visible:ring-sky-200 group-hover/grid:[&:not(:hover)]:opacity-50 group-hover/grid:[&:not(:hover)]:blur-[1px] ${pal.spanClass}`}
                            style={{
                                background: GLASS_BG,
                                boxShadow: GLASS_SHADOW,
                                backdropFilter: 'blur(18px) saturate(1.5)',
                                WebkitBackdropFilter: 'blur(18px) saturate(1.5)',
                            }}
                        >
                            {/* Foto super tipis */}
                            {bgImg && (
                                <img
                                    src={bgImg}
                                    alt=""
                                    aria-hidden
                                    className="absolute inset-0 z-0 w-full h-full object-cover mix-blend-luminosity"
                                    style={{ opacity: PHOTO_OPACITY }}
                                />
                            )}

                            {/* Gloss kaca di pojok kiri atas */}
                            <div
                                aria-hidden
                                className="absolute inset-0 z-0 pointer-events-none"
                                style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.05) 22%, transparent 45%)' }}
                            />

                            {/* Rim glow saat hover */}
                            <div
                                aria-hidden
                                className="absolute inset-0 z-0 pointer-events-none rounded-[inherit] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300"
                                style={{ boxShadow: 'inset 0 0 30px 5px rgba(100,165,255,1), inset 0 0 90px rgba(40,100,255,0.45)' }}
                            />

                            {/* Jumlah karya, vertikal kiri atas */}
                            <span
                                className="metadata relative z-10 self-start text-[11px] md:text-xs text-blue-100/55"
                                style={{ writingMode: 'vertical-rl' }}
                            >
                                {count} karya
                            </span>

                            {/* Ikon + label kiri bawah */}
                            <div className="relative z-10 mt-auto flex items-center gap-2 text-blue-50">
                                <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 opacity-80" />
                                <h3 className="film-title text-sm md:text-base font-semibold leading-none">
                                    {f.label}
                                </h3>
                            </div>
                        </motion.button>
                    );
                })}
            </div>
        </div>
    );
}