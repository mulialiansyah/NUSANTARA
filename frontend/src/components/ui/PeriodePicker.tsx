"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

export type PeriodeKey =
  | "SEMUA"
  | "HARI_INI"
  | "KEMARIN"
  | "7_HARI"
  | "30_HARI"
  | "BULAN_INI"
  | "BULAN_LALU"
  | "KUSTOM";

export interface PeriodeValue {
  jenis: PeriodeKey;
  /** ISO yyyy-mm-dd, inklusif */
  dari?: string;
  /** ISO yyyy-mm-dd, inklusif */
  sampai?: string;
}

export const PRESET_PERIODE: { key: Exclude<PeriodeKey, "KUSTOM">; label: string }[] = [
  { key: "SEMUA", label: "Semua periode" },
  { key: "HARI_INI", label: "Hari ini" },
  { key: "KEMARIN", label: "Kemarin" },
  { key: "7_HARI", label: "7 hari terakhir" },
  { key: "30_HARI", label: "30 hari terakhir" },
  { key: "BULAN_INI", label: "Bulan ini" },
  { key: "BULAN_LALU", label: "Bulan lalu" },
];

const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const BULAN_PENDEK = [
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

/** Hari mulai Senin */
const HARI_HEADER = ["S", "S", "R", "K", "J", "S", "M"];

function isoDariDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const t = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${t}`;
}

function tambahHari(d: Date, n: number): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + n);
  return x;
}

function tambahBulan(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

function formatTanggalPendek(iso?: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${BULAN_PENDEK[m - 1]} ${y}`;
}

/** Rentang tanggal (ISO, inklusif) untuk sebuah nilai periode. */
export function rentangPeriode(
  v: PeriodeValue,
  acuan: Date = new Date(),
): { dari?: string; sampai?: string } {
  const hariIni = new Date(acuan.getFullYear(), acuan.getMonth(), acuan.getDate());
  switch (v.jenis) {
    case "SEMUA":
      return {};
    case "HARI_INI": {
      const s = isoDariDate(hariIni);
      return { dari: s, sampai: s };
    }
    case "KEMARIN": {
      const s = isoDariDate(tambahHari(hariIni, -1));
      return { dari: s, sampai: s };
    }
    case "7_HARI":
      return {
        dari: isoDariDate(tambahHari(hariIni, -6)),
        sampai: isoDariDate(hariIni),
      };
    case "30_HARI":
      return {
        dari: isoDariDate(tambahHari(hariIni, -29)),
        sampai: isoDariDate(hariIni),
      };
    case "BULAN_INI":
      return {
        dari: isoDariDate(new Date(hariIni.getFullYear(), hariIni.getMonth(), 1)),
        sampai: isoDariDate(hariIni),
      };
    case "BULAN_LALU":
      return {
        dari: isoDariDate(new Date(hariIni.getFullYear(), hariIni.getMonth() - 1, 1)),
        sampai: isoDariDate(new Date(hariIni.getFullYear(), hariIni.getMonth(), 0)),
      };
    case "KUSTOM": {
      let { dari, sampai } = v;
      if (dari && sampai && dari > sampai) [dari, sampai] = [sampai, dari];
      return { dari, sampai };
    }
  }
}

function KalenderBulan({
  bulan,
  draftDari,
  draftSampai,
  hariIniIso,
  onPick,
}: {
  bulan: Date;
  draftDari?: string;
  draftSampai?: string;
  hariIniIso: string;
  onPick: (iso: string) => void;
}) {
  const tahun = bulan.getFullYear();
  const bln = bulan.getMonth();
  const jumlahHari = new Date(tahun, bln + 1, 0).getDate();
  const offset = (new Date(tahun, bln, 1).getDay() + 6) % 7; // mulai Senin

  const sel: (Date | null)[] = [];
  for (let i = 0; i < offset; i += 1) sel.push(null);
  for (let d = 1; d <= jumlahHari; d += 1) sel.push(new Date(tahun, bln, d));
  while (sel.length % 7 !== 0) sel.push(null);

  return (
    <div className="min-w-0 flex-1">
      <div className="grid grid-cols-7">
        {HARI_HEADER.map((h, i) => (
          <span
            key={`${h}-${i}`}
            className="flex h-7 items-center justify-center font-sans text-[10.5px] font-semibold text-[#9A9A9A]"
          >
            {h}
          </span>
        ))}
      </div>
      <div className="mt-0.5 grid grid-cols-7 justify-items-center gap-y-0.5">
        {sel.map((d, i) => {
          if (!d) return <span key={`kosong-${i}`} className="h-8 w-8" />;
          const iso = isoDariDate(d);
          const nonaktif = iso > hariIniIso;
          const awal = iso === draftDari;
          const akhir = iso === draftSampai;
          const diRentang =
            !!draftDari && !!draftSampai && iso > draftDari && iso < draftSampai;
          const hariIni = iso === hariIniIso;
          const kelas = nonaktif
            ? "cursor-not-allowed text-[#C9C9C9]"
            : awal || akhir
              ? "cursor-pointer bg-[#203320] font-bold text-white"
              : diRentang
                ? "cursor-pointer bg-[#EEF3E4] font-semibold text-[#203320]"
                : `cursor-pointer font-semibold text-[#203320] hover:bg-[#F1F1EF] ${
                    hariIni ? "ring-1 ring-[#203320]/35 ring-inset" : ""
                  }`;
          return (
            <button
              key={iso}
              type="button"
              disabled={nonaktif}
              aria-label={formatTanggalPendek(iso)}
              aria-pressed={awal || akhir}
              onClick={() => onPick(iso)}
              className={`flex h-8 w-8 items-center justify-center rounded-full font-sans text-[12px] transition-colors ${kelas}`}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PeriodePicker({
  value,
  onChange,
}: {
  value: PeriodeValue;
  onChange: (v: PeriodeValue) => void;
}) {
  const [open, setOpen] = useState(false);
  const [kustom, setKustom] = useState(false);
  const [bulanKiri, setBulanKiri] = useState<Date | null>(null);
  const [draftDari, setDraftDari] = useState<string | undefined>(undefined);
  const [draftSampai, setDraftSampai] = useState<string | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement>(null);

  const label =
    value.jenis === "KUSTOM"
      ? `${formatTanggalPendek(value.dari)} – ${formatTanggalPendek(value.sampai)}`
      : (PRESET_PERIODE.find((p) => p.key === value.jenis)?.label ?? "Semua periode");

  function buka() {
    if (!open) {
      const now = new Date();
      setKustom(value.jenis === "KUSTOM");
      setDraftDari(value.dari);
      setDraftSampai(value.sampai);
      setBulanKiri(
        (b) =>
          b ??
          new Date(
            now.getFullYear(),
            now.getMonth() - (window.innerWidth >= 640 ? 1 : 0),
            1,
          ),
      );
    }
    setOpen((o) => !o);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const hariIniIso = isoDariDate(new Date());
  const bulanIni = new Date();
  const awalBulanIni = new Date(bulanIni.getFullYear(), bulanIni.getMonth(), 1);

  function pilihHari(iso: string) {
    if (iso > hariIniIso) return;
    setKustom(true);
    if (!draftDari || draftSampai) {
      setDraftDari(iso);
      setDraftSampai(undefined);
      return;
    }
    let a = draftDari;
    let b = iso;
    if (b < a) [a, b] = [b, a];
    setDraftDari(a);
    setDraftSampai(b);
    onChange({ jenis: "KUSTOM", dari: a, sampai: b });
    setOpen(false);
  }

  function pilihPreset(key: PeriodeValue["jenis"]) {
    onChange({ jenis: key });
    setKustom(false);
    setOpen(false);
  }

  const kiri = bulanKiri ?? awalBulanIni;
  const kanan = tambahBulan(kiri, 1);
  const bisaMaju = kiri < awalBulanIni;
  const kustomAktif = kustom || value.jenis === "KUSTOM";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Filter periode: ${label}`}
        onClick={buka}
        className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#E3E3E3] bg-white px-3.5 font-sans text-[13px] font-semibold text-[#203320] transition-colors hover:bg-[#F6F6F6]"
      >
        <span className="whitespace-nowrap">{label}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-[#696969] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Pilih periode"
          className={`absolute top-[calc(100%+8px)] left-0 z-40 overflow-hidden rounded-[16px] border border-[#E5E5E5] bg-white shadow-[0_18px_48px_rgba(22,33,26,0.18)] ${
            kustom
              ? "w-[min(340px,calc(100vw-92px))] sm:w-[560px]"
              : "w-[min(240px,calc(100vw-92px))] sm:w-[172px]"
          }`}
        >
          <div className="flex flex-col sm:flex-row">
            {/* Daftar preset */}
            <div
              role="listbox"
              aria-label="Pilihan periode"
              className={`flex-col gap-0.5 p-2 sm:flex sm:w-[172px] ${
                kustom ? "hidden sm:flex sm:border-r sm:border-[#F0F0F0]" : "flex"
              }`}
            >
              {PRESET_PERIODE.map((p) => {
                const aktif = !kustom && value.jenis === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    role="option"
                    aria-selected={aktif}
                    onClick={() => pilihPreset(p.key)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left font-sans text-[12.5px] transition-colors ${
                      aktif
                        ? "bg-[#F1F4EA] font-bold text-[#203320]"
                        : "text-[#3A3A3A] hover:bg-[#F6F6F4]"
                    }`}
                  >
                    <span className="whitespace-nowrap">{p.label}</span>
                    {aktif && (
                      <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#203320]" />
                    )}
                  </button>
                );
              })}
              <button
                type="button"
                role="option"
                aria-selected={kustomAktif}
                onClick={() => setKustom(true)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left font-sans text-[12.5px] transition-colors ${
                  kustomAktif
                    ? "bg-[#F1F4EA] font-bold text-[#203320]"
                    : "text-[#3A3A3A] hover:bg-[#F6F6F4]"
                }`}
              >
                <span className="whitespace-nowrap">Kustom</span>
                {kustomAktif && (
                  <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#203320]" />
                )}
              </button>
            </div>

            {/* Kalender rentang — hanya tampil saat Kustom aktif */}
            <div className={`min-w-0 flex-1 p-3 ${kustom ? "block" : "hidden"}`}>
              {kustom && (
                <button
                  type="button"
                  onClick={() => setKustom(false)}
                  className="mb-1.5 cursor-pointer rounded-[10px] px-2 py-1 text-left font-sans text-[11.5px] font-semibold text-[#696969] transition-colors hover:bg-[#F6F6F4] sm:hidden"
                >
                  ‹ Kembali ke preset
                </button>
              )}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Bulan sebelumnya"
                  onClick={() => setBulanKiri(tambahBulan(kiri, -1))}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320]"
                >
                  <ChevronLeft aria-hidden="true" className="h-4 w-4" />
                </button>
                <div className="flex min-w-0 flex-1 justify-around gap-2">
                  <span className="font-sans text-[12.5px] font-bold whitespace-nowrap text-[#203320]">
                    {NAMA_BULAN[kiri.getMonth()]} {kiri.getFullYear()}
                  </span>
                  <span className="hidden font-sans text-[12.5px] font-bold whitespace-nowrap text-[#203320] sm:inline">
                    {NAMA_BULAN[kanan.getMonth()]} {kanan.getFullYear()}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Bulan berikutnya"
                  disabled={!bisaMaju}
                  onClick={() => setBulanKiri(tambahBulan(kiri, 1))}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320] disabled:cursor-not-allowed disabled:text-[#D5D5D5] disabled:hover:bg-transparent"
                >
                  <ChevronRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2 flex gap-4">
                <KalenderBulan
                  bulan={kiri}
                  draftDari={draftDari}
                  draftSampai={draftSampai}
                  hariIniIso={hariIniIso}
                  onPick={pilihHari}
                />
                <div className="hidden min-w-0 flex-1 sm:block">
                  <KalenderBulan
                    bulan={kanan}
                    draftDari={draftDari}
                    draftSampai={draftSampai}
                    hariIniIso={hariIniIso}
                    onPick={pilihHari}
                  />
                </div>
              </div>

              <p className="mt-2 font-sans text-[11px] leading-[15px] text-[#9A9A9A]">
                {draftDari && !draftSampai
                  ? "Pilih tanggal akhir rentang."
                  : "Pilih tanggal awal lalu tanggal akhir."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
