import exifr from "exifr";

/**
 * Verifikasi asal foto QC (PRD 7.11 / T-10).
 * Membaca metadata di klien: EXIF dan penanda C2PA.
 * Status "ai" diisi oleh server lewat /api/qc/verify (kunci API tidak di browser).
 */

export type ProvenanceStatus =
  | "checking"
  | "camera"
  | "screenshot"
  | "download"
  | "no-trace"
  | "ai"
  | "unverified";

export type Provenance = {
  status: ProvenanceStatus;
  /** Teks pendamping badge, berisi rincian yang bisa ditelusuri. */
  detail: string;
  device?: string;
  takenAt?: string;
};

/** Status yang membuat tombol Simpan QC nonaktif. */
export const BLOCKED_STATUSES: ProvenanceStatus[] = ["screenshot", "download", "no-trace", "ai"];

export const statusLabels: Record<ProvenanceStatus, string> = {
  checking: "Memeriksa…",
  camera: "Kamera asli",
  screenshot: "Tangkapan layar",
  download: "Pola unduhan",
  "no-trace": "Tanpa jejak",
  ai: "Terindikasi AI",
  unverified: "Belum diverifikasi",
};

export const statusStyles: Record<ProvenanceStatus, string> = {
  checking: "bg-[#EEEEEE] text-[#3A3A3A]",
  camera: "bg-[#EAF7C8] text-[#203320]",
  screenshot: "bg-[#FEF3C7] text-[#92400E]",
  download: "bg-[#FDE4E4] text-[#9B1C1C]",
  "no-trace": "bg-[#FDE4E4] text-[#9B1C1C]",
  ai: "bg-[#FDE4E4] text-[#9B1C1C]",
  unverified: "bg-[#EEEEEE] text-[#3A3A3A]",
};

/** Kata kunci pada tag Software yang menandai tangkapan layar. */
const SCREENSHOT_KEYWORDS = [
  "screenshot",
  "screen capture",
  "screen shot",
  "snipping",
  "lightshot",
  "grab",
  "captura",
];

/** Pasangan resolusi layar yang umum dipakai tangkapan layar ponsel dan desktop. */
const SCREEN_DIMENSIONS = new Set([
  "750x1334",
  "1080x1920",
  "1080x2340",
  "1080x2400",
  "1125x2436",
  "1170x2532",
  "1179x2556",
  "1206x2622",
  "1242x2208",
  "1284x2778",
  "1290x2796",
  "1440x3200",
  "1668x2388",
  "1920x1080",
  "2048x2732",
  "2560x1440",
  "2560x1600",
  "2732x2048",
  "2880x1800",
  "3456x2234",
  "3840x2160",
  "1280x800",
  "1366x768",
  "1440x900",
  "1512x982",
  "1728x1117",
]);

/** Kata kunci nama berkas yang lazim pada file hasil unduhan atau pesan. */
const DOWNLOAD_NAME_HINTS = [
  "screenshot",
  "screen shot",
  "download",
  "unduh",
  "stock",
  "istock",
  "shutterstock",
  "gettyimages",
  "freepik",
  "pngtree",
  "whatsapp",
  "instagram",
  "facebook",
  "pinimg",
  "canva",
];

/** Tag perangkat lunak pengolah gambar — tanda foto pernah diedit. */
const EDITOR_HINTS = [
  "adobe",
  "photoshop",
  "lightroom",
  "gimp",
  "canva",
  "figma",
  "picsart",
  "snapseed",
  "affinity",
  "capture one",
  "luminar",
];

/** Dimensi umum pada materi unduhan dan ilustrasi stok. */
const STOCK_DIMENSIONS = new Set([
  "600x400",
  "800x450",
  "800x600",
  "1024x1024",
  "1080x1080",
  "1200x630",
  "1200x800",
  "1280x720",
  "1600x900",
]);

/** Pola nama berkas keluaran kamera: IMG_20261221_104200, DSC_0123, PXL_2026… */
const CAMERA_NAME_PATTERN = /^(dsc|dscn|img|pxl|pict|mvimg|vid)[-_]?\d{4,}/i;

function formatDate(value: unknown): string | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Cek keberadaan penanda C2PA/JUMBF pada awal berkas. */
async function hasContentCredentials(file: File): Promise<boolean> {
  try {
    const head = await file.slice(0, 256 * 1024).arrayBuffer();
    const text = new TextDecoder("windows-1252").decode(new Uint8Array(head));
    return /c2pa|jumbf/i.test(text);
  } catch {
    return false;
  }
}

type ExifLike = {
  DateTimeOriginal?: Date | string;
  CreateDate?: Date | string;
  ModifyDate?: Date | string;
  DateTime?: Date | string;
  Make?: string;
  Model?: string;
  Software?: string;
  Creator?: string;
  width?: number;
  height?: number;
  ImageWidth?: number;
  ImageHeight?: number;
};

async function readExif(file: File): Promise<ExifLike | null> {
  try {
    const parsed = (await exifr.parse(file)) as ExifLike | null;
    return parsed ?? null;
  } catch {
    return null;
  }
}

/** Dimensi gambar dari berkas, dibaca lewat API gambar browser. */
async function readDimensions(
  file: File,
): Promise<{ width?: number; height?: number }> {
  try {
    const bitmap = await createImageBitmap(file);
    const dims = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return dims;
  } catch {
    return {};
  }
}

/**
 * Baca metadata foto dan tentukan asalnya.
 * Urutan: penanda software tangkapan layar → kamera asli → dimensi layar → tanpa jejak.
 */
export async function readProvenance(file: File): Promise<Provenance> {
  const [exif, c2pa, dimsFromImage] = await Promise.all([
    readExif(file),
    hasContentCredentials(file),
    readDimensions(file),
  ]);

  const takenAt = formatDate(
    exif?.DateTimeOriginal ?? exif?.CreateDate ?? exif?.DateTime ?? exif?.ModifyDate,
  );
  const device = [exif?.Make, exif?.Model]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const software = String(exif?.Software ?? exif?.Creator ?? "").toLowerCase();
  const width = dimsFromImage.width ?? exif?.ImageWidth ?? exif?.width;
  const height = dimsFromImage.height ?? exif?.ImageHeight ?? exif?.height;
  const dims = width && height ? `${width}x${height}` : "";
  const c2paNote = c2pa ? " · memuat Content Credentials (C2PA)" : "";

  const isScreenshotSoftware = SCREENSHOT_KEYWORDS.some((k) => software.includes(k));
  const isScreenSized = dims !== "" && SCREEN_DIMENSIONS.has(dims);
  const editor = EDITOR_HINTS.find((h) => software.includes(h));
  const editedNote = editor ? ` · diedit dengan ${String(exif?.Software ?? editor)}` : "";

  if (isScreenshotSoftware) {
    return {
      status: "screenshot",
      detail: `Perangkat lunak: ${String(exif?.Software ?? exif?.Creator)}${c2paNote}`,
      takenAt,
      device,
    };
  }

  if (takenAt && device) {
    return {
      status: "camera",
      detail: `${device} · ${takenAt}${editedNote}${c2paNote}`,
      takenAt,
      device,
    };
  }

  if (!takenAt && !device && isScreenSized) {
    return {
      status: "screenshot",
      detail: `Resolusi ${width}×${height} sesuai layar, tanpa EXIF${c2paNote}`,
      takenAt,
      device,
    };
  }

  // Pola umum file unduhan: nama berkas, tag editor, atau dimensi materi stok.
  const signals: string[] = [];
  const nameLower = file.name.toLowerCase();
  if (DOWNLOAD_NAME_HINTS.some((h) => nameLower.includes(h))) {
    signals.push("nama berkas seperti hasil unduhan");
  }
  if (editor) {
    signals.push(`tag editor ${String(exif?.Software ?? exif?.Creator ?? editor)}`);
  }
  if (dims !== "" && STOCK_DIMENSIONS.has(dims)) {
    signals.push(`dimensi ${width}×${height} umum pada materi unduhan`);
  }
  if (signals.length > 0) {
    return {
      status: "download",
      detail: `Pola unduhan: ${signals.join(" · ")}${c2paNote}`,
      takenAt,
      device,
    };
  }

  return {
    status: "no-trace",
    detail: `Tidak ada EXIF kamera${dims ? ` · ${width}×${height}` : ""}${
      CAMERA_NAME_PATTERN.test(file.name) ? "" : " · nama berkas bukan format kamera"
    }${c2paNote}`,
    takenAt,
    device,
  };
}

export type AiCheckResult = {
  /** true bila server menganggap foto sebagai hasil AI. */
  ai: boolean;
  score?: number;
  /** false bila endpoint belum tersedia atau gagal dihubungi. */
  available: boolean;
};

/**
 * Minta server memeriksa foto lewat /api/qc/verify.
 * Kunci API deteksi AI berada di server, tidak pernah di browser (PRD 7.11).
 */
export async function checkWithServer(file: File): Promise<AiCheckResult> {
  try {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/qc/verify", { method: "POST", body: form });
    if (!res.ok) return { ai: false, available: false };
    const data = (await res.json()) as { ai?: boolean; score?: number };
    return { ai: Boolean(data.ai), score: data.score, available: true };
  } catch {
    return { ai: false, available: false };
  }
}

export function isBlocked(status: ProvenanceStatus): boolean {
  return BLOCKED_STATUSES.includes(status);
}
