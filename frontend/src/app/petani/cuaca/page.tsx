"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  Clock,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Loader,
  MapPin,
  Navigation,
  RefreshCw,
  Search,
  Sun,
  Wind,
} from "lucide-react";
import { usePageState } from "@/lib/page-state";
import { Card, CardHead, PageGate } from "@/components/petani-v2/ui";
import {
  AMBANG_ANJURAN,
  LOKASI_CUACA,
  ambilCuaca,
  anjuranAgronomi,
  bacaCacheCuaca,
  cariKota,
  cuacaDemo,
  kategoriCuaca,
  labelKondisi,
  lokasiDariGps,
  simpanCacheCuaca,
  type HasilCuaca,
  type KategoriCuaca,
  type LokasiCuaca,
  type StatusAnjuran,
} from "@/lib/weather";

const FOTO_CUACA: Record<KategoriCuaca, string[]> = {
  cerah: ["/images/cuaca/cerah.jpg"],
  berawan: ["/images/cuaca/berawan.jpg"],
  mendung: ["/images/cuaca/mendung.jpg", "/images/cuaca/berawan.jpg"],
  hujan: ["/images/cuaca/hujan.jpg"],
  badai: ["/images/cuaca/badai.jpg", "/images/cuaca/hujan.jpg"],
};

/** Foto latar kartu kondisi terkini + fallback bertingkat bila file gagal dimuat. */
function FotoLatarCuaca({ kategori }: { kategori: KategoriCuaca }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => setIdx(0), [kategori]);
  const src = FOTO_CUACA[kategori][idx];
  if (!src) return null;
  return (
    <img
      key={src}
      src={src}
      alt=""
      aria-hidden="true"
      onError={() => setIdx((i) => i + 1)}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

const STATUS_ANJURAN: Record<StatusAnjuran, { label: string; cls: string }> = {
  disarankan: { label: "Sangat Disarankan", cls: "text-[#3E7A2E]" },
  perhatian: { label: "Perhatikan Kondisi", cls: "text-[#D9A651]" },
  tidak: { label: "Tidak Disarankan", cls: "text-[#B3261E]" },
};

function IkonCuaca({ kode, className }: { kode: number; className?: string }) {
  const Icon =
    kode === 0
      ? Sun
      : kode <= 2
        ? CloudSun
        : kode === 3
          ? Cloud
          : kode === 45 || kode === 48
            ? CloudFog
            : kode >= 95
              ? CloudLightning
              : kode >= 51 && kode <= 57
                ? CloudDrizzle
                : kode >= 61 && kode <= 82
                  ? CloudRain
                  : Cloud;
  return <Icon aria-hidden="true" className={className} />;
}

function formatTanggalPendek(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${d} ${bulan[m - 1]}`;
}

export default function CuacaPetani() {
  const pageState = usePageState();
  const [lokasi, setLokasi] = useState<LokasiCuaca>(LOKASI_CUACA[0]);
  const [hasil, setHasil] = useState<HasilCuaca | null>(null);
  const [loading, setLoading] = useState(false);
  const [fallback, setFallback] = useState(false);

  const [kotaQuery, setKotaQuery] = useState("");
  const [kotaHasil, setKotaHasil] = useState<LokasiCuaca[]>([]);
  const [kotaLoading, setKotaLoading] = useState(false);
  const [kotaError, setKotaError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const reqRef = useRef(0);

  const muat = useCallback(async (lok: LokasiCuaca) => {
    const req = ++reqRef.current;
    setLoading(true);
    setGpsError(null);
    try {
      const h = await ambilCuaca(lok);
      if (req !== reqRef.current) return;
      setHasil(h);
      setLokasi(lok);
      setFallback(false);
      simpanCacheCuaca(h);
    } catch {
      if (req !== reqRef.current) return;
      const demo = cuacaDemo(lok);
      setHasil(demo);
      setLokasi(lok);
      setFallback(true);
      simpanCacheCuaca(demo);
    } finally {
      if (req === reqRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const cache = bacaCacheCuaca();
    if (cache) {
      setHasil(cache);
      setLokasi(cache.lokasi);
      if (cache.sumber === "demo") setFallback(true);
      return;
    }
    void muat(LOKASI_CUACA[0]);
  }, [muat]);

  async function cari(e: React.FormEvent) {
    e.preventDefault();
    const q = kotaQuery.trim();
    if (!q) return;
    setKotaLoading(true);
    setKotaError(null);
    setKotaHasil([]);
    try {
      const r = await cariKota(q);
      if (r.length === 0) {
        setKotaError("Kota tidak ditemukan — coba nama lain.");
      } else {
        setKotaHasil(r);
      }
    } catch {
      setKotaError("Pencarian kota gagal — periksa koneksi internet.");
    } finally {
      setKotaLoading(false);
    }
  }

  function pilihKota(k: LokasiCuaca) {
    setKotaHasil([]);
    setKotaQuery("");
    setKotaError(null);
    void muat(k);
  }

  async function pakaiGps() {
    setGpsLoading(true);
    setGpsError(null);
    try {
      const lok = await lokasiDariGps();
      await muat(lok);
    } catch (e) {
      setGpsError(e instanceof Error ? e.message : "Lokasi GPS tidak tersedia");
    } finally {
      setGpsLoading(false);
    }
  }

  const anim = hasil ? anjuranAgronomi(hasil) : [];
  const sumberApi = hasil?.sumber === "api";
  const jamUpdate = hasil
    ? new Date(hasil.diambilPada).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {/* ------------------------------ Titik pantau + pencarian ------------------------------ */}
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-[#ECECE7] bg-[#F7F7F4] text-[#203320] shadow-[0_3px_8px_rgba(32,51,32,0.08)]"
              >
                <MapPin className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="font-sans text-[10px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                  Titik pantau aktif ·{" "}
                  <span className={sumberApi ? "text-[#3E7A2E]" : "text-[#D9A651]"}>
                    {sumberApi ? "Open-Meteo live" : "Data simulasi"}
                  </span>
                </p>
                <h2 className="mt-1 font-sans text-[16px] leading-tight font-extrabold text-[#203320]">
                  {lokasi.nama}
                </h2>
                <p className="mt-1 font-sans text-[11.5px] text-[#696969]">
                  {lokasi.wilayah ? `${lokasi.wilayah} · ` : ""}
                  {lokasi.lat.toFixed(4)}, {lokasi.lon.toFixed(4)}
                  {hasil?.elevasi != null ? ` · Elevasi ${Math.round(hasil.elevasi)} mdpl` : ""}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {sumberApi ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1FADF] px-2.5 py-1 font-sans text-[10px] font-bold text-[#3E7A2E]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#3E7A2E]" />
                  Data live
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0DCA8] bg-[#FEF8E8] px-2.5 py-1 font-sans text-[10px] font-bold text-[#92400E]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#E2A33D]" />
                  Data simulasi
                </span>
              )}
              <button
                type="button"
                onClick={() => void muat(lokasi)}
                disabled={loading}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#E3E3E3] bg-white px-3.5 font-sans text-[12px] font-semibold text-[#203320] transition-colors hover:bg-[#F6F6F6] disabled:cursor-not-allowed disabled:text-[#9A9A9A]"
              >
                {loading ? (
                  <Loader aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
                )}
                Perbarui
              </button>
            </div>
          </div>

          <div className="mt-4 border-t border-[#EFEFEF] pt-4">
            <p className="font-sans text-[10px] font-bold tracking-[0.6px] text-[#696969] uppercase">
              Cari kota, kabupaten, atau kecamatan
            </p>
            <div className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
              <form onSubmit={cari} className="flex w-full min-w-0 items-center gap-2 sm:w-auto sm:max-w-[420px] sm:flex-1">
                <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#E3E3E3] bg-white px-3.5 focus-within:border-[#203320]">
                  <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#9A9A9A]" />
                  <input
                    type="text"
                    value={kotaQuery}
                    onChange={(e) => setKotaQuery(e.target.value)}
                    placeholder="Cari kota, kabupaten, atau kecamatan..."
                    aria-label="Cari kota"
                    className="min-w-0 flex-1 bg-transparent font-sans text-[13px] text-[#203320] placeholder:text-[#9A9A9A] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={kotaLoading || !kotaQuery.trim()}
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#203320] px-4 font-sans text-[12.5px] font-semibold text-white transition-colors hover:bg-[#2C4429] disabled:cursor-not-allowed disabled:bg-[#E3E3E3] disabled:text-[#9A9A9A]"
                >
                  {kotaLoading ? (
                    <Loader aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Search aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  Cari
                </button>
              </form>

              <button
                type="button"
                onClick={() => void pakaiGps()}
                disabled={gpsLoading}
                className="inline-flex h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E3E3E3] bg-white px-3.5 font-sans text-[12.5px] font-semibold text-[#203320] transition-colors hover:bg-[#F6F6F6] disabled:cursor-not-allowed disabled:text-[#9A9A9A] sm:w-auto"
              >
                {gpsLoading ? (
                  <Loader aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Navigation aria-hidden="true" className="h-3.5 w-3.5" />
                )}
                GPS Saya
              </button>
            </div>

            {gpsError && (
              <p role="alert" className="mt-2 font-sans text-[11.5px] leading-[16px] text-[#B3261E]">
                {gpsError}
              </p>
            )}
            {kotaError && (
              <p role="alert" className="mt-2 font-sans text-[11.5px] leading-[16px] text-[#B3261E]">
                {kotaError}
              </p>
            )}
            {kotaHasil.length > 0 && (
              <div className="mt-2 flex max-w-[460px] flex-col gap-1 rounded-xl border border-[#E3E3E3] bg-white p-1.5 shadow-[0_10px_30px_rgba(32,51,32,0.08)]">
                {kotaHasil.map((k) => (
                  <button
                    key={k.kode}
                    type="button"
                    onClick={() => pilihKota(k)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left transition-colors hover:bg-[#F6F6F4]"
                  >
                    <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#696969]" />
                    <span className="min-w-0">
                      <span className="block truncate font-sans text-[12.5px] font-semibold text-[#203320]">
                        {k.nama}
                      </span>
                      <span className="block truncate font-sans text-[11px] text-[#696969]">
                        {k.wilayah || `${k.lat.toFixed(3)}, ${k.lon.toFixed(3)}`}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            <p className="mt-4 font-sans text-[10px] font-bold tracking-[0.6px] text-[#696969] uppercase">
              Kota populer
            </p>
            <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-0.5">
              {LOKASI_CUACA.map((k) => {
                const aktif =
                  lokasi.kode === k.kode ||
                  (Math.abs(lokasi.lat - k.lat) < 0.01 && Math.abs(lokasi.lon - k.lon) < 0.01);
                return (
                  <button
                    key={k.kode}
                    type="button"
                    onClick={() => void muat(k)}
                    className={`shrink-0 cursor-pointer rounded-xl border px-3.5 py-2 font-sans text-[12px] font-semibold whitespace-nowrap transition-colors ${
                      aktif
                        ? "border-[#203320] bg-[#203320] text-[#D0EE7C]"
                        : "border-[#E3E3E3] bg-white text-[#203320] hover:bg-[#F6F6F6]"
                    }`}
                  >
                    {k.nama}
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {fallback && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#F0DCA8] bg-[#FEF8E8] px-4 py-3 font-sans text-[12.5px] leading-[18px] text-[#92400E]"
          >
            <span className="flex items-start gap-2.5">
              <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Data simulasi (prototipe).</strong> API Open-Meteo tidak dapat
                dihubungi — menampilkan data cuaca contoh sampai koneksi pulih.
              </span>
            </span>
            <button
              type="button"
              onClick={() => void muat(lokasi)}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#F0DCA8] bg-white px-3 py-1.5 font-sans text-[11.5px] font-semibold text-[#92400E] hover:bg-[#FEF8E8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Coba lagi
            </button>
          </div>
        )}

        {!hasil && loading && (
          <Card>
            <div className="flex items-center gap-2.5 py-6 font-sans text-[13px] font-semibold text-[#203320]">
              <Loader aria-hidden="true" className="h-4 w-4 animate-spin text-[#3E7A2E]" />
              Mengambil data cuaca untuk {lokasi.nama}...
            </div>
          </Card>
        )}

        {hasil && (
          <>
            {/* ------------------------------ Kondisi terkini + anjuran ------------------------------ */}
            <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
              <div className="relative flex min-w-0 flex-col overflow-hidden rounded-[18px] bg-[#203320] p-5 text-white">
                <FotoLatarCuaca kategori={kategoriCuaca(hasil.saatIni.kodeCuaca)} />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, rgba(15,26,18,0.42) 0%, rgba(15,26,18,0.72) 55%, rgba(12,22,14,0.9) 100%)",
                  }}
                />
                <div className="relative z-10 flex flex-1 flex-col">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-sans text-[10px] font-bold tracking-[0.8px] text-[#D0EE7C] uppercase">
                    Kondisi lapangan terkini
                  </p>
                  <p className="font-sans text-[10.5px] text-white/70">
                    {jamUpdate} WIB
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-sans text-[44px] leading-none font-extrabold">
                      {hasil.saatIni.suhu}
                      <span className="ml-1 align-top font-sans text-[18px] font-semibold text-white/70">
                        °C
                      </span>
                    </p>
                    <p className="mt-2 flex items-center gap-2 font-sans text-[14px] font-bold text-[#D0EE7C]">
                      <IkonCuaca kode={hasil.saatIni.kodeCuaca} className="h-[18px] w-[18px]" />
                      {labelKondisi(hasil.saatIni.kodeCuaca)}
                    </p>
                    <p className="mt-1 font-sans text-[12px] text-white/80">
                      Sensasi suhu: Terasa seperti {hasil.saatIni.terasa}°C
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm"
                  >
                    <IkonCuaca kode={hasil.saatIni.kodeCuaca} className="h-8 w-8 text-[#D0EE7C]" />
                  </span>
                </div>

                <p className="mt-4 rounded-[14px] border border-white/15 bg-black/25 px-3.5 py-2.5 font-sans text-[12px] leading-[18px] text-white/90 backdrop-blur-sm">
                  {hasil.ringkasan}.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-4">
                  {[
                    {
                      icon: Droplets,
                      label: "Kelembapan",
                      value: `${hasil.saatIni.kelembapan}%`,
                    },
                    {
                      icon: CloudRain,
                      label: "Curah Hujan",
                      value: `${hasil.saatIni.hujanMm} mm`,
                    },
                    {
                      icon: Wind,
                      label: "Kec. Angin",
                      value: `${hasil.saatIni.anginKmh} km/j`,
                    },
                    {
                      icon: Compass,
                      label: "Arah Angin",
                      value: `${hasil.saatIni.arahAngin}°`,
                    },
                  ].map(({ icon: Icon, label, value }) => (
                    <div
                      key={label}
                      className="rounded-[14px] border border-white/15 bg-black/25 px-3.5 py-2.5 backdrop-blur-sm"
                    >
                      <p className="flex items-center gap-1.5 font-sans text-[10.5px] text-white/80">
                        <Icon aria-hidden="true" className="h-3.5 w-3.5 text-[#D0EE7C]" />
                        {label}
                      </p>
                      <p className="mt-1 font-sans text-[16px] font-extrabold">{value}</p>
                    </div>
                  ))}
                </div>
                </div>
              </div>

              <Card className="min-w-0">
                <CardHead
                  icon={Compass}
                  title="Panduan Otomatis"
                  sub="Rekomendasi otomatis dari data suhu, kelembapan, angin & hujan — bukan keputusan agronom."
                  right={
                    <span className="rounded-full bg-[#F1FADF] px-2 py-0.5 font-sans text-[9.5px] font-bold text-[#3E7A2E]">
                      Estimasi
                    </span>
                  }
                />
                {hasil.sumber === "demo" && (
                  <p className="mt-3 rounded-[12px] border border-[#F0DCA8] bg-[#FEF8E8] px-3 py-2 font-sans text-[11px] leading-[16px] text-[#92400E]">
                    Data cuaca simulasi (prototipe) — panduan ini hanya contoh tampilan.
                  </p>
                )}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {anim.map((a) => {
                    const st = STATUS_ANJURAN[a.status];
                    return (
                      <div
                        key={a.judul}
                        className="flex min-w-0 flex-col rounded-[14px] border border-[#ECECE7] bg-[#FBFBFB] p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-sans text-[12.5px] font-extrabold text-[#203320]">
                            {a.judul}
                          </h3>
                          <span className={`font-sans text-[11px] font-bold ${st.cls}`}>
                            {st.label}
                          </span>
                        </div>
                        <p className="mt-1.5 flex-1 font-sans text-[11.5px] leading-[17px] text-[#3A3A3A]">
                          {a.teks}
                        </p>
                        <p className="mt-3 border-t border-[#ECECE7] pt-2 font-sans text-[10.5px] leading-[15px] text-[#696969]">
                          {a.catatan}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 border-t border-[#EFEFEF] pt-2.5 font-sans text-[10.5px] leading-[15px] text-[#9A9A9A]">
                  Ambang sederhana: hujan ≥ {AMBANG_ANJURAN.hujanSekarangMm} mm
                  saat ini · hujan ≥ {AMBANG_ANJURAN.hujan48JamMm} mm dalam 48 jam
                  · angin ≥ {AMBANG_ANJURAN.anginKencangKmh} km/j · peluang hujan
                  &lt; {AMBANG_ANJURAN.peluangAmanPersen}% untuk jendela aman.
                  Bukan pengganti saran penyuluh/agronom.
                </p>
              </Card>
            </div>

            {/* ------------------------------ Per jam 24 jam ------------------------------ */}
            <Card className="min-w-0">
              <CardHead
                icon={Clock}
                title="Prakiraan Cuaca per Jam (24 Jam ke Depan)"
                sub="Pantau fluktuasi suhu dan peluang turun hujan per jam untuk mengatur jadwal kerja di kebun."
              />
              <div className="no-scrollbar mt-4 flex gap-2.5 overflow-x-auto pb-1">
                {hasil.perJam.map((j, i) => (
                  <div
                    key={j.waktu}
                    className={`flex w-[74px] shrink-0 flex-col items-center gap-1.5 rounded-[14px] border px-2 py-3 ${
                      i === 0
                        ? "border-[#203320] bg-[#F1F7DF]"
                        : "border-[#E3E3E3] bg-white"
                    }`}
                  >
                    <span className="font-sans text-[10.5px] font-bold text-[#696969]">
                      {i === 0 ? "Sekarang" : j.jam}
                    </span>
                    <IkonCuaca kode={j.kodeCuaca} className="h-5 w-5 text-[#203320]" />
                    <span className="font-sans text-[14px] font-extrabold text-[#203320]">
                      {j.suhu}°
                    </span>
                    <span className="flex items-center gap-1 font-sans text-[10.5px] text-[#696969]">
                      <Droplets aria-hidden="true" className="h-3 w-3" />
                      {j.peluangHujan}%
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* ------------------------------ 7 hari ------------------------------ */}
            <Card className="min-w-0">
              <CardHead
                icon={CalendarRange}
                title="Prakiraan Cuaca 7 Hari ke Depan"
                sub="Estimasi rentang suhu harian, akumulasi presipitasi hujan (mm), dan peluang hujan harian."
              />
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-7">
                {hasil.hari.map((h, i) => (
                  <div
                    key={h.tanggal}
                    className={`flex min-w-0 flex-col rounded-[16px] border p-3.5 ${
                      i === 0
                        ? "border-[#203320] bg-[#F1F7DF]"
                        : "border-[#E3E3E3] bg-white"
                    }`}
                  >
                    <p className="font-sans text-[11.5px] font-extrabold text-[#203320]">
                      {i === 0 ? "Hari Ini" : `${h.hari}, ${formatTanggalPendek(h.tanggal)}`}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <IkonCuaca kode={h.kodeCuaca} className="h-5 w-5 text-[#203320]" />
                      <span className="min-w-0 font-sans text-[10.5px] leading-[14px] text-[#696969]">
                        {labelKondisi(h.kodeCuaca)}
                      </span>
                    </div>
                    <p className="mt-2 flex items-baseline gap-1.5 font-sans">
                      <span className="text-[15px] font-extrabold text-[#203320]">
                        {h.suhuMax}°
                      </span>
                      <span className="text-[11.5px] text-[#696969]">{h.suhuMin}°</span>
                    </p>
                    <div className="mt-2 flex flex-col gap-1 border-t border-[#ECECE7] pt-2 font-sans text-[10.5px] text-[#696969]">
                      <span className="flex items-center justify-between gap-1">
                        <span>Peluang</span>
                        <span className="font-bold text-[#203320]">{h.peluangHujan}%</span>
                      </span>
                      <span className="flex items-center justify-between gap-1">
                        <span>Hujan</span>
                        <span className="font-bold text-[#203320]">{h.mm} mm</span>
                      </span>
                      <span className="flex items-center justify-between gap-1">
                        <span>Angin</span>
                        <span className="font-bold text-[#203320]">{h.anginMax} km/j</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-[720px] font-sans text-[11.5px] leading-[16px] text-[#9A9A9A]">
                Data cuaca diambil dari API publik Open-Meteo langsung oleh browser
                {sumberApi ? "" : " (gagal terhubung — menampilkan data simulasi prototipe)"} — belum
                melalui Backend Nusantara. Elevasi &amp; koordinat mengikuti titik pantau
                terpilih.
              </p>
              <Link
                href="/petani/prediksi-ai"
                className="inline-flex shrink-0 items-center gap-1.5 font-sans text-[12px] font-semibold text-[#203320] hover:underline"
              >
                Lihat prediksi panen &amp; harga
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </>
        )}
      </div>
    </PageGate>
  );
}
