/**
 * Lapisan data cuaca untuk halaman Cuaca & Prediksi AI.
 *
 * Integrasi saat ini: API publik Open-Meteo (gratis, tanpa API key) dipanggil
 * langsung dari browser — prakiraan cuaca, pencarian kota (geocoding), dan
 * koordinat dari GPS perangkat. Saat Backend Nusantara siap, cukup ganti isi
 * `ambilCuaca()` / `cariKota()` menjadi panggilan ke endpoint internal
 * (mis. `/api/cuaca`, `/api/kota`) — kontrak `HasilCuaca` sengaja netral.
 *
 * Bila API gagal / perangkat offline, `cuacaDemo()` dipakai sebagai fallback
 * prototipe (ditandai `sumber: "demo"` di UI).
 */

export interface LokasiCuaca {
  kode: string;
  nama: string;
  /** Keterangan wilayah, mis. "Jawa Barat, Indonesia" atau koordinat GPS */
  wilayah?: string;
  lat: number;
  lon: number;
}

/** Preset lokasi cepat — koordinat bisa dipindah ke BE saat integrasi. */
export const LOKASI_CUACA: LokasiCuaca[] = [
  { kode: "JAKARTA", nama: "Jakarta", wilayah: "DKI Jakarta", lat: -6.2088, lon: 106.8456 },
  { kode: "BANDUNG", nama: "Bandung", wilayah: "Jawa Barat", lat: -6.9175, lon: 107.6191 },
  { kode: "YOGYAKARTA", nama: "Yogyakarta", wilayah: "DI Yogyakarta", lat: -7.7956, lon: 110.3695 },
  { kode: "SURABAYA", nama: "Surabaya", wilayah: "Jawa Timur", lat: -7.2575, lon: 112.7521 },
];

export interface KondisiSaatIni {
  suhu: number;
  terasa: number;
  kelembapan: number;
  hujanMm: number;
  anginKmh: number;
  arahAngin: number;
  kodeCuaca: number;
}

export interface JamCuaca {
  /** ISO lokal dari Open-Meteo, mis. 2026-12-24T03:00 */
  waktu: string;
  /** label "03.00" */
  jam: string;
  suhu: number;
  peluangHujan: number;
  kodeCuaca: number;
}

export interface HariCuaca {
  /** yyyy-mm-dd */
  tanggal: string;
  /** Sen, Sel, ... */
  hari: string;
  /** curah hujan mm/hari */
  mm: number;
  kodeCuaca: number;
  suhuMin: number;
  suhuMax: number;
  peluangHujan: number;
  anginMax: number;
}

export interface HasilCuaca {
  versi: 2;
  lokasi: LokasiCuaca;
  saatIni: KondisiSaatIni;
  perJam: JamCuaca[];
  hari: HariCuaca[];
  sumber: "api" | "demo";
  /** ISO timestamp pengambilan */
  diambilPada: string;
  ringkasan: string;
  elevasi?: number;
}

export type StatusAnjuran = "disarankan" | "perhatian" | "tidak";

export interface Anjuran {
  judul: string;
  status: StatusAnjuran;
  teks: string;
  catatan: string;
}

const CACHE_KEY = "nusantara-weather-v1";
const CACHE_VERSI = 2;
const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const HARI_PENDEK = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function isoDariDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const t = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${t}`;
}

/** Label kondisi cuaca dari kode WMO Open-Meteo. */
export function labelKondisi(kode: number): string {
  if (kode === 0) return "Cerah";
  if (kode === 1) return "Cerah berawan";
  if (kode === 2) return "Berawan";
  if (kode === 3) return "Mendung";
  if (kode === 45 || kode === 48) return "Berkabut";
  if (kode === 51 || kode === 53 || kode === 55) return "Gerimis halus";
  if (kode === 56 || kode === 57) return "Gerimis beku";
  if (kode === 61) return "Hujan ringan";
  if (kode === 63) return "Hujan sedang";
  if (kode === 65) return "Hujan lebat";
  if (kode === 66 || kode === 67) return "Hujan beku";
  if (kode >= 71 && kode <= 77) return "Hujan salju";
  if (kode === 80) return "Hujan lokal ringan";
  if (kode === 81) return "Hujan lokal sedang";
  if (kode === 82) return "Hujan lokal lebat";
  if (kode === 85 || kode === 86) return "Hujan salju lokal";
  if (kode === 95) return "Hujan petir";
  if (kode === 96 || kode === 99) return "Hujan petir es";
  return "Berawan";
}

export type KategoriCuaca = "cerah" | "berawan" | "mendung" | "hujan" | "badai";

/** Kategori cuaca untuk memilih foto latar kartu kondisi terkini. */
export function kategoriCuaca(kode: number): KategoriCuaca {
  if (kode === 0) return "cerah";
  if (kode <= 2) return "berawan";
  if (kode === 3 || kode === 45 || kode === 48) return "mendung";
  if (kode >= 95) return "badai";
  if (
    (kode >= 51 && kode <= 67) ||
    (kode >= 80 && kode <= 82)
  ) {
    return "hujan";
  }
  return "berawan";
}

function buatRingkasan(saatIni: KondisiSaatIni, hari: HariCuaca[]): string {
  if (!hari.length) return "Data prakiraan belum tersedia";
  const puncak = hari.reduce((a, b) => (b.mm > a.mm ? b : a));
  const basah = hari.filter((h) => h.mm >= 1).length;
  if (puncak.mm < 1) {
    return `Saat ini ${labelKondisi(saatIni.kodeCuaca).toLowerCase()} ${Math.round(saatIni.suhu)}°C — kering sepanjang 7 hari, aman untuk panen`;
  }
  return `Saat ini ${labelKondisi(saatIni.kodeCuaca).toLowerCase()} ${Math.round(saatIni.suhu)}°C · hujan ${basah} dari 7 hari, puncak ${Math.round(puncak.mm)} mm pada ${puncak.hari}`;
}

/** Ambil prakiraan lengkap (kondisi terkini, 24 jam, 7 hari) dari Open-Meteo. */
export async function ambilCuaca(lokasi: LokasiCuaca): Promise<HasilCuaca> {
  const qs = new URLSearchParams({
    latitude: String(lokasi.lat),
    longitude: String(lokasi.lon),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m",
    hourly: "temperature_2m,precipitation_probability,weather_code,precipitation",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max",
    timezone: "auto",
    forecast_days: "7",
  });
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?${qs.toString()}`,
    { signal: AbortSignal.timeout(8000) },
  );
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const data = (await res.json()) as {
    elevation?: number;
    current?: {
      time?: string;
      temperature_2m?: number;
      relative_humidity_2m?: number;
      apparent_temperature?: number;
      precipitation?: number;
      weather_code?: number;
      wind_speed_10m?: number;
      wind_direction_10m?: number;
    };
    hourly?: {
      time?: string[];
      temperature_2m?: number[];
      precipitation_probability?: number[];
      weather_code?: number[];
    };
    daily?: {
      time?: string[];
      precipitation_sum?: number[];
      weather_code?: number[];
      temperature_2m_max?: number[];
      temperature_2m_min?: number[];
      precipitation_probability_max?: number[];
      wind_speed_10m_max?: number[];
    };
  };
  const d = data.daily;
  if (!d || !Array.isArray(d.time) || d.time.length === 0) {
    throw new Error("Respons Open-Meteo tidak lengkap");
  }
  const hari: HariCuaca[] = d.time.map((t, i) => {
    const dt = new Date(`${t}T00:00:00`);
    return {
      tanggal: t,
      hari: HARI_PENDEK[dt.getDay()],
      mm: Math.round(Number(d.precipitation_sum?.[i] ?? 0)),
      kodeCuaca: Number(d.weather_code?.[i] ?? 0),
      suhuMin: Math.round(Number(d.temperature_2m_min?.[i] ?? 0)),
      suhuMax: Math.round(Number(d.temperature_2m_max?.[i] ?? 0)),
      peluangHujan: Math.round(Number(d.precipitation_probability_max?.[i] ?? 0)),
      anginMax: Math.round(Number(d.wind_speed_10m_max?.[i] ?? 0)),
    };
  });

  const c = data.current;
  const saatIni: KondisiSaatIni = {
    suhu: Math.round(Number(c?.temperature_2m ?? 0)),
    terasa: Math.round(Number(c?.apparent_temperature ?? 0)),
    kelembapan: Math.round(Number(c?.relative_humidity_2m ?? 0)),
    hujanMm: Number(c?.precipitation ?? 0),
    anginKmh: Math.round(Number(c?.wind_speed_10m ?? 0)),
    arahAngin: Math.round(Number(c?.wind_direction_10m ?? 0)),
    kodeCuaca: Number(c?.weather_code ?? 0),
  };

  const jamSemua = data.hourly?.time ?? [];
  const waktuSekarang = c?.time ?? "";
  const jamMulai = waktuSekarang
    ? Math.max(
        0,
        jamSemua.findIndex((t) => t >= `${waktuSekarang.slice(0, 13)}:00`),
      )
    : 0;
  const perJam: JamCuaca[] = jamSemua.slice(jamMulai, jamMulai + 24).map((t, i) => {
    const idx = jamMulai + i;
    return {
      waktu: t,
      jam: `${t.slice(11, 13)}.00`,
      suhu: Math.round(Number(data.hourly?.temperature_2m?.[idx] ?? 0)),
      peluangHujan: Math.round(
        Number(data.hourly?.precipitation_probability?.[idx] ?? 0),
      ),
      kodeCuaca: Number(data.hourly?.weather_code?.[idx] ?? 0),
    };
  });

  return {
    versi: CACHE_VERSI,
    lokasi,
    saatIni,
    perJam,
    hari,
    sumber: "api",
    diambilPada: new Date().toISOString(),
    ringkasan: buatRingkasan(saatIni, hari),
    elevasi: data.elevation,
  };
}

/** Data prototipe saat API tidak tersedia (offline / error). Deterministik. */
export function cuacaDemo(lokasi: LokasiCuaca): HasilCuaca {
  const mulai = new Date();
  const mm = [12, 4, 0, 18, 26, 9, 3];
  const kodeHari = [61, 3, 1, 63, 65, 61, 2];
  const peluang = [86, 64, 32, 78, 92, 74, 40];
  const angin = [14, 12, 9, 15, 18, 16, 11];
  const hari: HariCuaca[] = mm.map((nilai, i) => {
    const d = new Date(mulai.getFullYear(), mulai.getMonth(), mulai.getDate() + i);
    return {
      tanggal: isoDariDate(d),
      hari: HARI_PENDEK[d.getDay()],
      mm: nilai,
      kodeCuaca: kodeHari[i],
      suhuMin: 23 + (i % 2),
      suhuMax: 30 + (i % 3),
      peluangHujan: peluang[i],
      anginMax: angin[i],
    };
  });
  const perJam: JamCuaca[] = Array.from({ length: 24 }, (_, i) => {
    const jam = (mulai.getHours() + i) % 24;
    const malam = jam < 6 || jam >= 18;
    return {
      waktu: `${isoDariDate(new Date(mulai.getTime() + i * 3600_000))}T${String(jam).padStart(2, "0")}:00`,
      jam: `${String(jam).padStart(2, "0")}.00`,
      suhu: malam ? 24 : 27 + ((i % 3) === 0 ? 2 : 0),
      peluangHujan: i % 4 === 0 ? 65 : 28 + (i % 3) * 8,
      kodeCuaca: i % 4 === 0 ? 61 : 2,
    };
  });
  const saatIni: KondisiSaatIni = {
    suhu: 25,
    terasa: 31,
    kelembapan: 92,
    hujanMm: 0.3,
    anginKmh: 6,
    arahAngin: 131,
    kodeCuaca: 51,
  };
  return {
    versi: CACHE_VERSI,
    lokasi,
    saatIni,
    perJam,
    hari,
    sumber: "demo",
    diambilPada: new Date().toISOString(),
    ringkasan: buatRingkasan(saatIni, hari),
    elevasi: 45,
  };
}

/** Cari kota/kabupaten di seluruh dunia via Open-Meteo Geocoding (bahasa Indonesia). */
export async function cariKota(query: string): Promise<LokasiCuaca[]> {
  const q = query.trim();
  if (!q) return [];
  const qs = new URLSearchParams({
    name: q,
    count: "6",
    language: "id",
    format: "json",
  });
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${qs.toString()}`,
    { signal: AbortSignal.timeout(8000) },
  );
  if (!res.ok) throw new Error(`Geocoding HTTP ${res.status}`);
  const data = (await res.json()) as {
    results?: {
      id: number;
      name: string;
      admin1?: string;
      country?: string;
      latitude: number;
      longitude: number;
    }[];
  };
  return (data.results ?? []).map((r) => ({
    kode: `geo-${r.id}`,
    nama: r.name,
    wilayah: [r.admin1, r.country].filter(Boolean).join(", "),
    lat: r.latitude,
    lon: r.longitude,
  }));
}

/** Ambil koordinat perangkat lewat Geolocation API browser. */
export function lokasiDariGps(): Promise<LokasiCuaca> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("GPS tidak didukung perangkat ini"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        resolve({
          kode: "gps",
          nama: "Lokasi saya (GPS)",
          wilayah: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
          lat,
          lon,
        });
      },
      (err) => {
        reject(
          new Error(
            err.code === err.PERMISSION_DENIED
              ? "Izin lokasi ditolak — aktifkan akses lokasi di browser"
              : "Lokasi GPS tidak tersedia",
          ),
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 5 * 60 * 1000 },
    );
  });
}

/** Ambang aturan panduan otomatis (disederhanakan dari praktik umum pertanian). */
export const AMBANG_ANJURAN = {
  hujanSekarangMm: 0.5,
  hujan48JamMm: 15,
  anginKencangKmh: 20,
  peluangAmanPersen: 40,
} as const;

/**
 * Anjuran agronomi sederhana yang diturunkan dari data cuaca.
 *
 * Dua panduan generik untuk semua komoditas (sayur, buah, biji-bijian):
 * Penyemprotan dan Panen & Pengangkutan. Istilah "penjemuran" hanya muncul
 * sebagai catatan untuk biji-bijian (padi/jagung).
 *
 * Catatan: ini BUKAN data dari Open-Meteo dan bukan rekomendasi agronom resmi
 * — hanya heuristik ambang cuaca. Kontrak `Anjuran[]` dibuat netral supaya
 * saat BE siap, perhitungan bisa dipindah ke layanan agronomi BE tanpa
 * mengubah halaman Cuaca.
 */
export function anjuranAgronomi(hasil: HasilCuaca): Anjuran[] {
  const { saatIni, perJam, hari } = hasil;
  const A = AMBANG_ANJURAN;
  const hujanSekarang =
    saatIni.hujanMm >= A.hujanSekarangMm || saatIni.kodeCuaca >= 51;
  const hujanBesar48 =
    (hari[0]?.mm ?? 0) + (hari[1]?.mm ?? 0) >= A.hujan48JamMm;
  const anginKencang = saatIni.anginKmh >= A.anginKencangKmh;

  // Jendela aman penyemprotan: 3 jam beruntun peluang hujan di bawah ambang
  let jendela: string | null = null;
  for (let i = 0; i + 2 < perJam.length; i += 1) {
    if (
      perJam[i].peluangHujan < A.peluangAmanPersen &&
      perJam[i + 1].peluangHujan < A.peluangAmanPersen &&
      perJam[i + 2].peluangHujan < A.peluangAmanPersen
    ) {
      jendela = `${perJam[i].jam}–${perJam[i + 2].jam}`;
      break;
    }
  }

  return [
    {
      judul: "Penyemprotan",
      status: hujanSekarang || anginKencang ? "perhatian" : "disarankan",
      teks:
        hujanSekarang || anginKencang
          ? "Hindari penyemprotan saat ini — hujan atau angin kencang membuat pestisida larut/terbawa."
          : "Kondisi cuaca mendukung penyemprotan pupuk daun dan pestisida.",
      catatan: jendela
        ? `Jendela aman: pukul ${jendela}`
        : "Belum ada jendela kering 3 jam beruntun",
    },
    {
      judul: "Panen & Pengangkutan",
      status: hujanBesar48 ? "perhatian" : "disarankan",
      teks: hujanBesar48
        ? "Hindari panen saat hujan lebat — sayur & buah mudah memar, lembap, dan cepat busuk; tunda pengangkutan."
        : "Cuaca relatif stabil — aman untuk panen dan pengangkutan hasil.",
      catatan: hujanBesar48
        ? "Untuk biji-bijian (padi/jagung): tunda penjemuran"
        : "Untuk biji-bijian (padi/jagung): jemur setelah cuaca cerah",
    },
  ];
}

export function bacaCacheCuaca(): HasilCuaca | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HasilCuaca;
    if (
      !parsed ||
      parsed.versi !== CACHE_VERSI ||
      !parsed.lokasi ||
      !parsed.saatIni ||
      !Array.isArray(parsed.hari) ||
      parsed.hari.length === 0 ||
      !Array.isArray(parsed.perJam) ||
      typeof parsed.diambilPada !== "string"
    ) {
      return null;
    }
    const umur = Date.now() - new Date(parsed.diambilPada).getTime();
    if (!Number.isFinite(umur) || umur < 0 || umur > CACHE_MAX_AGE_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function simpanCacheCuaca(hasil: HasilCuaca): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(hasil));
  } catch {
    /* penyimpanan penuh / diblokir — abaikan */
  }
}
