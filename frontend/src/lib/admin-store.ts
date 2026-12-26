"use client";

import { useSyncExternalStore } from "react";
import { resetSharedDemo, updateKomoditasItem } from "./shared-store";

/**
 * Store mock halaman Admin (PRD 7.10.6) — backend belum disentuh.
 *
 * Berisi daftar akun, jalankan agen AI, dan audit log. Disimpan di
 * localStorage dan disinkronkan antar-tab lewat event `storage`,
 * sama seperti shared-store lintas role.
 */

export type PeranAkun = "PEMBELI" | "PETANI" | "MITRA" | "ADMIN";
export type StatusAkun =
  | "PENDING_VERIFICATION"
  | "ACTIVE"
  | "SUSPENDED"
  | "REJECTED";

export interface Akun {
  id: string;
  nama: string;
  email: string;
  peran: PeranAkun;
  status: StatusAkun;
  /** ISO date. */
  daftar: string;
}

export interface ToolRun {
  nama: string;
  status: "OK" | "GAGAL" | "LEWAT";
  durasiMs: number;
  ringkas: string;
}

export interface Airun {
  id: string;
  /** ISO datetime. */
  waktu: string;
  agen: "Mitra" | "Petani";
  pengguna: string;
  konteks: string;
  mode: "AI" | "FALLBACK";
  durasiMs: number;
  status: "SUCCESS" | "FALLBACK" | "FAILED";
  tools: ToolRun[];
}

export interface LogAudit {
  id: string;
  /** ISO datetime. */
  waktu: string;
  pelaku: string;
  aksi: string;
  objek: string;
  detail: string;
}

export interface AdminState {
  akun: Akun[];
  runs: Airun[];
  audit: LogAudit[];
}

export const peranLabel: Record<PeranAkun, string> = {
  PEMBELI: "Pembeli",
  PETANI: "Petani",
  MITRA: "Mitra Niaga",
  ADMIN: "Admin",
};

export const statusAkunLabel: Record<StatusAkun, string> = {
  PENDING_VERIFICATION: "Menunggu Verifikasi",
  ACTIVE: "Aktif",
  SUSPENDED: "Ditangguhkan",
  REJECTED: "Ditolak",
};

/** Warna teks status akun (3 warna, tanpa pill — aturan desain). */
export const statusAkunText: Record<StatusAkun, string> = {
  PENDING_VERIFICATION: "text-[#D9A651]",
  ACTIVE: "text-[#3E7A2E]",
  SUSPENDED: "text-[#B3261E]",
  REJECTED: "text-[#B3261E]",
};

const STORAGE_KEY = "nusantara-admin-v1";

/* ---------------------------------- Waktu ---------------------------------- */

const bulan = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

/** Format deterministik (tanpa Intl) agar aman dari hydration mismatch. */
function pad2(n: number) {
  return n < 10 ? `0${n}` : String(n);
}

export function formatWaktu(iso: string) {
  const [datePart, timePart] = iso.split("T");
  const [y, m, d] = (datePart ?? "").split("-").map(Number);
  if (!y || !m || !d) return iso;
  const tanggal = `${d} ${bulan[m - 1]} ${y}`;
  if (!timePart) return tanggal;
  const [h, mi] = timePart.split(":").map(Number);
  if (h === undefined || mi === undefined) return tanggal;
  return `${tanggal} · ${pad2(h)}.${pad2(mi)}`;
}

function nowIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}:00`;
}

/* ----------------------------------- Seed ----------------------------------- */

const seedAkun: Akun[] = [
  {
    id: "AKN-001",
    nama: "Admin Nusantara",
    email: "admin@demo.nusantara",
    peran: "ADMIN",
    status: "ACTIVE",
    daftar: "2026-08-15",
  },
  {
    id: "AKN-002",
    nama: "PT Sumber Segar",
    email: "buyer@demo.nusantara",
    peran: "PEMBELI",
    status: "ACTIVE",
    daftar: "2026-09-01",
  },
  {
    id: "AKN-003",
    nama: "PT Sumber Niaga",
    email: "mitra@demo.nusantara",
    peran: "MITRA",
    status: "ACTIVE",
    daftar: "2026-09-01",
  },
  {
    id: "AKN-004",
    nama: "Pak Surya",
    email: "petani@demo.nusantara",
    peran: "PETANI",
    status: "ACTIVE",
    daftar: "2026-09-02",
  },
  {
    id: "AKN-005",
    nama: "Bu Rina Kusuma",
    email: "rina@tani-makmur.id",
    peran: "PETANI",
    status: "PENDING_VERIFICATION",
    daftar: "2026-12-20",
  },
  {
    id: "AKN-006",
    nama: "CV Bumi Sayur",
    email: "halo@bumisayur.id",
    peran: "PEMBELI",
    status: "PENDING_VERIFICATION",
    daftar: "2026-12-21",
  },
  {
    id: "AKN-007",
    nama: "Koperasi Tani Jaya",
    email: "kontak@tani-jaya.id",
    peran: "PETANI",
    status: "PENDING_VERIFICATION",
    daftar: "2026-12-22",
  },
  {
    id: "AKN-008",
    nama: "PT Goreng Jaya",
    email: "mitra@gorengjaya.id",
    peran: "MITRA",
    status: "SUSPENDED",
    daftar: "2026-10-11",
  },
  {
    id: "AKN-009",
    nama: "Toko Sayur Sejahtera",
    email: "beli@sayursejahtera.id",
    peran: "PEMBELI",
    status: "REJECTED",
    daftar: "2026-11-05",
  },
];

const seedRuns: Airun[] = [
  {
    id: "RUN-2406",
    waktu: "2026-12-23T09:14:00",
    agen: "Mitra",
    pengguna: "PT Sumber Niaga",
    konteks: "Permintaan PRM-001",
    mode: "AI",
    durasiMs: 4200,
    status: "SUCCESS",
    tools: [
      { nama: "cari_stok", status: "OK", durasiMs: 1180, ringkas: "Stok bebas tomat 150 kg" },
      { nama: "hitung_kekurangan", status: "OK", durasiMs: 340, ringkas: "Kekurangan bersih 350 kg" },
      { nama: "cari_petani", status: "OK", durasiMs: 960, ringkas: "3 listing cocok" },
      { nama: "susun_rencana", status: "OK", durasiMs: 1720, ringkas: "PROP-001 menunggu persetujuan" },
    ],
  },
  {
    id: "RUN-2405",
    waktu: "2026-12-23T08:41:00",
    agen: "Petani",
    pengguna: "Pak Surya",
    konteks: "Prediksi CABAI",
    mode: "FALLBACK",
    durasiMs: 5400,
    status: "FALLBACK",
    tools: [
      { nama: "ambil_data_harga", status: "GAGAL", durasiMs: 3000, ringkas: "Sumber harga tidak merespons" },
      { nama: "prakiraan_harga", status: "LEWAT", durasiMs: 0, ringkas: "Memakai rata-rata 14 hari terakhir" },
    ],
  },
  {
    id: "RUN-2404",
    waktu: "2026-12-22T16:05:00",
    agen: "Mitra",
    pengguna: "PT Sumber Niaga",
    konteks: "Validasi ulang PROP-004",
    mode: "AI",
    durasiMs: 3100,
    status: "SUCCESS",
    tools: [
      { nama: "cek_listing", status: "OK", durasiMs: 620, ringkas: "Listing LST-208 masih aktif" },
      { nama: "cek_stok", status: "OK", durasiMs: 480, ringkas: "Stok bebas cukup" },
    ],
  },
  {
    id: "RUN-2403",
    waktu: "2026-12-22T11:27:00",
    agen: "Petani",
    pengguna: "Pak Surya",
    konteks: "Prediksi KENTANG",
    mode: "AI",
    durasiMs: 2800,
    status: "SUCCESS",
    tools: [
      { nama: "ambil_cuaca", status: "OK", durasiMs: 900, ringkas: "Curah hujan 7 hari tersedia" },
      { nama: "prakiraan_panen", status: "OK", durasiMs: 1400, ringkas: "Panen diperkirakan 2 minggu lagi" },
    ],
  },
  {
    id: "RUN-2402",
    waktu: "2026-12-21T14:52:00",
    agen: "Mitra",
    pengguna: "PT Sumber Niaga",
    konteks: "Permintaan PRM-002",
    mode: "FALLBACK",
    durasiMs: 6100,
    status: "FALLBACK",
    tools: [
      { nama: "cari_petani", status: "GAGAL", durasiMs: 3200, ringkas: "Tidak ada listing aktif" },
      { nama: "susun_rencana", status: "LEWAT", durasiMs: 0, ringkas: "Rencana disusun aturan sederhana" },
    ],
  },
  {
    id: "RUN-2401",
    waktu: "2026-12-20T10:18:00",
    agen: "Mitra",
    pengguna: "PT Sumber Niaga",
    konteks: "Permintaan PRM-003",
    mode: "AI",
    durasiMs: 3900,
    status: "FAILED",
    tools: [
      { nama: "cari_stok", status: "OK", durasiMs: 700, ringkas: "Stok bebas 0 kg" },
      { nama: "cari_petani", status: "GAGAL", durasiMs: 3100, ringkas: "Tidak menemukan pasokan" },
      { nama: "susun_rencana", status: "LEWAT", durasiMs: 0, ringkas: "Rencana batal" },
    ],
  },
];

const seedAudit: LogAudit[] = [
  {
    id: "LOG-004",
    waktu: "2026-12-22T09:30:00",
    pelaku: "Admin Nusantara",
    aksi: "Setujui akun",
    objek: "AKN-004",
    detail: "Akun Petani Pak Surya diaktifkan.",
  },
  {
    id: "LOG-003",
    waktu: "2026-12-21T15:12:00",
    pelaku: "Admin Nusantara",
    aksi: "Tangguhkan akun",
    objek: "AKN-008",
    detail: "PT Goreng Jaya ditangguhkan karena data usaha belum lengkap.",
  },
  {
    id: "LOG-002",
    waktu: "2026-12-20T13:45:00",
    pelaku: "Admin Nusantara",
    aksi: "Tolak akun",
    objek: "AKN-009",
    detail: "Toko Sayur Sejahtera ditolak — email usaha tidak valid.",
  },
  {
    id: "LOG-001",
    waktu: "2026-12-19T08:05:00",
    pelaku: "Sistem",
    aksi: "Seed data",
    objek: "DEMO",
    detail: "Data demo platform dimuat.",
  },
];

function seedState(): AdminState {
  return {
    akun: seedAkun.map((a) => ({ ...a })),
    runs: seedRuns.map((r) => ({ ...r, tools: r.tools.map((t) => ({ ...t })) })),
    audit: seedAudit.map((l) => ({ ...l })),
  };
}

/* ---------------------------------- Store ---------------------------------- */

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readStorage(): AdminState | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdminState>;
    return {
      akun: parsed.akun ?? seedAkun,
      runs: parsed.runs ?? seedRuns,
      audit: parsed.audit ?? seedAudit,
    };
  } catch {
    return null;
  }
}

function initState(): AdminState {
  if (!canUseStorage()) return seedState();
  const stored = readStorage();
  if (stored) return stored;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedState()));
  } catch {
    // abaikan
  }
  return seedState();
}

let state: AdminState = initState();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return;
    state = readStorage() ?? seedState();
    emit();
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function commit(next: AdminState) {
  state = next;
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // abaikan
    }
  }
  emit();
}

export function useAdminStore() {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

function pushAudit(entry: Omit<LogAudit, "id" | "waktu">): LogAudit {
  return {
    id: `LOG-${Date.now()}`,
    waktu: nowIso(),
    ...entry,
  };
}

function nextAkunId() {
  const nums = state.akun
    .map((a) => Number(a.id.replace("AKN-", "")))
    .filter((n) => Number.isFinite(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `AKN-${String(next).padStart(3, "0")}`;
}

/* ---------------------------------- Aksi ----------------------------------- */

/** Ubah status akun + catat ke audit log. */
export function ubahStatusAkun(
  id: string,
  status: StatusAkun,
  alasan: string,
): LogAudit {
  const akun = state.akun.find((a) => a.id === id);
  const aksi =
    status === "ACTIVE"
      ? "Setujui akun"
      : status === "SUSPENDED"
        ? "Tangguhkan akun"
        : status === "REJECTED"
          ? "Tolak akun"
          : "Ubah status akun";
  const log = pushAudit({
    pelaku: "Admin Nusantara",
    aksi,
    objek: id,
    detail: `${akun?.nama ?? id} → ${statusAkunLabel[status]}. ${alasan}`.trim(),
  });
  commit({
    ...state,
    akun: state.akun.map((a) => (a.id === id ? { ...a, status } : a)),
    audit: [log, ...state.audit],
  });
  return log;
}

/** Tambah akun baru (dipakai saat pendaftaran demo). */
export function tambahAkun(input: {
  nama: string;
  email: string;
  peran: PeranAkun;
}): Akun {
  const akun: Akun = {
    id: nextAkunId(),
    nama: input.nama,
    email: input.email,
    peran: input.peran,
    status: "PENDING_VERIFICATION",
    daftar: nowIso().slice(0, 10),
  };
  const log = pushAudit({
    pelaku: "Sistem",
    aksi: "Pendaftaran akun",
    objek: akun.id,
    detail: `${akun.nama} (${peranLabel[akun.peran]}) mendaftar dan menunggu verifikasi.`,
  });
  commit({ ...state, akun: [akun, ...state.akun], audit: [log, ...state.audit] });
  return akun;
}

/** Ubah master komoditas (shared store) + catat ke audit log. */
export function ubahKomoditas(
  kode: string,
  patch: { satuan: string; shelfLifeDays: number | null },
): LogAudit {
  updateKomoditasItem(kode, patch);
  const log = pushAudit({
    pelaku: "Admin Nusantara",
    aksi: "Ubah komoditas",
    objek: kode,
    detail: `Satuan → ${patch.satuan}; umur simpan → ${
      patch.shelfLifeDays === null ? "tanpa batas" : `${patch.shelfLifeDays} hari`
    }.`,
  });
  // updateKomoditasItem sudah commit ke shared store; commit admin store terpisah.
  commit({ ...state, audit: [log, ...state.audit] });
  return log;
}

/** Reset seluruh data demo (shared store + admin store), audit tetap tercatat. */
export function resetDemo() {
  resetSharedDemo();
  const log = pushAudit({
    pelaku: "Admin Nusantara",
    aksi: "Reset demo",
    objek: "DEMO",
    detail: "Data simulasi dikembalikan ke kondisi awal (permintaan, listing, pesanan, proposal, komoditas, stok).",
  });
  commit({ ...seedState(), audit: [log, ...seedAudit.map((l) => ({ ...l }))] });
}

/** Catat aksi manual ke audit log. */
export function catatAudit(entry: Omit<LogAudit, "id" | "waktu">) {
  const log = pushAudit(entry);
  commit({ ...state, audit: [log, ...state.audit] });
}
