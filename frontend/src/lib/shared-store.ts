"use client";

import { useSyncExternalStore } from "react";

/**
 * Store demo lintas role (Pembeli, Petani, Mitra Niaga) — PRD v1.7.
 *
 * Satu sumber data bersama yang disimpan di localStorage dan disinkronkan
 * antar-tab lewat event `storage`. Tujuannya agar alur demo lintas role
 * (permintaan Pembeli → agen Mitra → listing Petani → persetujuan Mitra)
 * benar-benar tersambung tanpa backend terlebih dahulu.
 *
 * Komoditas tidak lagi berupa enum tetap: master komoditas tumbuh otomatis
 * saat Pembeli membuat permintaan atau Petani mencatat panen komoditas baru.
 */

export type PillTone = "amber" | "lime" | "grey" | "forest" | "red";

export type PermintaanStatus = "OPEN" | "CANCELLED" | "COMPLETED";
export type PenawaranStatus = "PENDING" | "APPROVED" | "REJECTED";
export type PembayaranStatus = "UNPAID" | "PARTIAL" | "PAID";
export type PengirimanStatus = "PROCESSING" | "READY_TO_SHIP" | "SHIPPED" | "DELIVERED";
export type PesananStatus = "ACTIVE" | "CANCELLED" | "COMPLETED";
export type ListingStatus = "ACTIVE" | "WITHDRAWN" | "SOLD_OUT";
export type PenawaranMasukStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ProposalStatus = "PENDING_APPROVAL" | "EXECUTED" | "REJECTED" | "STALE";

/** Kode/nama kanonik komoditas, mis. "TOMAT", "CABAI", "KENTANG". */
export type Komoditas = string;

export interface KomoditasItem {
  kode: string;
  nama: string;
  satuan: string;
  shelfLifeDays: number | null;
  dibuatDari: "SEED" | "PERMINTAAN" | "LISTING" | "MANUAL";
  dibuatPada: string;
}

export interface Permintaan {
  id: string;
  pembeli: string;
  komoditas: Komoditas;
  jumlah: number; // kg
  grade: "A" | "B";
  anggaran: number; // rupiah maksimal
  lokasi: string;
  jadwal: string; // ISO date
  status: PermintaanStatus;
  dibuat: string;
}

export interface Penawaran {
  id: string;
  mitra: string;
  permintaanId: string;
  komoditas: Komoditas;
  jumlah: number;
  hargaPerKg: number;
  total: number;
  jadwal: string;
  grade: "A" | "B";
  status: PenawaranStatus;
  dibuat: string;
}

export interface Pesanan {
  id: string;
  permintaanId: string;
  penawaranId: string;
  komoditas: Komoditas;
  jumlah: number;
  grade: "A" | "B";
  total: number;
  ongkir: number;
  jadwal: string;
  pembayaran: PembayaranStatus;
  pengiriman: PengirimanStatus;
  status: PesananStatus;
  catatanTerima?: string;
  fotoTerima?: string;
  dibuat: string;
}

export interface Listing {
  id: string;
  petani: string;
  komoditas: Komoditas;
  jumlahAwal: number; // kg
  sisa: number; // kg
  hargaPerKg: number;
  tanggalPanen: string; // ISO date
  grade: "A" | "B";
  catatan: string;
  foto?: string;
  status: ListingStatus;
  /** Porsi sudah terikat komitmen — tidak boleh diedit atau ditarik. */
  terikatKomitmen: boolean;
  dibuat: string;
}

export interface PenawaranMasuk {
  id: string;
  mitra: string;
  listingId: string;
  komoditas: Komoditas;
  jumlah: number;
  hargaPerKg: number;
  total: number;
  tanggalPengajuan: string;
  status: PenawaranMasukStatus;
  /** "AGEN" = dibuat dari rencana agen Mitra Niaga; "MANUAL" = data demo lama. */
  sumber?: "AGEN" | "MANUAL";
}

export interface Transaksi {
  id: string;
  tanggal: string;
  mitra: string;
  komoditas: Komoditas;
  jumlah: number;
  nilai: number;
}

export interface Notifikasi {
  id: string;
  judul: string;
  detail: string;
  waktu: string;
  unread: boolean;
  tone: PillTone;
}

export interface PrefillPrediksi {
  tanggalPanen: string;
  hargaPerKg: number;
}

export interface ProposalItem {
  listingId: string;
  petaniNama: string;
  komoditas: Komoditas;
  jumlah: number;
  hargaPerKg: number;
  subtotal: number;
  alasan: string[];
  /** Stok listing yang tersedia saat agen menyusun rencana. */
  sisaAwalKg: number;
}

export interface Proposal {
  id: string;
  permintaanId: string;
  versi: number;
  items: ProposalItem[];
  /** Kekurangan bersih (setelah stok bebas Mitra) saat rencana disusun. */
  kekuranganKg: number;
  stokMitraTerpakaiKg: number;
  /** Total kg yang tercakup dalam rencana ini. */
  tercakupKg: number;
  totalBiaya: number;
  status: ProposalStatus;
  catatanMitra?: string;
  alasanStatus?: string;
  dibuat: string;
  diputuskan?: string;
}

export interface StokMitra {
  komoditas: Komoditas;
  bebas: number;
  tereservasi: number;
}

export interface SharedState {
  komoditas: KomoditasItem[];
  permintaan: Permintaan[];
  penawaran: Penawaran[];
  pesanan: Pesanan[];
  notifikasiPembeli: Notifikasi[];
  listings: Listing[];
  penawaranMasuk: PenawaranMasuk[];
  riwayat: Transaksi[];
  notifikasiPetani: Notifikasi[];
  notifikasiMitra: Notifikasi[];
  proposals: Proposal[];
  stokMitra: StokMitra[];
  prefill: PrefillPrediksi | null;
}

export const MITRA_NAMA = "PT Sumber Niaga";
export const PEMBELI_NAMA = "PT Sumber Segar";
export const PETANI_NAMA = "Pak Surya";

/* ---------------------------------- Format ---------------------------------- */

/**
 * Format angka deterministik (tanpa Intl) agar hasil render server dan klien
 * selalu identik — Intl "id-ID" bisa menghasilkan spasi berbeda antar runtime
 * dan memicu hydration mismatch.
 */
function formatAngka(n: number): string {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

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

export function formatRupiah(n: number) {
  return `Rp ${formatAngka(n)}`;
}

export function formatKg(n: number) {
  return `${formatAngka(n)} kg`;
}

export function formatTanggal(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${bulan[m - 1]} ${y}`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

let notifSeq = 0;
function makeNotif(
  judul: string,
  detail: string,
  tone: Notifikasi["tone"],
): Notifikasi {
  notifSeq += 1;
  return {
    id: `NTF-${Date.now()}-${notifSeq}`,
    judul,
    detail,
    waktu: "Baru saja",
    unread: true,
    tone,
  };
}

/* ------------------------------ Master komoditas ------------------------------ */

export function normalizeKomoditasCode(input: string): string {
  return input.trim().replace(/\s+/g, " ").toUpperCase();
}

export function rapikanNamaKomoditas(input: string): string {
  return input
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .replace(/(^|\s)\S/g, (m) => m.toUpperCase());
}

export function komoditasNama(
  komoditas: KomoditasItem[],
  kode: Komoditas,
): string {
  const found = komoditas.find((k) => k.kode === normalizeKomoditasCode(kode));
  return found?.nama ?? rapikanNamaKomoditas(kode);
}

export function komoditasOptionLabel(
  komoditas: KomoditasItem[],
  kode: Komoditas,
): string {
  return `${komoditasNama(komoditas, kode)} (${kode})`;
}

/** Ubah master komoditas (dipakai halaman Admin). */
export function updateKomoditasItem(
  kode: string,
  patch: Partial<Pick<KomoditasItem, "nama" | "satuan" | "shelfLifeDays">>,
) {
  const target = normalizeKomoditasCode(kode);
  commit({
    ...state,
    komoditas: state.komoditas.map((k) =>
      k.kode === target ? { ...k, ...patch } : k,
    ),
  });
}

function ensureKomoditasInState(
  s: SharedState,
  input: string,
  sumber: KomoditasItem["dibuatDari"],
): { state: SharedState; kode: string; nama: string; baru: boolean } {
  const kode = normalizeKomoditasCode(input);
  const existing = s.komoditas.find((k) => k.kode === kode);
  if (existing) {
    return { state: s, kode, nama: existing.nama, baru: false };
  }
  const item: KomoditasItem = {
    kode,
    nama: rapikanNamaKomoditas(input),
    satuan: "kg",
    shelfLifeDays: null,
    dibuatDari: sumber,
    dibuatPada: todayIso(),
  };
  return {
    state: { ...s, komoditas: [...s.komoditas, item] },
    kode,
    nama: item.nama,
    baru: true,
  };
}

/* ---------------------------------- Seed data ---------------------------------- */

const initialKomoditas: KomoditasItem[] = [
  {
    kode: "TOMAT",
    nama: "Tomat",
    satuan: "kg",
    shelfLifeDays: 5,
    dibuatDari: "SEED",
    dibuatPada: "2026-12-01",
  },
  {
    kode: "CABAI",
    nama: "Cabai",
    satuan: "kg",
    shelfLifeDays: 7,
    dibuatDari: "SEED",
    dibuatPada: "2026-12-01",
  },
  {
    kode: "SAYURAN",
    nama: "Sayuran",
    satuan: "kg",
    shelfLifeDays: 3,
    dibuatDari: "SEED",
    dibuatPada: "2026-12-01",
  },
];

const initialPermintaan: Permintaan[] = [
  {
    id: "REQ-1042",
    pembeli: PEMBELI_NAMA,
    komoditas: "TOMAT",
    jumlah: 500,
    grade: "A",
    anggaran: 7_500_000,
    lokasi: "Gudang Segar, Jakarta Selatan",
    jadwal: "2026-12-24",
    status: "OPEN",
    dibuat: "2026-12-18",
  },
  {
    id: "REQ-1039",
    pembeli: PEMBELI_NAMA,
    komoditas: "CABAI",
    jumlah: 150,
    grade: "A",
    anggaran: 6_000_000,
    lokasi: "Dapur Nusantara, Bandung",
    jadwal: "2026-12-22",
    status: "OPEN",
    dibuat: "2026-12-16",
  },
  {
    id: "REQ-1031",
    pembeli: PEMBELI_NAMA,
    komoditas: "SAYURAN",
    jumlah: 200,
    grade: "B",
    anggaran: 2_000_000,
    lokasi: "Kantin Kampus, Depok",
    jadwal: "2026-12-15",
    status: "COMPLETED",
    dibuat: "2026-12-08",
  },
  {
    id: "REQ-1027",
    pembeli: PEMBELI_NAMA,
    komoditas: "TOMAT",
    jumlah: 300,
    grade: "B",
    anggaran: 4_000_000,
    lokasi: "Gudang Segar, Jakarta Selatan",
    jadwal: "2026-12-12",
    status: "CANCELLED",
    dibuat: "2026-12-05",
  },
  {
    id: "REQ-1024",
    pembeli: PEMBELI_NAMA,
    komoditas: "TOMAT",
    jumlah: 1000,
    grade: "A",
    anggaran: 14_000_000,
    lokasi: "Gudang Segar, Jakarta Selatan",
    jadwal: "2026-12-02",
    status: "COMPLETED",
    dibuat: "2026-11-26",
  },
];

const initialPenawaran: Penawaran[] = [
  {
    id: "OFF-507",
    mitra: MITRA_NAMA,
    permintaanId: "REQ-1042",
    komoditas: "TOMAT",
    jumlah: 500,
    hargaPerKg: 13_800,
    total: 6_900_000,
    jadwal: "2026-12-24",
    grade: "A",
    status: "PENDING",
    dibuat: "2026-12-20",
  },
  {
    id: "OFF-506",
    mitra: "CV Tani Makmur",
    permintaanId: "REQ-1042",
    komoditas: "TOMAT",
    jumlah: 500,
    hargaPerKg: 14_200,
    total: 7_100_000,
    jadwal: "2026-12-25",
    grade: "A",
    status: "PENDING",
    dibuat: "2026-12-20",
  },
  {
    id: "OFF-501",
    mitra: MITRA_NAMA,
    permintaanId: "REQ-1039",
    komoditas: "CABAI",
    jumlah: 150,
    hargaPerKg: 39_500,
    total: 5_925_000,
    jadwal: "2026-12-22",
    grade: "A",
    status: "APPROVED",
    dibuat: "2026-12-17",
  },
  {
    id: "OFF-498",
    mitra: "Kebun Bersama",
    permintaanId: "REQ-1031",
    komoditas: "SAYURAN",
    jumlah: 200,
    hargaPerKg: 9_800,
    total: 1_960_000,
    jadwal: "2026-12-15",
    grade: "B",
    status: "REJECTED",
    dibuat: "2026-12-09",
  },
];

const initialPesanan: Pesanan[] = [
  {
    id: "ORD-2301",
    permintaanId: "REQ-1042",
    penawaranId: "OFF-507",
    komoditas: "TOMAT",
    jumlah: 500,
    grade: "A",
    total: 6_900_000,
    ongkir: 350_000,
    jadwal: "2026-12-24",
    pembayaran: "PARTIAL",
    pengiriman: "PROCESSING",
    status: "ACTIVE",
    dibuat: "2026-12-20",
  },
  {
    id: "ORD-2298",
    permintaanId: "REQ-1039",
    penawaranId: "OFF-501",
    komoditas: "CABAI",
    jumlah: 150,
    grade: "A",
    total: 5_925_000,
    ongkir: 200_000,
    jadwal: "2026-12-22",
    pembayaran: "PAID",
    pengiriman: "READY_TO_SHIP",
    status: "ACTIVE",
    dibuat: "2026-12-17",
  },
  {
    id: "ORD-2290",
    permintaanId: "REQ-1031",
    penawaranId: "OFF-498",
    komoditas: "SAYURAN",
    jumlah: 200,
    grade: "B",
    total: 1_960_000,
    ongkir: 150_000,
    jadwal: "2026-12-15",
    pembayaran: "PAID",
    pengiriman: "DELIVERED",
    status: "ACTIVE",
    dibuat: "2026-12-09",
  },
  {
    id: "ORD-2265",
    permintaanId: "REQ-1027",
    penawaranId: "OFF-494",
    komoditas: "TOMAT",
    jumlah: 300,
    grade: "B",
    total: 3_750_000,
    ongkir: 250_000,
    jadwal: "2026-12-12",
    pembayaran: "UNPAID",
    pengiriman: "PROCESSING",
    status: "CANCELLED",
    dibuat: "2026-12-06",
  },
];

const initialNotifikasiPembeli: Notifikasi[] = [
  {
    id: "NTF-01",
    judul: "Penawaran baru dari PT Sumber Niaga",
    detail: "OFF-507 · Tomat 500 kg · Rp 13.800/kg — menunggu jawabanmu.",
    waktu: "5 menit lalu",
    unread: true,
    tone: "amber",
  },
  {
    id: "NTF-02",
    judul: "Penawaran baru dari CV Tani Makmur",
    detail: "OFF-506 · Tomat 500 kg · Rp 14.200/kg — menunggu jawabanmu.",
    waktu: "22 menit lalu",
    unread: true,
    tone: "amber",
  },
  {
    id: "NTF-03",
    judul: "Pesanan ORD-2290 sudah sampai",
    detail: "Verifikasi penerimaan dengan foto dan catatan.",
    waktu: "1 jam lalu",
    unread: true,
    tone: "lime",
  },
  {
    id: "NTF-04",
    judul: "Pembayaran sebagian tercatat",
    detail: "ORD-2301 berstatus bayar sebagian (PARTIAL).",
    waktu: "Kemarin",
    unread: false,
    tone: "grey",
  },
  {
    id: "NTF-05",
    judul: "Permintaan REQ-1027 dibatalkan",
    detail: "Stok Mitra yang tadi ditahan sudah dilepas kembali.",
    waktu: "3 hari lalu",
    unread: false,
    tone: "red",
  },
];

const initialListings: Listing[] = [
  {
    id: "LST-208",
    petani: PETANI_NAMA,
    komoditas: "TOMAT",
    jumlahAwal: 600,
    sisa: 600,
    hargaPerKg: 12_500,
    tanggalPanen: "2026-12-19",
    grade: "A",
    catatan: "Panen dari kebun timur, irigasi drip.",
    foto: "panen-tomat-208.jpg",
    status: "ACTIVE",
    terikatKomitmen: false,
    dibuat: "2026-12-19",
  },
  {
    id: "LST-205",
    petani: PETANI_NAMA,
    komoditas: "CABAI",
    jumlahAwal: 300,
    sisa: 150,
    hargaPerKg: 39_000,
    tanggalPanen: "2026-12-16",
    grade: "A",
    catatan: "Cabai rawit merah, 150 kg sisanya sudah dipesan sebagian.",
    status: "ACTIVE",
    terikatKomitmen: true,
    dibuat: "2026-12-16",
  },
  {
    id: "LST-201",
    petani: PETANI_NAMA,
    komoditas: "SAYURAN",
    jumlahAwal: 250,
    sisa: 0,
    hargaPerKg: 9_500,
    tanggalPanen: "2026-12-10",
    grade: "B",
    catatan: "Campuran sawi dan pakcoy.",
    status: "SOLD_OUT",
    terikatKomitmen: false,
    dibuat: "2026-12-10",
  },
  {
    id: "LST-198",
    petani: PETANI_NAMA,
    komoditas: "TOMAT",
    jumlahAwal: 400,
    sisa: 400,
    hargaPerKg: 12_000,
    tanggalPanen: "2026-12-08",
    grade: "B",
    catatan: "Ditarik — harga jual di bawah perkiraan.",
    status: "WITHDRAWN",
    terikatKomitmen: false,
    dibuat: "2026-12-08",
  },
];

const initialPenawaranMasuk: PenawaranMasuk[] = [
  {
    id: "PM-311",
    mitra: MITRA_NAMA,
    listingId: "LST-208",
    komoditas: "TOMAT",
    jumlah: 300,
    hargaPerKg: 12_500,
    total: 3_750_000,
    tanggalPengajuan: "2026-12-20",
    status: "PENDING",
    sumber: "MANUAL",
  },
  {
    id: "PM-310",
    mitra: "CV Tani Makmur",
    listingId: "LST-205",
    komoditas: "CABAI",
    jumlah: 150,
    hargaPerKg: 39_000,
    total: 5_850_000,
    tanggalPengajuan: "2026-12-19",
    status: "PENDING",
    sumber: "MANUAL",
  },
  {
    id: "PM-306",
    mitra: MITRA_NAMA,
    listingId: "LST-201",
    komoditas: "SAYURAN",
    jumlah: 250,
    hargaPerKg: 9_500,
    total: 2_375_000,
    tanggalPengajuan: "2026-12-11",
    status: "APPROVED",
    sumber: "MANUAL",
  },
  {
    id: "PM-302",
    mitra: "Kebun Bersama",
    listingId: "LST-198",
    komoditas: "TOMAT",
    jumlah: 100,
    hargaPerKg: 11_000,
    total: 1_100_000,
    tanggalPengajuan: "2026-12-09",
    status: "REJECTED",
    sumber: "MANUAL",
  },
];

const initialRiwayat: Transaksi[] = [
  {
    id: "TRX-41",
    tanggal: "2026-12-11",
    mitra: MITRA_NAMA,
    komoditas: "SAYURAN",
    jumlah: 250,
    nilai: 2_375_000,
  },
  {
    id: "TRX-38",
    tanggal: "2026-12-05",
    mitra: "CV Tani Makmur",
    komoditas: "TOMAT",
    jumlah: 400,
    nilai: 5_000_000,
  },
  {
    id: "TRX-35",
    tanggal: "2026-11-28",
    mitra: MITRA_NAMA,
    komoditas: "CABAI",
    jumlah: 180,
    nilai: 7_020_000,
  },
  {
    id: "TRX-33",
    tanggal: "2026-11-20",
    mitra: "Kebun Bersama",
    komoditas: "TOMAT",
    jumlah: 350,
    nilai: 4_200_000,
  },
  {
    id: "TRX-30",
    tanggal: "2026-11-12",
    mitra: MITRA_NAMA,
    komoditas: "SAYURAN",
    jumlah: 200,
    nilai: 1_800_000,
  },
];

const initialNotifikasiPetani: Notifikasi[] = [
  {
    id: "NTF-P01",
    judul: "Penawaran baru dari PT Sumber Niaga",
    detail: "PM-311 · Tomat 300 kg · Rp 12.500/kg — menunggu jawabanmu.",
    waktu: "10 menit lalu",
    unread: true,
    tone: "amber",
  },
  {
    id: "NTF-P02",
    judul: "Penawaran baru dari CV Tani Makmur",
    detail: "PM-310 · Cabai 150 kg · Rp 39.000/kg — menunggu jawabanmu.",
    waktu: "1 jam lalu",
    unread: true,
    tone: "amber",
  },
  {
    id: "NTF-P03",
    judul: "Stok listing LST-201 habis",
    detail: "250 kg sayuran sudah terjual seluruhnya.",
    waktu: "Kemarin",
    unread: false,
    tone: "lime",
  },
  {
    id: "NTF-P04",
    judul: "Penawaran PM-302 ditolak",
    detail: "Kebun Bersama menerima penolakanmu.",
    waktu: "2 hari lalu",
    unread: false,
    tone: "red",
  },
];

/* --------------------------- Helper state & notifikasi --------------------------- */

function pushNotifToList(
  list: Notifikasi[],
  judul: string,
  detail: string,
  tone: Notifikasi["tone"],
): Notifikasi[] {
  return [makeNotif(judul, detail, tone), ...list];
}

export function pushMitraNotif(
  s: SharedState,
  judul: string,
  detail: string,
  tone: Notifikasi["tone"],
): SharedState {
  return {
    ...s,
    notifikasiMitra: pushNotifToList(s.notifikasiMitra, judul, detail, tone),
  };
}

function pushPetaniNotif(
  s: SharedState,
  judul: string,
  detail: string,
  tone: Notifikasi["tone"],
): SharedState {
  return {
    ...s,
    notifikasiPetani: pushNotifToList(s.notifikasiPetani, judul, detail, tone),
  };
}

function pushPembeliNotif(
  s: SharedState,
  judul: string,
  detail: string,
  tone: Notifikasi["tone"],
): SharedState {
  return {
    ...s,
    notifikasiPembeli: pushNotifToList(s.notifikasiPembeli, judul, detail, tone),
  };
}

function nextIdNumber(ids: string[], fallback: number): number {
  const nums = ids
    .map((id) => Number(id.replace(/\D/g, "")))
    .filter((n) => Number.isFinite(n) && n > 0);
  return (nums.length ? Math.max(...nums) : fallback) + 1;
}

/* ---------------------------------- Agen Mitra ---------------------------------- */

function stokBebas(s: SharedState, komoditas: Komoditas): number {
  return s.stokMitra.find((x) => x.komoditas === komoditas)?.bebas ?? 0;
}

export function hitungKekurangan(s: SharedState, p: Permintaan): number {
  const stok = Math.min(stokBebas(s, p.komoditas), p.jumlah);
  return Math.max(0, p.jumlah - stok);
}

function alokasiPendingProposal(
  s: SharedState,
  listingId: string,
  excludeProposalId?: string,
): number {
  return s.proposals
    .filter(
      (p) =>
        p.status === "PENDING_APPROVAL" &&
        (!excludeProposalId || p.id !== excludeProposalId),
    )
    .flatMap((p) => p.items)
    .filter((i) => i.listingId === listingId)
    .reduce((sum, i) => sum + i.jumlah, 0);
}

function alokasiPendingPenawaranAgen(s: SharedState, listingId: string): number {
  return s.penawaranMasuk
    .filter((p) => p.status === "PENDING" && p.sumber === "AGEN")
    .filter((p) => p.listingId === listingId)
    .reduce((sum, p) => sum + p.jumlah, 0);
}

function sisaTersediaListing(
  s: SharedState,
  l: Listing,
  excludeProposalId?: string,
): number {
  return Math.max(
    0,
    l.sisa -
      alokasiPendingProposal(s, l.id, excludeProposalId) -
      alokasiPendingPenawaranAgen(s, l.id),
  );
}

function nextProposalId(s: SharedState): string {
  const n = nextIdNumber(
    s.proposals.map((p) => p.id),
    0,
  );
  return `PROP-${String(n).padStart(3, "0")}`;
}

export interface AgentRunOptions {
  /** Batasi pencocokan hanya untuk satu permintaan. */
  permintaanId?: string;
  /** Kirim notifikasi ke Mitra saat rencana baru dibuat (default true). */
  notify?: boolean;
}

/**
 * Pencocokan agen Mitra (deterministik):
 * 1. Untuk tiap permintaan OPEN yang belum punya rencana PENDING_APPROVAL,
 *    hitung kekurangan bersih setelah stok bebas Mitra.
 * 2. Cari listing petani ACTIVE dengan komoditas & grade yang sama.
 * 3. Alokasikan dari harga termurah → panen tercepat → id, sampai kekurangan tertutup.
 * 4. Rencana disimpan sebagai PENDING_APPROVAL. Tidak ada stok yang diambil
 *    sebelum Mitra menyetujui dan validasi ulang lolos.
 */
export function jalankanAgenPadaState(
  sIn: SharedState,
  opts: AgentRunOptions = {},
): SharedState {
  let s = sIn;
  const openRequests = s.permintaan
    .filter(
      (p) =>
        p.status === "OPEN" && (!opts.permintaanId || p.id === opts.permintaanId),
    )
    .sort((a, b) => b.id.localeCompare(a.id));

  for (const req of openRequests) {
    const hasPending = s.proposals.some(
      (p) => p.permintaanId === req.id && p.status === "PENDING_APPROVAL",
    );
    if (hasPending) continue;

    const stok = Math.min(stokBebas(s, req.komoditas), req.jumlah);
    const kekurangan = req.jumlah - stok;
    if (kekurangan <= 0) continue;

    const kandidat = s.listings
      .filter(
        (l) =>
          l.status === "ACTIVE" &&
          l.komoditas === req.komoditas &&
          l.grade === req.grade,
      )
      .map((l) => ({ l, tersedia: sisaTersediaListing(s, l) }))
      .filter((x) => x.tersedia > 0)
      .sort(
        (a, b) =>
          a.l.hargaPerKg - b.l.hargaPerKg ||
          a.l.tanggalPanen.localeCompare(b.l.tanggalPanen) ||
          a.l.id.localeCompare(b.l.id),
      );
    if (kandidat.length === 0) continue;

    const items: ProposalItem[] = [];
    let sisaButuh = kekurangan;
    for (const { l, tersedia } of kandidat) {
      if (sisaButuh <= 0) break;
      const ambil = Math.min(tersedia, sisaButuh);
      const alasan = [
        `Stok tersisa ${formatKg(tersedia)} · Grade ${l.grade}`,
        `Harga ${formatRupiah(l.hargaPerKg)}/kg${
          items.length === 0 && kandidat.length > 1 ? " — termurah" : ""
        }`,
        `Panen ${formatTanggal(l.tanggalPanen)}`,
      ];
      if (tersedia > ambil) {
        alasan.push(`${formatKg(tersedia - ambil)} sisanya tetap bebas.`);
      } else {
        alasan.push("Semua stok tersedia dipakai.");
      }
      items.push({
        listingId: l.id,
        petaniNama: l.petani,
        komoditas: l.komoditas,
        jumlah: ambil,
        hargaPerKg: l.hargaPerKg,
        subtotal: ambil * l.hargaPerKg,
        alasan,
        sisaAwalKg: tersedia,
      });
      sisaButuh -= ambil;
    }
    if (items.length === 0) continue;

    const jumlahProposalSebelumnya = s.proposals.filter(
      (p) => p.permintaanId === req.id,
    ).length;
    const proposal: Proposal = {
      id: nextProposalId(s),
      permintaanId: req.id,
      versi: jumlahProposalSebelumnya + 1,
      items,
      kekuranganKg: kekurangan,
      stokMitraTerpakaiKg: stok,
      tercakupKg: items.reduce((sum, i) => sum + i.jumlah, 0),
      totalBiaya: items.reduce((sum, i) => sum + i.subtotal, 0),
      status: "PENDING_APPROVAL",
      dibuat: new Date().toISOString(),
    };
    s = { ...s, proposals: [proposal, ...s.proposals] };
    if (opts.notify !== false) {
      s = pushMitraNotif(
        s,
        "Rencana pengadaan siap",
        `${proposal.id} · ${komoditasNama(s.komoditas, req.komoditas)} ${formatKg(
          proposal.tercakupKg,
        )} untuk ${req.id} — menunggu persetujuanmu.`,
        "amber",
      );
    }
  }
  return s;
}

/* ----------------------------- Status turunan Mitra ----------------------------- */

export type PermintaanMitraStatus =
  | "MENUNGGU_PASOKAN"
  | "MENUNGGU_PERSETUJUAN"
  | "DISETUJUI"
  | "DITOLAK";

export const mitraPermintaanStatusMeta: Record<
  PermintaanMitraStatus,
  { label: string; textClass: string; tone: Notifikasi["tone"] }
> = {
  MENUNGGU_PASOKAN: {
    label: "Menunggu Pasokan",
    textClass: "text-[#D9A651]",
    tone: "amber",
  },
  MENUNGGU_PERSETUJUAN: {
    label: "Menunggu Persetujuan",
    textClass: "text-[#D9A651]",
    tone: "amber",
  },
  DISETUJUI: {
    label: "Disetujui",
    textClass: "text-[#3E7A2E]",
    tone: "lime",
  },
  DITOLAK: {
    label: "Ditolak",
    textClass: "text-[#B3261E]",
    tone: "red",
  },
};

export function proposalTerbaru(
  s: SharedState,
  permintaanId: string,
): Proposal | undefined {
  return s.proposals
    .filter((p) => p.permintaanId === permintaanId)
    .sort(
      (a, b) =>
        b.versi - a.versi ||
        (b.dibuat ?? "").localeCompare(a.dibuat ?? "") ||
        b.id.localeCompare(a.id),
    )[0];
}

export function proposalPending(
  s: SharedState,
  permintaanId: string,
): Proposal | undefined {
  return s.proposals.find(
    (p) => p.permintaanId === permintaanId && p.status === "PENDING_APPROVAL",
  );
}

export function statusPermintaanMitra(
  s: SharedState,
  p: Permintaan,
): PermintaanMitraStatus {
  if (proposalPending(s, p.id)) return "MENUNGGU_PERSETUJUAN";
  const latest = proposalTerbaru(s, p.id);
  if (latest?.status === "EXECUTED") return "DISETUJUI";
  if (latest?.status === "REJECTED") return "DITOLAK";
  return "MENUNGGU_PASOKAN";
}

/* ---------------------------------- Mutasi state ---------------------------------- */

const STORAGE_KEY = "nusantara-shared-v1";

function seedState(): SharedState {
  let base: SharedState = {
    komoditas: initialKomoditas,
    permintaan: initialPermintaan,
    penawaran: initialPenawaran,
    pesanan: initialPesanan,
    notifikasiPembeli: initialNotifikasiPembeli,
    listings: initialListings,
    penawaranMasuk: initialPenawaranMasuk,
    riwayat: initialRiwayat,
    notifikasiPetani: initialNotifikasiPetani,
    notifikasiMitra: [],
    proposals: [],
    stokMitra: [
      { komoditas: "TOMAT", bebas: 150, tereservasi: 0 },
      { komoditas: "CABAI", bebas: 0, tereservasi: 0 },
      { komoditas: "SAYURAN", bebas: 0, tereservasi: 0 },
    ],
    prefill: null,
  };
  // Seed langsung dijalankan agen agar rencana untuk permintaan terbuka tersedia.
  return jalankanAgenPadaState(base, { notify: true });
}

export const SEED_STATE: SharedState = seedState();

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readStorage(): SharedState | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SharedState;
    if (!parsed || !Array.isArray(parsed.komoditas)) return null;
    return {
      ...SEED_STATE,
      ...parsed,
      komoditas: parsed.komoditas,
      permintaan: parsed.permintaan ?? SEED_STATE.permintaan,
      listings: parsed.listings ?? SEED_STATE.listings,
      penawaranMasuk: parsed.penawaranMasuk ?? SEED_STATE.penawaranMasuk,
      riwayat: parsed.riwayat ?? SEED_STATE.riwayat,
      notifikasiPembeli: parsed.notifikasiPembeli ?? SEED_STATE.notifikasiPembeli,
      notifikasiPetani: parsed.notifikasiPetani ?? SEED_STATE.notifikasiPetani,
      notifikasiMitra: parsed.notifikasiMitra ?? [],
      proposals: parsed.proposals ?? [],
      stokMitra: parsed.stokMitra ?? SEED_STATE.stokMitra,
      prefill: parsed.prefill ?? null,
    };
  } catch {
    return null;
  }
}

function initState(): SharedState {
  if (!canUseStorage()) return SEED_STATE;
  const stored = readStorage();
  if (stored) return stored;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STATE));
  } catch {
    // abaikan (storage penuh / diblokir)
  }
  return SEED_STATE;
}

let state: SharedState = initState();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return;
    state = readStorage() ?? SEED_STATE;
    emit();
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot() {
  return state;
}

function getServerSnapshot() {
  return SEED_STATE;
}

function commit(next: SharedState) {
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

export function useSharedStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useMitraStore() {
  const s = useSharedStore();
  return {
    komoditas: s.komoditas,
    permintaan: s.permintaan,
    listings: s.listings,
    penawaranMasuk: s.penawaranMasuk,
    proposals: s.proposals,
    stokMitra: s.stokMitra,
    notifikasi: s.notifikasiMitra,
  };
}

/** Reset data demo ke kondisi awal (dipakai untuk pengujian/demo ulang). */
export function resetSharedDemo() {
  commit(seedState());
}

/* ---------------------------------- Aksi Pembeli ---------------------------------- */

export interface PermintaanInput {
  komoditas: string;
  jumlah: number;
  grade: "A" | "B";
  anggaran: number;
  lokasi: string;
  jadwal: string;
}

export interface PermintaanBaru extends Permintaan {
  komoditasBaru: boolean;
  menungguPasokan: boolean;
  komoditasNama: string;
  proposalId?: string;
}

export function createPermintaan(input: PermintaanInput): PermintaanBaru {
  const ensured = ensureKomoditasInState(state, input.komoditas, "PERMINTAAN");
  let next = ensured.state;
  const id = `REQ-${nextIdNumber(
    next.permintaan.map((p) => p.id),
    1042,
  )}`;
  const baru: Permintaan = {
    id,
    pembeli: PEMBELI_NAMA,
    komoditas: ensured.kode,
    jumlah: input.jumlah,
    grade: input.grade,
    anggaran: input.anggaran,
    lokasi: input.lokasi,
    jadwal: input.jadwal,
    status: "OPEN",
    dibuat: todayIso(),
  };
  next = { ...next, permintaan: [baru, ...next.permintaan] };
  next = pushPembeliNotif(
    next,
    `Permintaan ${id} dibuat`,
    `${ensured.nama} ${formatKg(input.jumlah)} · Grade ${input.grade} — menunggu penawaran Mitra Niaga.`,
    "lime",
  );

  // Agen Mitra langsung memeriksa ketersediaan untuk permintaan ini.
  const beforeIds = new Set(next.proposals.map((p) => p.id));
  next = jalankanAgenPadaState(next, { permintaanId: id, notify: true });
  const proposal = next.proposals.find(
    (p) => p.permintaanId === id && !beforeIds.has(p.id),
  );
  if (proposal) {
    next = pushMitraNotif(
      next,
      "Permintaan baru cocok dengan pasokan",
      `${id} · ${ensured.nama} ${formatKg(input.jumlah)} — rencana ${proposal.id} siap ditinjau.`,
      "amber",
    );
  } else {
    next = pushMitraNotif(
      next,
      `Permintaan ${ensured.nama} menunggu pasokan`,
      `${id} · ${ensured.nama} ${formatKg(input.jumlah)} Grade ${input.grade} — agen memantau listing petani.`,
      "amber",
    );
  }
  next = pushMitraNotif(
    next,
    `Permintaan baru dari ${PEMBELI_NAMA}`,
    `${id} · ${ensured.nama} ${formatKg(input.jumlah)} · Grade ${input.grade} · jadwal ${formatTanggal(input.jadwal)}.`,
    "grey",
  );
  commit(next);

  return {
    ...baru,
    komoditasBaru: ensured.baru,
    menungguPasokan: !proposal,
    komoditasNama: ensured.nama,
    proposalId: proposal?.id,
  };
}

export function cancelPermintaan(id: string) {
  const req = state.permintaan.find((p) => p.id === id);
  if (!req) return;
  let next: SharedState = {
    ...state,
    permintaan: state.permintaan.map((p) =>
      p.id === id ? { ...p, status: "CANCELLED" as PermintaanStatus } : p,
    ),
    proposals: state.proposals.map((p) =>
      p.permintaanId === id && p.status === "PENDING_APPROVAL"
        ? {
            ...p,
            status: "STALE" as ProposalStatus,
            diputuskan: new Date().toISOString(),
            alasanStatus: "Permintaan dibatalkan oleh Pembeli.",
          }
        : p,
    ),
  };
  next = pushPembeliNotif(
    next,
    `Permintaan ${id} dibatalkan`,
    "Permintaan tidak lagi menerima penawaran.",
    "red",
  );
  if (state.proposals.some((p) => p.permintaanId === id && p.status === "PENDING_APPROVAL")) {
    next = pushMitraNotif(
      next,
      `Permintaan ${id} dibatalkan`,
      "Rencana yang menunggu persetujuan otomatis kedaluwarsa.",
      "red",
    );
  }
  commit(next);
}

export function putuskanPenawaran(id: string, putusan: "APPROVED" | "REJECTED") {
  const target = state.penawaran.find((o) => o.id === id);
  let next: SharedState = {
    ...state,
    penawaran: state.penawaran.map((o) =>
      o.id === id ? { ...o, status: putusan } : o,
    ),
  };
  next = pushPembeliNotif(
    next,
    putusan === "APPROVED"
      ? `Penawaran ${id} disetujui`
      : `Penawaran ${id} ditolak`,
    putusan === "APPROVED"
      ? `Stok ${target?.jumlah ?? 0} kg dari ${target?.mitra ?? "Mitra"} sudah dikunci untukmu.`
      : `${target?.mitra ?? "Mitra"} akan menerima penolakanmu.`,
    putusan === "APPROVED" ? "lime" : "red",
  );
  commit(next);
}

export function cancelPesanan(id: string) {
  let next: SharedState = {
    ...state,
    pesanan: state.pesanan.map((o) =>
      o.id === id ? { ...o, status: "CANCELLED" as PesananStatus } : o,
    ),
  };
  next = pushPembeliNotif(
    next,
    `Pesanan ${id} dibatalkan`,
    "Barang belum keluar gudang — stok Mitra yang tadi ditahan sudah dilepas kembali.",
    "red",
  );
  commit(next);
}

export function verifikasiPesanan(id: string, catatan: string, foto: string) {
  let next: SharedState = {
    ...state,
    pesanan: state.pesanan.map((o) =>
      o.id === id
        ? {
            ...o,
            status: "COMPLETED" as PesananStatus,
            catatanTerima: catatan,
            fotoTerima: foto,
          }
        : o,
    ),
  };
  next = pushPembeliNotif(
    next,
    `Pesanan ${id} selesai`,
    "Penerimaan diverifikasi dengan foto dan catatan (COMPLETED).",
    "lime",
  );
  commit(next);
}

export function markPembeliNotifRead() {
  commit({
    ...state,
    notifikasiPembeli: state.notifikasiPembeli.map((n) => ({ ...n, unread: false })),
  });
}

/* ---------------------------------- Aksi Petani ---------------------------------- */

export interface ListingInput {
  komoditas: string;
  jumlahAwal: number;
  hargaPerKg: number;
  tanggalPanen: string;
  grade: "A" | "B";
  catatan: string;
  foto?: string;
}

export interface ListingBaru extends Listing {
  komoditasBaru: boolean;
  komoditasNama: string;
  proposalBaruId?: string;
}

export function createListing(input: ListingInput): ListingBaru {
  const ensured = ensureKomoditasInState(state, input.komoditas, "LISTING");
  let next = ensured.state;
  const id = `LST-${nextIdNumber(
    next.listings.map((l) => l.id),
    208,
  )}`;
  const baru: Listing = {
    id,
    petani: PETANI_NAMA,
    komoditas: ensured.kode,
    jumlahAwal: input.jumlahAwal,
    sisa: input.jumlahAwal,
    hargaPerKg: input.hargaPerKg,
    tanggalPanen: input.tanggalPanen,
    grade: input.grade,
    catatan: input.catatan,
    foto: input.foto,
    status: "ACTIVE",
    terikatKomitmen: false,
    dibuat: todayIso(),
  };
  next = { ...next, listings: [baru, ...next.listings] };
  next = pushPetaniNotif(
    next,
    `Listing ${id} dibuat`,
    `${ensured.nama} ${formatKg(input.jumlahAwal)} · ${formatRupiah(
      input.hargaPerKg,
    )}/kg — tampil untuk Mitra Niaga.`,
    "lime",
  );

  // Trigger agen Mitra: listing baru bisa mencocokkan permintaan yang menunggu pasokan.
  const beforeIds = new Set(next.proposals.map((p) => p.id));
  next = jalankanAgenPadaState(next, { notify: true });
  const proposalBaru = next.proposals.find(
    (p) =>
      !beforeIds.has(p.id) &&
      p.items.some((i) => i.listingId === id),
  );
  if (proposalBaru) {
    next = pushPetaniNotif(
      next,
      "Agen Mitra Niaga menemukan pasokanmu",
      `Listing ${id} (${ensured.nama}) masuk rencana ${proposalBaru.id} untuk permintaan ${proposalBaru.permintaanId} — menunggu persetujuan Mitra.`,
      "amber",
    );
  }
  commit(next);

  return {
    ...baru,
    komoditasBaru: ensured.baru,
    komoditasNama: ensured.nama,
    proposalBaruId: proposalBaru?.id,
  };
}

export function updateListing(
  id: string,
  patch: Partial<
    Pick<
      Listing,
      "jumlahAwal" | "sisa" | "hargaPerKg" | "tanggalPanen" | "catatan" | "foto"
    >
  >,
) {
  let next: SharedState = {
    ...state,
    listings: state.listings.map((l) => (l.id === id ? { ...l, ...patch } : l)),
  };
  // Supply berubah → agen meninjau ulang permintaan yang masih menunggu pasokan.
  next = jalankanAgenPadaState(next, { notify: true });
  commit(next);
}

export function withdrawListing(id: string) {
  const listing = state.listings.find((l) => l.id === id);
  let next: SharedState = {
    ...state,
    listings: state.listings.map((l) =>
      l.id === id ? { ...l, status: "WITHDRAWN" as ListingStatus } : l,
    ),
  };
  next = pushPetaniNotif(
    next,
    `Listing ${id} ditarik`,
    "Listing tidak lagi tampil untuk Mitra Niaga.",
    "red",
  );
  if (listing) {
    next = pushMitraNotif(
      next,
      `Listing ${id} ditarik petani`,
      `${listing.petani} menarik ${komoditasNama(next.komoditas, listing.komoditas)} ${formatKg(
        listing.sisa,
      )}. Rencana yang memakai listing ini akan gagal validasi saat disetujui.`,
      "amber",
    );
  }
  commit(next);
}

export function putuskanPenawaranMasuk(
  id: string,
  putusan: "APPROVED" | "REJECTED",
):
  | { ok: true }
  | { ok: false; error: string } {
  const p = state.penawaranMasuk.find((x) => x.id === id);
  if (!p) return { ok: false, error: "Penawaran tidak ditemukan." };

  if (putusan === "APPROVED") {
    const listing = state.listings.find((l) => l.id === p.listingId);
    if (!listing || listing.sisa < p.jumlah) {
      return { ok: false, error: "Sisa stok tidak mencukupi." };
    }
    const sisaBaru = listing.sisa - p.jumlah;
    const transaksi: Transaksi = {
      id: `TRX-${nextIdNumber(
        state.riwayat.map((t) => t.id),
        41,
      )}`,
      tanggal: todayIso(),
      mitra: p.mitra,
      komoditas: p.komoditas,
      jumlah: p.jumlah,
      nilai: p.total,
    };
    let next: SharedState = {
      ...state,
      penawaranMasuk: state.penawaranMasuk.map((x) =>
        x.id === id ? { ...x, status: "APPROVED" as PenawaranMasukStatus } : x,
      ),
      listings: state.listings.map((l) =>
        l.id === p.listingId
          ? {
              ...l,
              sisa: sisaBaru,
              status: sisaBaru === 0 ? ("SOLD_OUT" as ListingStatus) : l.status,
            }
          : l,
      ),
      riwayat: [transaksi, ...state.riwayat],
    };
    next = pushPetaniNotif(
      next,
      `Penawaran ${id} disetujui`,
      `${p.mitra} · ${formatKg(p.jumlah)} — sisa listing ${p.listingId} berkurang otomatis.`,
      "lime",
    );
    if (p.sumber === "AGEN") {
      next = pushMitraNotif(
        next,
        `Petani menyetujui penawaran ${id}`,
        `${p.mitra} · ${komoditasNama(next.komoditas, p.komoditas)} ${formatKg(
          p.jumlah,
        )} dari listing ${p.listingId} — lanjutkan penerimaan & QC.`,
        "lime",
      );
    }
    commit(next);
    return { ok: true };
  }

  let next: SharedState = {
    ...state,
    penawaranMasuk: state.penawaranMasuk.map((x) =>
      x.id === id ? { ...x, status: "REJECTED" as PenawaranMasukStatus } : x,
    ),
  };
  next = pushPetaniNotif(
    next,
    `Penawaran ${id} ditolak`,
    `${p.mitra} akan menerima penolakanmu.`,
    "red",
  );
  if (p.sumber === "AGEN") {
    next = pushMitraNotif(
      next,
      `Petani menolak penawaran ${id}`,
      `${komoditasNama(next.komoditas, p.komoditas)} ${formatKg(
        p.jumlah,
      )} dari listing ${p.listingId} tidak jadi — agen bisa mencari pasokan lain.`,
      "red",
    );
  }
  commit(next);
  return { ok: true };
}

export function markPetaniNotifRead() {
  commit({
    ...state,
    notifikasiPetani: state.notifikasiPetani.map((n) => ({ ...n, unread: false })),
  });
}

export function setPrefill(p: PrefillPrediksi) {
  commit({ ...state, prefill: p });
}

export function consumePrefill() {
  const p = state.prefill;
  if (p) commit({ ...state, prefill: null });
  return p;
}

export function clearPrefill() {
  commit({ ...state, prefill: null });
}

/* ---------------------------------- Aksi Mitra ---------------------------------- */

export interface HasilKeputusanProposal {
  ok: boolean;
  status: ProposalStatus;
  newProposalId?: string;
  alasan?: string;
}

/**
 * Mitra menyetujui / menolak rencana agen.
 * Saat menyetujui: validasi ulang stok, harga, dan permintaan.
 * Jika gagal → rencana menjadi STALE dan agen otomatis menyusun ulang
 * dari pasokan yang masih tersedia.
 */
export function prosesKeputusanProposal(
  id: string,
  keputusan: "APPROVE" | "REJECT",
): HasilKeputusanProposal {
  const prop = state.proposals.find((p) => p.id === id);
  if (!prop || prop.status !== "PENDING_APPROVAL") {
    return {
      ok: false,
      status: prop?.status ?? "STALE",
      alasan: "Rencana ini sudah tidak menunggu persetujuan.",
    };
  }

  if (keputusan === "REJECT") {
    let next: SharedState = {
      ...state,
      proposals: state.proposals.map((p) =>
        p.id === id
          ? {
              ...p,
              status: "REJECTED" as ProposalStatus,
              diputuskan: new Date().toISOString(),
              alasanStatus: "Ditolak Mitra.",
            }
          : p,
      ),
    };
    next = pushMitraNotif(
      next,
      `Rencana ${id} ditolak`,
      "Agen tidak mengeksekusi rencana ini. Kamu bisa meminta agen menyusun ulang.",
      "red",
    );
    commit(next);
    return { ok: true, status: "REJECTED" };
  }

  // Validasi ulang sebelum eksekusi.
  const req = state.permintaan.find((p) => p.id === prop.permintaanId);
  const alasanGagal: string[] = [];
  if (!req || req.status !== "OPEN") {
    alasanGagal.push("Permintaan sudah tidak terbuka.");
  }
  for (const item of prop.items) {
    const l = state.listings.find((x) => x.id === item.listingId);
    if (!l) {
      alasanGagal.push(`Listing ${item.listingId} tidak ditemukan.`);
      continue;
    }
    if (l.status !== "ACTIVE") {
      alasanGagal.push(
        `Listing ${l.id} sudah tidak aktif (${
          l.status === "WITHDRAWN" ? "ditarik petani" : "habis terjual"
        }).`,
      );
    } else {
      const tersedia = sisaTersediaListing(state, l, prop.id);
      if (tersedia < item.jumlah) {
        alasanGagal.push(
          `Sisa listing ${l.id} tinggal ${formatKg(tersedia)} (butuh ${formatKg(
            item.jumlah,
          )}).`,
        );
      }
    }
    if (l.hargaPerKg !== item.hargaPerKg) {
      alasanGagal.push(
        `Harga listing ${l.id} berubah menjadi ${formatRupiah(l.hargaPerKg)}/kg.`,
      );
    }
  }

  if (alasanGagal.length > 0) {
    const alasan = alasanGagal.join(" ");
    let next: SharedState = {
      ...state,
      proposals: state.proposals.map((p) =>
        p.id === id
          ? {
              ...p,
              status: "STALE" as ProposalStatus,
              diputuskan: new Date().toISOString(),
              alasanStatus: alasan,
            }
          : p,
      ),
    };
    next = pushMitraNotif(
      next,
      `Rencana ${id} gagal validasi`,
      `${alasan} Agen menyusun ulang rencana dari pasokan yang tersedia.`,
      "red",
    );
    next = jalankanAgenPadaState(next, { permintaanId: prop.permintaanId });
    const baru = next.proposals
      .filter(
        (p) =>
          p.permintaanId === prop.permintaanId &&
          p.status === "PENDING_APPROVAL",
      )
      .sort((a, b) => b.versi - a.versi)[0];
    if (baru) {
      next = pushMitraNotif(
        next,
        "Rencana baru siap ditinjau",
        `${baru.id} · versi ${baru.versi} untuk ${prop.permintaanId} setelah stok berubah.`,
        "amber",
      );
    }
    commit(next);
    return {
      ok: false,
      status: "STALE",
      newProposalId: baru?.id,
      alasan,
    };
  }

  // Lolos validasi → eksekusi: buat penawaran beli resmi ke Petani.
  const waktu = new Date().toISOString();
  let next: SharedState = {
    ...state,
    proposals: state.proposals.map((p) =>
      p.id === id
        ? { ...p, status: "EXECUTED" as ProposalStatus, diputuskan: waktu }
        : p,
    ),
  };
  const createdOffers: PenawaranMasuk[] = [];
  for (const item of prop.items) {
    const pmId = `PM-${nextIdNumber(
      next.penawaranMasuk.map((p) => p.id),
      311,
    )}`;
    const pm: PenawaranMasuk = {
      id: pmId,
      mitra: MITRA_NAMA,
      listingId: item.listingId,
      komoditas: item.komoditas,
      jumlah: item.jumlah,
      hargaPerKg: item.hargaPerKg,
      total: item.subtotal,
      tanggalPengajuan: todayIso(),
      status: "PENDING",
      sumber: "AGEN",
    };
    createdOffers.push(pm);
    next = {
      ...next,
      penawaranMasuk: [pm, ...next.penawaranMasuk],
      notifikasiPetani: pushNotifToList(
        next.notifikasiPetani,
        `Penawaran baru dari ${MITRA_NAMA}`,
        `${pmId} · ${komoditasNama(next.komoditas, item.komoditas)} ${formatKg(
          item.jumlah,
        )} · ${formatRupiah(item.hargaPerKg)}/kg — menunggu jawabanmu.`,
        "amber",
      ),
    };
  }
  next = pushMitraNotif(
    next,
    `Rencana ${id} disetujui`,
    `Penawaran beli dikirim ke ${[...new Set(prop.items.map((i) => i.petaniNama))].join(
      ", ",
    )}. Stok baru masuk setelah petani setuju dan lolos QC.`,
    "lime",
  );
  commit(next);
  return { ok: true, status: "EXECUTED" };
}

/** Mitra minta agen menyusun ulang rencana (mis. dari drawer "Ubah Rencana"). */
export function mintaSusunUlangProposal(
  id: string,
  catatan: string,
): { newProposalId?: string } {
  const prop = state.proposals.find((p) => p.id === id);
  if (!prop || prop.status !== "PENDING_APPROVAL") return {};
  let next: SharedState = {
    ...state,
    proposals: state.proposals.map((p) =>
      p.id === id
        ? {
            ...p,
            status: "REJECTED" as ProposalStatus,
            diputuskan: new Date().toISOString(),
            catatanMitra: catatan.trim() || undefined,
            alasanStatus: "Mitra meminta rencana disusun ulang.",
          }
        : p,
    ),
  };
  next = jalankanAgenPadaState(next, {
    permintaanId: prop.permintaanId,
    notify: false,
  });
  const baru = next.proposals
    .filter(
      (p) =>
        p.permintaanId === prop.permintaanId && p.status === "PENDING_APPROVAL",
    )
    .sort((a, b) => b.versi - a.versi)[0];
  if (baru) {
    next = pushMitraNotif(
      next,
      "Rencana baru disusun agen",
      `${baru.id} · versi ${baru.versi} untuk ${prop.permintaanId}${
        catatan.trim() ? ` · catatan: ${catatan.trim()}` : ""
      }.`,
      "amber",
    );
  }
  commit(next);
  return { newProposalId: baru?.id };
}

export function markMitraNotifRead() {
  commit({
    ...state,
    notifikasiMitra: state.notifikasiMitra.map((n) => ({ ...n, unread: false })),
  });
}
