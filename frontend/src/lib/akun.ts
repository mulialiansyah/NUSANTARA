"use client";

import { useSyncExternalStore } from "react";

/**
 * Profil akun + preferensi lokal untuk panel Akun (Profil / Pengaturan / Bantuan).
 * Masih mock: disimpan di localStorage agar perubahan terasa nyata di demo,
 * belum terhubung ke backend.
 */

export type RoleAkun = "mitra" | "pembeli" | "petani" | "admin";

export interface ProfilAkun {
  nama: string;
  email: string;
  telepon: string;
  alamat: string;
}

export interface PreferensiAkun {
  bahasa: "id";
  formatTanggal: "panjang" | "iso";
  tampilkanDemo: boolean;
  notifikasi: {
    penawaranBaru: boolean;
    penawaranDijawab: boolean;
    statusPesanan: boolean;
    pengingatJadwal: boolean;
    ringkasanAi: boolean;
    kanalEmail: boolean;
    kanalWhatsapp: boolean;
  };
}

export interface AkunState {
  profil: Record<RoleAkun, ProfilAkun>;
  preferensi: PreferensiAkun;
}

export const AKUN_DEFAULT: AkunState = {
  profil: {
    mitra: {
      nama: "PT Sumber Niaga",
      email: "mitra@sumberniaga.id",
      telepon: "0812-3456-7890",
      alamat: "Jl. Industri Raya No. 12, Bekasi, Jawa Barat",
    },
    pembeli: {
      nama: "PT Sumber Segar",
      email: "pembeli@sumbersegar.id",
      telepon: "0813-2222-3344",
      alamat: "Gudang Segar, Jakarta Selatan",
    },
    petani: {
      nama: "Pak Surya",
      email: "surya.kebun@gmail.com",
      telepon: "0857-1122-3344",
      alamat: "Kebun Surya, Lembang, Bandung Barat",
    },
    admin: {
      nama: "Admin NUSANTARA",
      email: "admin@nusantara.id",
      telepon: "0811-0000-1111",
      alamat: "Kantor Pusat NUSANTARA, Jakarta",
    },
  },
  preferensi: {
    bahasa: "id",
    formatTanggal: "panjang",
    tampilkanDemo: true,
    notifikasi: {
      penawaranBaru: true,
      penawaranDijawab: true,
      statusPesanan: true,
      pengingatJadwal: true,
      ringkasanAi: true,
      kanalEmail: true,
      kanalWhatsapp: false,
    },
  },
};

export const PERAN_LABEL: Record<RoleAkun, string> = {
  mitra: "Mitra Niaga",
  pembeli: "Pembeli",
  petani: "Petani",
  admin: "Admin",
};

export const INISIAL_AKUN: Record<RoleAkun, string> = {
  mitra: "MN",
  pembeli: "SS",
  petani: "PS",
  admin: "AD",
};

const STORAGE_KEY = "nusantara-akun-v1";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function bacaStorage(): AkunState | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AkunState>;
    return {
      profil: { ...AKUN_DEFAULT.profil, ...(parsed.profil ?? {}) },
      preferensi: {
        ...AKUN_DEFAULT.preferensi,
        ...(parsed.preferensi ?? {}),
        notifikasi: {
          ...AKUN_DEFAULT.preferensi.notifikasi,
          ...(parsed.preferensi?.notifikasi ?? {}),
        },
      },
    };
  } catch {
    return null;
  }
}

function initState(): AkunState {
  return bacaStorage() ?? AKUN_DEFAULT;
}

let state: AkunState = initState();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return;
    state = bacaStorage() ?? AKUN_DEFAULT;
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
  return AKUN_DEFAULT;
}

function commit(next: AkunState) {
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

export function useAkunStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function simpanProfil(role: RoleAkun, patch: Partial<ProfilAkun>) {
  commit({
    ...state,
    profil: {
      ...state.profil,
      [role]: { ...state.profil[role], ...patch },
    },
  });
}

export function ubahPreferensi(patch: Partial<Omit<PreferensiAkun, "notifikasi">>) {
  commit({
    ...state,
    preferensi: { ...state.preferensi, ...patch },
  });
}

export function ubahNotifikasi(patch: Partial<PreferensiAkun["notifikasi"]>) {
  commit({
    ...state,
    preferensi: {
      ...state.preferensi,
      notifikasi: { ...state.preferensi.notifikasi, ...patch },
    },
  });
}
