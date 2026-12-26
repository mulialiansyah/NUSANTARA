"use client";

import { useEffect, useState } from "react";

/**
 * State halaman bersama untuk semua dashboard (PRD 7.10.8):
 * memuat, siap, error, sesi berakhir (401), akses ditolak (403).
 *
 * Paksa lewat query `?state=error|401|403` untuk melihat state tersebut di demo.
 * Query dibaca di client agar halaman tetap bisa di-prerender tanpa Suspense.
 */
export type PageState = "loading" | "ready" | "error" | "401" | "403";

export function usePageState(): PageState {
  const [state, setState] = useState<PageState>("loading");

  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get("state");
    const timer = setTimeout(() => {
      if (forced === "error" || forced === "401" || forced === "403") {
        setState(forced);
      } else {
        setState("ready");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return state;
}
