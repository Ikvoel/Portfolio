/**
 * ============================================================
 *  DAFTAR KARYA UNGGULAN (section "Best Works" di home page)
 * ============================================================
 *  Cara tambah / ganti karya: cukup edit daftar di bawah.
 *  Isi `type` dan `title`. Video, thumbnail, tahun, dan link halaman
 *  proyek otomatis diambil dari file data yang sudah ada.
 *
 *  type yang tersedia:
 *    'shortFilm'       -> shortFilms.ts
 *    'musicVideo'      -> musicVideos.ts
 *    'commercial'      -> commercials.ts
 *    'commercialReels' -> commercialReels.ts
 *    'personalProject' -> personalProjects.ts
 *    'ongoing'         -> featuredFilms di data.ts (proyek yang sedang dikembangkan)
 *
 *  `title` harus sama dengan judul di file data (huruf besar/kecil dan
 *  tanda baca boleh beda). Kalau judul tidak ketemu, di mode dev
 *  (npm run dev) muncul peringatan di Console yang menyebut judul mana.
 *
 *  Urutan di sini = urutan tampil dari kiri ke kanan.
 *  Disarankan 4-6 karya supaya lembarnya tetap lebar di desktop.
 */
export type WorkType =
    | 'shortFilm'
    | 'musicVideo'
    | 'commercial'
    | 'commercialReels'
    | 'personalProject'
    | 'ongoing';

export interface FeaturedEntry {
    type: WorkType;
    title: string;
}

export const FEATURED_WORKS: FeaturedEntry[] = [
    { type: 'shortFilm', title: 'My Hand, Her Signature' },
    { type: 'shortFilm', title: 'Matcha' },
    { type: 'shortFilm', title: 'Bounce Of Memories' },
    { type: 'shortFilm', title: 'BAM!' },
    { type: 'shortFilm', title: 'Laberinto De Illusione' },
    // Contoh menambah music video (ganti dengan judul asli di musicVideos.ts):
    // { type: 'musicVideo', title: 'Judul Music Video' },
];