export interface Credit { role: string; name: string; }
export interface ClientLogo { name: string; logo: string; hasGlassBadge?: boolean; }

export interface Project {
    id: number;
    title: string;
    category: string;
    year: string;
    description: string;
    image: string;
    videoUrl?: string;
    previewVideoUrl?: string;
    credits: Credit[];
    cinematicStills?: string[];
    clientLogos?: ClientLogo[];
    titleImage?: string;
    isFeatured?: boolean;
    status?: string;
    statusColor?: string;
}

export interface MVWork {
    id: number;
    client: string;
    role: string;
    year: string;
    category: 'Commercial' | 'Music Video';
    indicator?: boolean;
}

export interface Photo {
    id: number;
    title: string;
    category: string;
    year: string;
    image: string;
    description: string;
}

export interface AudioTrack {
    id: number;
    title: string;
    film: string;
    year: string;
    role: string;
    audio: string;
    artwork: string;
    accent: string;
}

export type SortMode = 'newest' | 'oldest';

export type FilterId =
    | 'all'
    | 'featured'
    | 'Short Film'
    | 'music-video'
    | 'commercial'
    | 'commercial-reels'
    | 'photography'
    | 'audio'
    | 'Personal Projects';

export const FILTERS: { id: FilterId; label: string }[] = [
    { id: 'all', label: 'All Works' },
    { id: 'featured', label: 'Best Works' },
    { id: 'Short Film', label: 'Short Film' },
    { id: 'music-video', label: 'Music Video' },
    { id: 'commercial', label: 'Commercial' },
    { id: 'commercial-reels', label: 'Commercial Reels' },
    { id: 'photography', label: 'Photography' },
    { id: 'audio', label: 'Audio Works' },
    { id: 'Personal Projects', label: 'Personal Projects' },
];

/* ===== slug buat URL route /works/[cat] ===== */
export const FILTER_SLUG: Record<FilterId, string> = {
    all: 'all',
    featured: 'featured',
    'Short Film': 'short-film',
    'music-video': 'music-video',
    commercial: 'commercial',
    'commercial-reels': 'commercial-reels',
    photography: 'photography',
    audio: 'audio',
    'Personal Projects': 'personal-projects',
};

export const SLUG_FILTER: Record<string, FilterId> = {
    'all': 'all',
    'featured': 'featured',
    'short-film': 'Short Film',
    'music-video': 'music-video',
    'commercial': 'commercial',
    'commercial-reels': 'commercial-reels',
    'photography': 'photography',
    'audio': 'audio',
    'personal-projects': 'Personal Projects',
};

/* ===== helper buat slugify category di URL ===== */
export const slugifyCategory = (cat: string): string =>
    cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const unslugifyCategory = (slug: string): string => {
    // Mapping eksplisit buat case yang nggak standar
    const map: Record<string, string> = {
        'short-film': 'Short Film',
        'short-mv-film': 'Short MV Film',
        'commercial': 'Commercial',
        'commercial-reels': 'Commercial Reels',
        'music-video': 'Music Video',
        'personal-project': 'Personal Project',
        'personal-projects': 'Personal Projects',
    };
    if (map[slug]) return map[slug];
    return slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
};

/* ===== helper buat slugify project title di URL ===== */
export const slugifyProject = (title: string): string =>
    title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

export const normalizeSlug = (s: string): string =>
    s.toLowerCase().replace(/[^a-z0-9]/g, '');