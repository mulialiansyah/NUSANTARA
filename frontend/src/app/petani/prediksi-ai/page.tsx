"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  ChevronDown,
  CloudSun,
  Loader,
  Sparkles,
  Sprout,
  TrendingUp,
} from "lucide-react";
import { usePageState } from "@/lib/page-state";
import { useSharedStore } from "@/lib/shared-store";
import { useAkunStore } from "@/lib/akun";
import { formatRupiah, setPrefill } from "@/lib/petani-store";
import {
  Card,
  CardHead,
  EstimationCard,
  PageGate,
  PriButton,
  SimulasiBadge,
} from "@/components/petani-v2/ui";

/** Mode demo: memilih hasil yang dirender (normal / fallback / error). */
type DemoMode = "normal" | "fallback" | "error";
type AgentState = "idle" | "running" | "results" | "fallback" | "error";

const STEPS = [
  "Membaca umur tanaman dan konfigurasi komoditas...",
  "Memanggil empat tool secara paralel...",
  "Menyusun rentang estimasi dan sumber data...",
  "Menjelaskan ringkasan dengan LLM...",
];

export default function PrediksiAI() {
  const pageState = usePageState();
  const router = useRouter();
  const { komoditas: masterKomoditas } = useSharedStore();
  const { preferensi } = useAkunStore();

  const [komoditas, setKomoditas] = useState("TOMAT");
  const [umur, setUmur] = useState("60");
  const [state, setState] = useState<AgentState>("idle");
  const [demo, setDemo] = useState<DemoMode>("normal");
  const [step, setStep] = useState(0);
  const [runAt, setRunAt] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function jalankan() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setState("running");
    setStep(0);
    setApplied(false);
    setRunAt(
      new Date().toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    );

    // Simulasi progres langkah agen
    STEPS.forEach((_, i) => {
      timers.current.push(
        window.setTimeout(() => setStep(i), i * 550),
      );
    });

    timers.current.push(
      window.setTimeout(() => {
        if (demo === "error") setState("error");
        else if (demo === "fallback") setState("fallback");
        else setState("results");
      }, STEPS.length * 550 + 400),
    );
  }

  function terapkan() {
    // Aksi persetujuan eksplisit petani — agen tidak mengubah data (PRD 7.2)
    setPrefill({ tanggalPanen: "2026-12-27", hargaPerKg: 13_000 });
    setApplied(true);
    window.setTimeout(() => router.push("/petani/panen"), 500);
  }

  const hasResult = state === "results" || state === "fallback";
  const namaKomoditas =
    masterKomoditas.find((k) => k.kode === komoditas)?.nama ?? komoditas;

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {/* ------------------------------ Input agen ------------------------------ */}
        <Card>
          <CardHead
            icon={Sprout}
            title="Data Kebun"
            sub="Pilih komoditas dan umur tanaman, lalu tekan Prediksi Panen dan Harga."
            right={<SimulasiBadge />}
          />

          {/* Baris form: grid rapi — 2 field + tombol aksi */}
          <div className="mt-4 grid gap-3 sm:grid-cols-[180px_260px_auto] sm:items-end">
            <div>
              <label
                htmlFor="pred-komoditas"
                className="font-sans text-[12px] font-semibold text-[#203320]"
              >
                Komoditas
              </label>
              <div className="relative mt-1.5">
                <select
                  id="pred-komoditas"
                  value={komoditas}
                  onChange={(e) => setKomoditas(e.target.value)}
                  className="w-full cursor-pointer appearance-none rounded-xl border border-[#E3E3E3] bg-[#FBFBFB] py-3 pr-9 pl-3.5 font-sans text-[13px] text-[#203320] focus:border-[#203320] focus:bg-white focus:outline-none"
                >
                  {masterKomoditas.map((k) => (
                    <option key={k.kode} value={k.kode}>
                      {k.nama}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#696969]"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="pred-umur"
                className="font-sans text-[12px] font-semibold text-[#203320]"
              >
                Umur tanaman
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#E3E3E3] bg-[#FBFBFB] px-3.5 focus-within:border-[#203320] focus-within:bg-white">
                <input
                  id="pred-umur"
                  type="number"
                  min={0}
                  value={umur}
                  onChange={(e) => setUmur(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent py-3 font-sans text-[13px] text-[#203320] focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <span className="shrink-0 font-sans text-[12px] text-[#696969]">
                  hari sejak tanam
                </span>
              </div>
            </div>

            <div className="w-full sm:w-auto [&>button]:w-full sm:[&>button]:w-auto">
              <PriButton onClick={jalankan} disabled={state === "running"}>
                {state === "running" ? (
                  <>
                    <Loader aria-hidden="true" className="h-4 w-4 animate-spin" />
                    Agen berjalan...
                  </>
                ) : (
                  <>
                    <Sparkles aria-hidden="true" className="h-4 w-4" />
                    Prediksi Panen dan Harga
                  </>
                )}
              </PriButton>
            </div>
          </div>

          {/* Sakelar demo (dev): pilih state hasil yang dirender */}
          {preferensi.tampilkanDemo && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#ECECE7] pt-3">
              <p className="font-sans text-[11.5px] leading-[16px] text-[#9A9A9A]">
                Mode demo hanya untuk pratinjau tampilan hasil agen — tidak
                mempengaruhi data.
              </p>
              <div className="flex items-center gap-2">
                <span className="font-sans text-[11px] font-semibold text-[#696969]">
                  Mode demo
                </span>
                <select
                  aria-label="Mode demo hasil agen"
                  value={demo}
                  onChange={(e) => setDemo(e.target.value as DemoMode)}
                  className="cursor-pointer rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11.5px] font-semibold text-[#203320] focus:border-[#203320] focus:outline-none"
                >
                  <option value="normal">Hasil normal</option>
                  <option value="fallback">Mode fallback</option>
                  <option value="error">Galat agen</option>
                </select>
              </div>
            </div>
          )}

          {/* Progres berjalan */}
          {state === "running" && (
            <div className="mt-4 rounded-[14px] border border-[#ECECE7] bg-[#F7F7F4] px-4 py-3.5">
              <div className="flex items-center gap-2.5 font-sans text-[12.5px] font-semibold text-[#203320]">
                <Loader aria-hidden="true" className="h-4 w-4 animate-spin text-[#3E7A2E]" />
                {STEPS[step]}
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#E3E3E3]">
                <div
                  className="h-full rounded-full bg-[#84B547] transition-[width] duration-300"
                  style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Galat agen */}
          {state === "error" && (
            <div
              role="alert"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#F3C6C6] bg-[#FDF0F0] px-4 py-3.5"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B3261E]"
                />
                <div>
                  <p className="font-sans text-[13px] font-bold text-[#9B1C1C]">
                    Agen gagal memberi hasil
                  </p>
                  <p className="mt-0.5 font-sans text-[12px] leading-[17px] text-[#9B1C1C]/85">
                    Koneksi ke penyedia model terputus. Tidak ada estimasi yang
                    ditampilkan — kamu tetap bisa mengisi form panen manual.
                  </p>
                </div>
              </div>
              <PriButton variant="white" onClick={jalankan}>
                Coba lagi
              </PriButton>
            </div>
          )}

          {/* Idle */}
          {state === "idle" && (
            <div className="mt-4 flex flex-col items-center gap-1.5 rounded-[14px] border border-dashed border-[#E3E3E3] px-4 py-5 text-center">
              <Sparkles aria-hidden="true" className="h-4 w-4 text-[#9A9A9A]" />
              <p className="font-sans text-[12.5px] text-[#9A9A9A]">
                Belum ada prediksi. Tekan{" "}
                <strong className="text-[#696969]">Prediksi Panen dan Harga</strong>{" "}
                untuk menjalankan agen.
              </p>
            </div>
          )}
        </Card>

        {/* ------------------------------ Hasil ------------------------------ */}
        {hasResult && (
          <>
            {state === "fallback" && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-[14px] border border-[#F0DCA8] bg-[#FEF8E8] px-4 py-3 font-sans text-[12.5px] leading-[18px] text-[#92400E]"
              >
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Mode fallback.</strong> Model bahasa tidak tersedia, jadi
                  ringkasan disusun secara deterministik dari keluaran tool. Angka
                  estimasi tetap sahih dari tool, hanya penjelasannya yang sederhana.
                </span>
              </div>
            )}

            {/* 2 kartu estimasi (PRD 7.9: rentang + label Estimasi) */}
            <div className="grid gap-3 lg:grid-cols-2">
              <EstimationCard
                accent
                title="Waktu Panen Optimal"
                range="25 – 29 Des 2026"
                note={`Umur tanaman ${umur} hari · ${namaKomoditas} · rentang siklus panen dari konfigurasi komoditas.`}
                footer={
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 font-sans text-[11px] text-white/85">
                    <CalendarRange aria-hidden="true" className="h-3.5 w-3.5" />
                    3 – 7 hari lagi
                  </span>
                }
              />
              <EstimationCard
                title="Estimasi Harga Pasar"
                range="Rp 12.000 – 14.500"
                unit="/kg"
                note="Sinyal pasar aplikasi + pita acuan musiman. Harga jualmu saat ini: Rp 12.500/kg."
                footer={
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F1FADF] px-2.5 py-1.5 font-sans text-[11px] font-semibold text-[#3E7A2E]">
                    <TrendingUp aria-hidden="true" className="h-3.5 w-3.5" />
                    Di dalam rentang — harga pasaran
                  </span>
                }
              />
            </div>

            {/* Kartu ringkasan agen */}
            <Card className="min-w-0">
              <CardHead
                icon={Sparkles}
                title="Ringkasan Agen"
                sub={`Dijalankan ${runAt ?? "baru saja"}.`}
                right={<SimulasiBadge />}
              />
              <p className="mt-3 rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] px-4 py-3.5 font-sans text-[13px] leading-[20px] text-[#3A3A3A]">
                {state === "fallback" ? (
                  <>
                    {namaKomoditas} berumur {umur} hari diperkirakan matang 25–29
                    Des 2026. Harga acuan pasar 12.000–14.500 per kg. Gunakan
                    rentang ini sebagai acuan sebelum mengisi form panen.
                    (Ringkasan fallback, tanpa LLM.)
                  </>
                ) : (
                  <>
                    {namaKomoditas} berumur {umur} hari mendekati fase matang —
                    panen optimal diperkirakan <strong>25–29 Des 2026</strong>.
                    Harga pasar untuk grade-mu berada di kisaran{" "}
                    <strong>Rp 12.000–14.500/kg</strong>; listingmu di{" "}
                    {formatRupiah(12_500)}/kg sudah kompetitif. Jendela permintaan
                    Buyer terbuka meningkat pekan depan — pertahankan listing
                    aktif dan pertimbangkan menjual 200–300 kg pada awal jendela
                    tersebut. Angka bersifat estimasi, bukan jaminan.
                  </>
                )}
              </p>
            </Card>

            {/* Bawah kartu: tautan cuaca (kiri) + tombol terapkan (kanan) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex flex-wrap items-center gap-1.5 font-sans text-[11.5px] leading-[16px] text-[#9A9A9A]">
                <CloudSun aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#696969]" />
                Butuh prakiraan cuaca 7 hari?{" "}
                <Link
                  href="/petani/cuaca"
                  className="font-semibold text-[#203320] hover:underline"
                >
                  Lihat halaman Cuaca →
                </Link>
              </p>
              <PriButton
                onClick={terapkan}
                disabled={applied}
                className="w-full justify-center text-center whitespace-normal sm:w-auto"
              >
                {applied ? "Membuka form panen..." : (
                  <>
                    Terapkan Tanggal dan Harga ke Form Panen
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </>
                )}
              </PriButton>
            </div>
          </>
        )}
      </div>
    </PageGate>
  );
}
