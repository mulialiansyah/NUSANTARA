import { redirect } from "next/navigation";

/**
 * Rencana gagal validasi kini digabung ke tab "Gagal Validasi" di halaman
 * Persetujuan (/mitra/proposal). Halaman lama diarahkan ke sana.
 */
export default function MitraSusunUlangPage() {
  redirect("/mitra/proposal?tab=STALE");
}
