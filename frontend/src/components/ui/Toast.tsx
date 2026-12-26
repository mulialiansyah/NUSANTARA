"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, X, XCircle } from "lucide-react";

/**
 * Toast notifikasi hasil aksi — kartu putih di pojok kanan bawah dengan
 * progress bar (gaya referensi "success notification"): selama progress
 * belum habis kartu masih bisa dibatalkan lewat tombol tutup; durasi habis
 * = progress habis = kartu tertutup.
 */
type ToastTone = "success" | "danger" | "info";

const meta: Record<
  ToastTone,
  {
    Icon: typeof CheckCircle2;
    icon: string;
    bar: string;
    judul: string;
  }
> = {
  success: {
    Icon: CheckCircle2,
    icon: "text-[#3ECB6F]",
    bar: "bg-[#3ECB6F]",
    judul: "Berhasil",
  },
  danger: {
    Icon: XCircle,
    icon: "text-[#E5484D]",
    bar: "bg-[#E5484D]",
    judul: "Gagal",
  },
  info: {
    Icon: AlertTriangle,
    icon: "text-[#F5A524]",
    bar: "bg-[#F5A524]",
    judul: "Perhatian",
  },
};

export function Toast({
  tone,
  children,
  onClose,
  duration,
  title,
}: {
  tone: ToastTone;
  children: React.ReactNode;
  onClose: () => void;
  /** ms; default: 2600 (success/info) dan 4000 (danger) */
  duration?: number;
  /** Judul kartu; default per tone: Berhasil / Gagal / Perhatian */
  title?: string;
}) {
  const [closing, setClosing] = useState(false);
  const [paused, setPaused] = useState(false);
  const durasi = useRef(duration ?? (tone === "danger" ? 4000 : 2600));
  const ditutupRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const { Icon, icon, bar, judul } = meta[tone];

  function tutup() {
    if (ditutupRef.current) return;
    ditutupRef.current = true;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setClosing(true);
    window.setTimeout(onClose, 240);
  }

  useEffect(() => {
    // Animasi mati (prefers-reduced-motion): pakai timer supaya tetap hilang sendiri.
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      timerRef.current = window.setTimeout(tutup, durasi.current);
    }
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      aria-live={tone === "danger" ? "assertive" : "polite"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`pointer-events-auto fixed bottom-4 right-4 z-[60] w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-[18px] border border-[#E5E5E5] bg-[#FDFDFD] shadow-[0_14px_36px_rgba(22,33,26,0.14)] ${
        closing ? "animate-toast-out" : "animate-toast-in"
      }`}
    >
      <div className="flex items-start gap-2.5 px-4 pt-3.5 pb-4">
        <Icon
          aria-hidden="true"
          strokeWidth={2.5}
          className={`mt-[1px] h-5 w-5 shrink-0 ${icon}`}
        />
        <div className="min-w-0 flex-1">
          <p className="font-sans text-[13px] leading-[18px] font-extrabold text-[#1F1F1F]">
            {title ?? judul}
          </p>
          <p className="mt-0.5 font-sans text-[12.5px] leading-[18px] text-[#707070]">
            {children}
          </p>
        </div>
        <button
          type="button"
          aria-label="Batalkan notifikasi"
          onClick={tutup}
          className="-mt-0.5 -mr-1.5 shrink-0 cursor-pointer rounded-full p-1.5 text-[#979797] transition-colors hover:bg-[#F2F2F2] hover:text-[#1F1F1F]"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      {/* Progress: habis = notifikasi tertutup; hover = progress berhenti */}
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E5E5E5]" aria-hidden="true">
        <div
          className={`h-full w-full origin-left animate-toast-progress ${bar} ${
            paused ? "[animation-play-state:paused]" : ""
          }`}
          style={{ animationDuration: `${durasi.current}ms` }}
          onAnimationEnd={tutup}
        />
      </div>
    </div>
  );
}
