"use client";

import {
  useSharedStore,
  markPetaniNotifRead,
  formatKg,
  type Listing,
  type PenawaranMasuk,
  type PillTone,
} from "./shared-store";

/**
 * Store data dashboard Petani (PRD 7.4 / 7.10.3).
 * Data demo kini memakai shared-store lintas role (PRD v1.7): listing baru
 * otomatis memicu agen Mitra Niaga untuk mencocokkan permintaan Pembeli.
 */

export type {
  PillTone,
  ListingStatus,
  PenawaranMasukStatus,
  Komoditas,
  Listing,
  PenawaranMasuk,
  Transaksi,
  Notifikasi,
  PrefillPrediksi,
  ListingInput,
  ListingBaru,
  HasilKeputusanProposal,
} from "./shared-store";

export {
  createListing,
  updateListing,
  withdrawListing,
  putuskanPenawaranMasuk,
  setPrefill,
  consumePrefill,
  clearPrefill,
  formatRupiah,
  formatKg,
  formatTanggal,
} from "./shared-store";

export const session = {
  nama: "Pak Surya",
  peran: "Petani",
  inisial: "PS",
};

export function usePetaniStore() {
  const s = useSharedStore();
  return {
    listings: s.listings,
    penawaranMasuk: s.penawaranMasuk,
    riwayat: s.riwayat,
    notifikasi: s.notifikasiPetani,
    prefill: s.prefill,
  };
}

/* ---------------------------------- Label & warna status ---------------------------------- */

interface StatusInfo {
  label: string;
  tone: PillTone;
}

/** Badge selalu berisi teks; warna hanya pendukung (PRD 7.10.8). */
export const statusMeta: Record<string, StatusInfo> = {
  // Listing panen
  ACTIVE: { label: "Aktif", tone: "forest" },
  WITHDRAWN: { label: "Ditarik", tone: "red" },
  SOLD_OUT: { label: "Habis Terjual", tone: "lime" },
  // Penawaran masuk
  PENDING: { label: "Menunggu Jawaban", tone: "amber" },
  APPROVED: { label: "Disetujui", tone: "forest" },
  REJECTED: { label: "Ditolak", tone: "red" },
};

export function statusInfo(status: string): StatusInfo {
  return statusMeta[status] ?? { label: status, tone: "grey" };
}

/* ---------------------------------- Aturan aksi (PRD 7.4 / 7.10.3) ---------------------------------- */

/** Edit dan tarik hanya untuk porsi yang belum terikat komitmen dan belum habis. */
export function bisaUbahListing(l: Listing) {
  return l.status === "ACTIVE" && !l.terikatKomitmen && l.sisa > 0;
}

export function bisaTarikListing(l: Listing) {
  return bisaUbahListing(l);
}

export function bisaPutuskanPenawaran(p: PenawaranMasuk, listings: Listing[]) {
  if (p.status !== "PENDING") return false;
  const listing = listings.find((l) => l.id === p.listingId);
  // Penawaran melebihi sisa stok tidak bisa disetujui
  return Boolean(listing && listing.status === "ACTIVE" && listing.sisa >= p.jumlah);
}

export function alasanTidakBisaPutuskan(
  p: PenawaranMasuk,
  listings: Listing[],
): string | null {
  if (p.status !== "PENDING") return null;
  const listing = listings.find((l) => l.id === p.listingId);
  if (!listing) return "Listing terkait tidak ditemukan.";
  if (listing.status !== "ACTIVE") return "Listing sudah tidak aktif.";
  if (listing.sisa < p.jumlah)
    return `Sisa stok ${formatKg(listing.sisa)} kurang dari jumlah penawaran ${formatKg(p.jumlah)}.`;
  return null;
}

export function markAllNotifRead() {
  markPetaniNotifRead();
}
