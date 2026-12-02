export const DEFAULT_DURATION = 90.42;
export const STAGE_WIDTH = 1080;
export const STAGE_HEIGHT = 1920;

export type LogoStyleMode = 'dark' | 'light' | 'transparent';

export type PhotoSlotKey = 'char3d' | 'gedung';

export interface MediaAssetRef {
  url: string;
  name: string;
}

export const DEFAULT_VO_ASSET: MediaAssetRef = {
  url: '/assets/aistudio/Generated_Audio_December_02__2026_-_2_56PM_2b57586c.wav',
  name: 'VO_Pindah_Faskes1_Mobile_JKN_RSB_Palu.wav',
};

export const DEFAULT_LOGO_ASSET: MediaAssetRef = {
  url: '/assets/aistudio/logo_rsb_193e0516.png',
  name: 'logo_rsb.png',
};

export const DEFAULT_PHOTO_ASSETS: Record<PhotoSlotKey, MediaAssetRef> = {
  char3d: {
    url: '/assets/aistudio/Gemini_Generated_Image_pm1b6epm1b6epm1b_9289d95a.jpg',
    name: 'dokter-seragam-putih-3d.jpg',
  },
  gedung: {
    url: '/assets/aistudio/foto-tampak-depan.jpg_fee0eabb.jpeg',
    name: 'foto-tampak-depan.jpeg',
  },
};

export interface SceneDef {
  id: string;
  label: string;
  cue: string;
  defStart: number;
  sub: string;
}

export interface SubtitleCue {
  t: number;
  text: string;
}

export interface PhotoSlotMeta {
  key: PhotoSlotKey;
  title: string;
  sceneBadge: string;
  placeholderLabel: string;
  featured?: boolean;
}

export const PHOTO_SLOTS: PhotoSlotMeta[] = [
  {
    key: 'char3d',
    title: 'Karakter 3D Dokter Seragam Putih (SC 01)',
    sceneBadge: 'SC 01',
    placeholderLabel: 'Karakter 3D Dokter (SC 01)',
    featured: true,
  },
  {
    key: 'gedung',
    title: 'Gedung Tampak Depan RSB Palu (SC 08)',
    sceneBadge: 'SC 08',
    placeholderLabel: 'Gedung Tampak Depan (SC 08)',
    featured: true,
  },
];

export const SCENES: SceneDef[] = [
  {
    id: 'sc-1',
    label: 'Hook & Faskes 1',
    cue: 'Warga Palu, tahu nggak? Supaya bisa berobat pakai BPJS di RSB Palu...',
    defStart: 0.0,
    sub: 'Supaya bisa berobat pakai <span class="hl-s">BPJS</span> di RSB Palu, <span class="hl-g">Faskes 1</span> Anda harus terdaftar di klinik kami dulu.',
  },
  {
    id: 'sc-2',
    label: 'Download Mobile JKN',
    cue: 'Nggak perlu antre ke kantor BPJS. Cukup download aplikasi Mobile JKN...',
    defStart: 12.4,
    sub: 'Cukup download aplikasi resmi <span class="hl-g">Mobile JKN</span> di <span class="hl-g">Play Store</span> atau <span class="hl-s">App Store</span>.',
  },
  {
    id: 'sc-3',
    label: 'Syarat Pindah Faskes',
    cue: 'Sebelum mulai, pastikan iuran BPJS aktif tanpa tunggakan...',
    defStart: 26.3,
    sub: 'Pastikan <span class="hl-g">iuran BPJS aktif</span> tanpa tunggakan &amp; terdaftar <span class="hl-s">minimal 3 bulan</span> di Faskes 1 lama.',
  },
  {
    id: 'sc-4',
    label: 'Menu & Satu Keluarga',
    cue: 'Setelah masuk ke aplikasi Mobile JKN, pilih Perubahan Data Peserta...',
    defStart: 34.05,
    sub: 'Pilih <span class="hl-g">Perubahan Data Peserta</span> ➔ <span class="hl-s">Faskes Tingkat I</span>, centang <span class="hl-o">Perubahan Satu Keluarga</span>.',
  },
  {
    id: 'sc-5',
    label: 'Pilih Wilayah & BAZNAS',
    cue: 'Pilih Provinsi Sulawesi Tengah dan Kota Palu. Ketik kata BAZNAS...',
    defStart: 47.25,
    sub: 'Pilih <span class="hl-s">Sulawesi Tengah · Kota Palu</span>, ketik <span class="hl-g">BAZNAS</span>, lalu pilih <span class="hl-g">Rumah Sehat BAZNAS Palu</span>.',
  },
  {
    id: 'sc-6',
    label: 'Simpan, OTP & PIN',
    cue: 'Tekan Simpan dan Setuju, lalu masukkan kode verifikasi & PIN 6 digit...',
    defStart: 57.35,
    sub: 'Tekan <span class="hl-s">Simpan</span> &amp; <span class="hl-g">Setuju</span>, masukkan <span class="hl-g">kode OTP</span> WhatsApp/SMS &amp; <span class="hl-s">PIN 6 digit</span>.',
  },
  {
    id: 'sc-7',
    label: 'Aktif Tgl 1 & WA PANDAWA',
    cue: 'Perpindahan Faskes 1 otomatis aktif tanggal 1 bulan depan. Atau hubungi WA...',
    defStart: 65.75,
    sub: 'Otomatis aktif <span class="hl-g">tanggal 1 bulan depan</span>. Tanpa aplikasi? Hubungi <span class="hl-o">WA BPJS 0811-8165-165</span>.',
  },
  {
    id: 'sc-8',
    label: 'Lokasi, Jam & Bagikan',
    cue: 'Setelah aktif, silakan berobat di RSB Sitti Masyithah Palu...',
    defStart: 78.65,
    sub: '<span class="hl-g">Jl. WR. Supratman No. 13, Lere, Palu</span> · Senin–Sabtu <span class="hl-o">08.00–20.00</span>. Bagikan ke keluarga!',
  },
];

export const SUBTITLE_CUES: SubtitleCue[] = [
  { t: 0.0, text: 'Warga Palu, <span class="hl-g">tahu nggak?</span>' },
  {
    t: 1.55,
    text: 'Supaya bisa berobat pakai <span class="hl-s">BPJS</span><br/>di Rumah Sehat BAZNAS Palu,',
  },
  {
    t: 5.2,
    text: '<span class="hl-g">Fasilitas Kesehatan Tingkat Pertama</span><br/>atau <span class="hl-g">Faskes Satu</span> Anda',
  },
  { t: 8.5, text: 'harus terdaftar di <span class="hl-g">klinik kami</span> dulu.' },
  { t: 10.5, text: '<span class="hl-o">Begini cara pindahnya</span> lewat HP!' },

  { t: 12.4, text: 'Nggak perlu antre ke <span class="hl-s">kantor BPJS</span>.' },
  {
    t: 14.85,
    text: 'Cukup download aplikasi resmi BPJS<br/>bernama <span class="hl-g">Mobile JKN</span>',
  },
  {
    t: 18.25,
    text: 'di <span class="hl-g">Play Store</span> untuk Android<br/>atau <span class="hl-s">App Store</span> untuk iPhone.',
  },
  {
    t: 22.05,
    text: 'Bapak dan Ibu juga bisa <span class="hl-o">minta tolong anak</span><br/>di rumah untuk membantu mengunduhnya.',
  },

  {
    t: 26.3,
    text: 'Sebelum mulai, pastikan <span class="hl-g">iuran BPJS aktif</span><br/>tanpa tunggakan,',
  },
  {
    t: 30.15,
    text: 'dan sudah terdaftar <span class="hl-s">minimal tiga bulan</span><br/>di Faskes Satu yang lama ya.',
  },

  {
    t: 34.05,
    text: 'Setelah masuk ke aplikasi <span class="hl-s">Mobile JKN</span>,<br/>pilih menu <span class="hl-g">Perubahan Data Peserta</span>.',
  },
  {
    t: 38.35,
    text: 'Pilih nama peserta, lalu ketuk bagian<br/><span class="hl-s">Fasilitas Kesehatan Tingkat Satu</span>.',
  },
  {
    t: 42.75,
    text: 'Kalau mau pindah <span class="hl-o">satu keluarga</span> sekaligus,<br/>cukup centang <span class="hl-g">Perubahan Satu Keluarga</span>.',
  },

  {
    t: 47.25,
    text: 'Pilih Provinsi <span class="hl-s">Sulawesi Tengah</span><br/>dan <span class="hl-s">Kota Palu</span>.',
  },
  {
    t: 50.15,
    text: 'Di kolom pencarian, ketik kata <span class="hl-g">BAZNAS</span>,',
  },
  {
    t: 52.95,
    text: 'lalu pilih <span class="hl-g">Rumah Sehat BAZNAS Palu</span>.',
  },
  {
    t: 55.05,
    text: '<span class="hl-o">Jangan sampai salah pilih</span> nama klinik ya.',
  },

  { t: 57.35, text: 'Tekan <span class="hl-s">Simpan</span> dan <span class="hl-g">Setuju</span>,' },
  {
    t: 59.55,
    text: 'lalu masukkan <span class="hl-g">kode verifikasi</span> WhatsApp/SMS<br/>serta <span class="hl-s">PIN enam digit</span> Mobile JKN.',
  },

  {
    t: 65.75,
    text: 'Perpindahan Faskes Satu ini otomatis aktif<br/>mulai <span class="hl-g">tanggal satu bulan depan</span>.',
  },
  {
    t: 69.95,
    text: 'Kalau Bapak dan Ibu tidak memakai aplikasinya,',
  },
  {
    t: 72.25,
    text: 'cukup hubungi <span class="hl-g">WhatsApp resmi BPJS</span><br/>di nomor <span class="hl-o">0811-8165-165</span>.',
  },

  {
    t: 78.65,
    text: 'Setelah aktif, silakan berobat di<br/><span class="hl-g">Rumah Sehat BAZNAS Sitti Masyithah Palu</span>,',
  },
  {
    t: 82.6,
    text: '<span class="hl-g">Jalan WR. Supratman Nomor 13, Lere</span>,<br/>Senin–Sabtu <span class="hl-o">jam 8 pagi – 8 malam</span>.',
  },
  { t: 88.35, text: '<span class="hl-o">Bagikan video ini</span> ke keluarga ya!' },
];

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
}

export function prog(t: number, start: number, dur: number): number {
  return clamp01((t - start) / Math.max(0.001, dur));
}

export function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - clamp01(x), 3);
}

export function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const p = clamp01(x);
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
}

export function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function computeStageScale(viewportWidth: number, viewportHeight: number): {
  scale: number;
  width: number;
  height: number;
} {
  const vw = Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : 600;
  const vh = Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : 700;
  let scale = Math.min((vw - 24) / STAGE_WIDTH, (vh - 24) / STAGE_HEIGHT);
  if (!Number.isFinite(scale) || scale <= 0.05) {
    scale = 0.35;
  }
  return {
    scale,
    width: Math.round(STAGE_WIDTH * scale),
    height: Math.round(STAGE_HEIGHT * scale),
  };
}

export function getActiveSceneIndex(t: number, sceneStarts: number[]): number {
  for (let i = sceneStarts.length - 1; i >= 0; i--) {
    if (t >= sceneStarts[i]) return i;
  }
  return 0;
}

export function getActiveCueIndex(t: number, totalDuration: number): number {
  const ratio = totalDuration / DEFAULT_DURATION;
  for (let i = SUBTITLE_CUES.length - 1; i >= 0; i--) {
    if (t >= SUBTITLE_CUES[i].t * ratio) return i;
  }
  return 0;
}

export function sanitizeSceneStarts(starts: number[], totalDuration: number): number[] {
  const next = [...starts];
  next[0] = 0;
  for (let i = 1; i < next.length; i++) {
    const minVal = next[i - 1] + 0.5;
    const maxVal = totalDuration - (next.length - i) * 0.5;
    next[i] = Number(Math.max(minVal, Math.min(maxVal, next[i])).toFixed(2));
  }
  return next;
}

export function scaleSceneStarts(totalDuration: number): number[] {
  const ratio = totalDuration / DEFAULT_DURATION;
  const scaled = SCENES.map((s, idx) =>
    idx === 0 ? 0 : Number((s.defStart * ratio).toFixed(2))
  );
  return sanitizeSceneStarts(scaled, totalDuration);
}

export function clampLogoPosition(xVal: number, yVal: number): { x: number; y: number } {
  const x = Math.round(Math.max(-350, Math.min(350, Number(xVal) || 0)));
  const y = Math.round(Math.max(20, Math.min(600, Number.isFinite(Number(yVal)) ? Number(yVal) : 130)));
  return { x, y };
}

export function clampLogoSize(sizeVal: number): { size: number; scenePaddingTop: number } {
  const size = Math.round(Math.max(120, Math.min(320, Number(sizeVal) || 200)));
  const extraTop = Math.max(0, size - 200);
  return {
    size,
    scenePaddingTop: 355 + extraTop,
  };
}

export function getTypewriterSlice(word: string, progress: number): string {
  const p = clamp01(progress);
  const len = Math.round(word.length * p);
  return word.slice(0, len);
}
