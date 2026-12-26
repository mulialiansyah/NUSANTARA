import { NextResponse } from "next/server";

/**
 * Pemeriksaan foto AI untuk verifikasi asal foto QC (PRD 7.11 / T-10).
 *
 * Provider API deteksi foto AI, versi, dan API key belum diputuskan
 * (keputusan terbuka no. 18), jadi endpoint ini masih balas 503.
 * Kunci API hanya boleh dibaca di sini, tidak pernah di browser.
 *
 * Kontrak respons ketika provider sudah terpasang:
 *   { "ai": boolean, "score"?: number, "available": true }
 */
export async function POST() {
  return NextResponse.json(
    {
      ai: false,
      available: false,
      reason: "Provider deteksi foto AI belum dikonfigurasi",
    },
    { status: 503 },
  );
}
