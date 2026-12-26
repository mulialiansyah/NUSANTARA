"use client";

import {
  useSharedStore,
  markPembeliNotifRead,
  type Permintaan,
  type Pesanan,
  type Penawaran,
  type PillTone,
} from "./shared-store";

/**
 * Store data dashboard Pembeli (PRD 7.4 / 7.10.5).
 * Data demo kini memakai shared-store lintas role (PRD v1.7) sehingga
 * permintaan yang dibuat Pembeli langsung terlihat oleh agen Mitra Niaga.
 */

export type {
  PillTone,
  PermintaanStatus,
  PenawaranStatus,
  PembayaranStatus,
  PengirimanStatus,
  PesananStatus,
  Komoditas,
  Permintaan,
  Penawaran,
  Pesanan,
  Notifikasi,
  PermintaanInput,
  PermintaanBaru,
} from "./shared-store";

export {
  createPermintaan,
  cancelPermintaan,
  putuskanPenawaran,
  cancelPesanan,
  verifikasiPesanan,
  formatRupiah,
  formatKg,
  formatTanggal,
} from "./shared-store";

export const session = {
  nama: "PT Sumber Segar",
  peran: "Pembeli",
  inisial: "SS",
};

export function usePembeliStore() {
  const s = useSharedStore();
  return {
    permintaan: s.permintaan,
    penawaran: s.penawaran,
    pesanan: s.pesanan,
    notifikasi: s.notifikasiPembeli,
  };
}

/* ---------------------------------- Label & warna status ---------------------------------- */

interface StatusInfo {
  label: string;
  tone: PillTone;
}

/** Badge selalu berisi teks; warna hanya pendukung (PRD 7.10.8). */
export const statusMeta: Record<string, StatusInfo> = {
  // Permintaan Buyer
  OPEN: { label: "Terbuka", tone: "forest" },
  CANCELLED: { label: "Dibatalkan", tone: "red" },
  COMPLETED: { label: "Selesai", tone: "lime" },
  // Penawaran
  PENDING: { label: "Menunggu Jawaban", tone: "amber" },
  APPROVED: { label: "Disetujui", tone: "forest" },
  REJECTED: { label: "Ditolak", tone: "red" },
  // Pembayaran
  UNPAID: { label: "Belum Dibayar", tone: "amber" },
  PARTIAL: { label: "Bayar Sebagian", tone: "amber" },
  PAID: { label: "Lunas", tone: "lime" },
  // Pengiriman
  PROCESSING: { label: "Diproses", tone: "amber" },
  READY_TO_SHIP: { label: "Siap Dikirim", tone: "amber" },
  SHIPPED: { label: "Dalam Perjalanan", tone: "forest" },
  DELIVERED: { label: "Sampai", tone: "lime" },
  // Pesanan
  ACTIVE: { label: "Berjalan", tone: "forest" },
};

export function statusInfo(status: string): StatusInfo {
  return statusMeta[status] ?? { label: status, tone: "grey" };
}

/* ---------------------------------- Aturan aksi (PRD 7.4) ---------------------------------- */

/** Batalkan permintaan selama belum menjadi pesanan aktif. */
export function bisaBatalPermintaan(p: Permintaan) {
  return p.status === "OPEN";
}

/** Batalkan pesanan sebelum barang keluar gudang (reservasi dilepas). */
export function bisaBatalPesanan(o: Pesanan) {
  return (
    o.status === "ACTIVE" &&
    (o.pengiriman === "PROCESSING" || o.pengiriman === "READY_TO_SHIP")
  );
}

/** Verifikasi terima hanya untuk pesanan yang sudah sampai dan belum selesai. */
export function bisaVerifikasi(o: Pesanan) {
  return o.status === "ACTIVE" && o.pengiriman === "DELIVERED";
}

export function bisaPutuskanPenawaran(o: Penawaran) {
  return o.status === "PENDING";
}

export function markAllNotifRead() {
  markPembeliNotifRead();
}
