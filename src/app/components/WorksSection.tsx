import { useMemo, useEffect, useState, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useNavigate } from 'react-router';
import { BentoSelector } from './works/BentoSelector';
import { shortFilms } from './works/shortFilms';
import { commercials } from './works/commercials';
import { commercialReels } from './works/commercialReels';
import { personalProjects } from './works/personalProjects';
import { photos } from './works/photos';
import { audioTracks } from './works/audioTracks';
import type { Project, Photo, FilterId } from './works/types';
import { FILTERS, FILTER_SLUG } from './works/types';
import { getList, uniqImgs } from './works/data';

const allFilms: Project[] = [...shortFilms, ...commercials, ...commercialReels, ...personalProjects];
const photosWithImage: Photo[] = photos.filter((p) => p.image && p.image.trim() !== '');

export function WorksSection() {
	const navigate = useNavigate();
	const [nonce, setNonce] = useState(0);
	const sectionRef = useRef<HTMLElement>(null);
	const reduce = useReducedMotion();

	const { scrollYProgress } = useScroll({
		target: sectionRef,
		offset: ['start end', 'end start'],
	});

	// Parallax ringan pada header & grid (tanpa latar tambahan, nonaktif saat reduced-motion)
	const headerY = useTransform(scrollYProgress, [0, 1], [18, -18]);
	const gridY = useTransform(scrollYProgress, [0, 1], [10, -10]);

	useEffect(() => {
		setNonce((Math.random() * 1e9) | 0);
	}, []);

	const countFor = (id: FilterId) => {
		const l = getList(id);
		return l.films.length + l.credits.length + l.photos.length + l.audio.length;
	};

	const pools = useMemo<Partial<Record<FilterId, string[]>>>(
		() => ({
			all: Array.from(
				new Set([
					...uniqImgs(allFilms),
					...uniqImgs(photosWithImage),
					...audioTracks.map((a) => a.artwork).filter(Boolean),
				])
			),
			featured: uniqImgs(allFilms.filter((p) => p.isFeatured)),
			'Short Film': uniqImgs(shortFilms),
			'music-video': [],
			commercial: uniqImgs(commercials),
			'commercial-reels': uniqImgs(commercialReels),
			photography: uniqImgs(photosWithImage),
			audio: Array.from(new Set(audioTracks.map((a) => a.artwork).filter(Boolean))),
			'Personal Projects': uniqImgs(personalProjects),
		}),
		[]
	);

	return (
		<section ref={sectionRef} id="filmography-section" className="py-24 px-4 relative">
			<div className="max-w-7xl mx-auto relative z-10">
				<motion.div
					className="text-center mb-10"
					style={{
						y: reduce ? 0 : headerY,
						willChange: reduce ? 'auto' : 'transform',
					}}
				>
					<span
						className="text-[9.5px] tracking-[0.28em] uppercase text-white/45 block mb-2"
						style={{ fontFamily: 'var(--font-typewriter)' }}
					>
						ARCHIVE INDEX // DOSSIER 191
					</span>
					<h2 className="section-title mb-4 text-white">Selected Works</h2>
					<p className="body-text text-white/50 max-w-2xl mx-auto text-sm">
						Tap a world to explore — {countFor('all')} works across {FILTERS.length - 1} categories
					</p>
				</motion.div>

				<motion.div
					className="hidden md:block"
					style={{
						y: reduce ? 0 : gridY,
						willChange: reduce ? 'auto' : 'transform',
					}}
				>
					<BentoSelector
						onSelect={(id: FilterId) => {
							if (typeof window !== 'undefined') {
								sessionStorage.setItem('portfolio_home_scrollY', String(window.scrollY));
								sessionStorage.setItem('portfolio_return_to_bento', 'true');
							}
							navigate(`/works/${FILTER_SLUG[id]}`);
						}}
						countFor={countFor}
						pools={pools}
						nonce={nonce}
					/>
				</motion.div>

				{/* Mobile: tanpa transform scrollY agar bebas jank */}
				<div className="md:hidden">
					<BentoSelector
						onSelect={(id: FilterId) => {
							if (typeof window !== 'undefined') {
								sessionStorage.setItem('portfolio_home_scrollY', String(window.scrollY));
								sessionStorage.setItem('portfolio_return_to_bento', 'true');
							}
							navigate(`/works/${FILTER_SLUG[id]}`);
						}}
						countFor={countFor}
						pools={pools}
						nonce={nonce}
					/>
				</div>
			</div>
		</section>
	);
}
