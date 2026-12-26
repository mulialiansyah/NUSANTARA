"use client";

import Link from "next/link";
import { Boxes, ClipboardCheck, Sprout, Truck } from "lucide-react";
import { Avatar, Card, StatTile, type PillTone } from "@/components/mitra/ui";
import { ChartBar } from "@/components/mitra/charts/ChartBar";
import {
  formatKg,
  formatTanggal,
  hitungKekurangan,
  komoditasNama,
  mitraPermintaanStatusMeta,
  statusPermintaanMitra,
  useSharedStore,
} from "@/lib/shared-store";

type WeekBar = {
  day: string;
  v: number;
  highlight?: boolean;
};

type ChecklistItem = {
  title: string;
  sub: string;
  action?: { label: string; href: string; primary?: boolean };
  pill?: string;
};

const weekBars: WeekBar[] = [
  { day: "Sen", v: 92 },
  { day: "Sel", v: 118 },
  { day: "Rab", v: 108 },
  { day: "Kam", v: 126 },
  { day: "Jum", v: 112 },
  { day: "Sab", v: 150, highlight: true },
  { day: "Min", v: 104 },
];

type RecentOrder = {
  initials: string;
  name: string;
  meta: string;
  pill: string;
  tone: PillTone;
};

const statusToneText: Record<PillTone, string> = {
  amber: "text-[#D9A651]",
  lime: "text-[#3E7A2E]",
  red: "text-[#B3261E]",
  forest: "text-[#D9A651]",
  grey: "text-[#3A3A3A]",
};

const marketPrices = [
  { initial: "T", name: "Tomat", price: "Rp 12.500 /kg", pct: "+3,2%", up: true, points: "0,18 8,14 16,16 24,10 32,12 40,6 48,8 56,2" },
  { initial: "C", name: "Cabai", price: "Rp 38.000 /kg", pct: "-1,4%", up: false, points: "0,6 8,10 16,8 24,16 32,14 40,18 48,16 56,20" },
  { initial: "S", name: "Sayur", price: "Rp 8.200 /kg", pct: "+0,8%", up: true, points: "0,18 8,16 16,12 24,14 32,8 40,10 48,4 56,6" },
];

export default function MitraBerandaPage() {
  const shared = useSharedStore();
  const { komoditas, permintaan, proposals, stokMitra, penawaranMasuk } = shared;

  const pendingProposals = proposals
    .filter((p) => p.status === "PENDING_APPROVAL")
    .sort((a, b) => a.id.localeCompare(b.id));
  const primaryProposal = pendingProposals[0];
  const primaryReq = primaryProposal
    ? permintaan.find((p) => p.id === primaryProposal.permintaanId)
    : undefined;
  const openRequests = permintaan
    .filter((p) => p.status === "OPEN")
    .sort((a, b) => b.id.localeCompare(a.id));
  const heroReq = primaryReq ?? openRequests[0];
  const heroKomoditas = heroReq ? komoditasNama(komoditas, heroReq.komoditas) : "Tomat";
  const heroStok = heroReq
    ? (stokMitra.find((s) => s.komoditas === heroReq.komoditas)?.bebas ?? 0)
    : 0;
  const heroJumlah = heroReq?.jumlah ?? 0;
  const heroSiap = Math.min(heroStok, heroJumlah);
  const heroKurang = heroReq ? hitungKekurangan(shared, heroReq) : 0;
  const pctReady = heroJumlah > 0 ? Math.min(100, Math.round((heroSiap / heroJumlah) * 100)) : 0;
  const segmenAktif = Math.round(pctReady / 10);
  const totalStokBebas = stokMitra.reduce((sum, s) => sum + s.bebas, 0);

  const overviewStats = [
    {
      icon: Boxes,
      label: "Stokmu sekarang",
      value: formatKg(totalStokBebas),
      helper: "Stok bebas di gudang",
    },
    {
      icon: Sprout,
      label: "Masih kurang",
      value: formatKg(heroKurang),
      helper: heroReq
        ? `Untuk ${heroKomoditas} ${heroReq.id}`
        : "Belum ada permintaan terbuka",
    },
    {
      icon: ClipboardCheck,
      label: "Lagi menunggu kamu",
      value: String(pendingProposals.length),
      helper: "Rencana agen menunggu persetujuan",
    },
  ];

  const deliverySteps = [
    { label: "Setujui rencana", active: Boolean(primaryProposal) },
    { label: "Petani kirim barang", active: false },
    { label: "Kamu cek barang", active: false },
    { label: "Kirim ke pembeli", active: false },
    { label: "Pembeli terima", active: false },
  ];

  const menungguPetani = penawaranMasuk.filter(
    (p) => p.status === "PENDING" && p.sumber === "AGEN",
  );
  const checklist: ChecklistItem[] = [
    ...pendingProposals.slice(0, 3).map((p) => ({
      title: "Setujui rencana agen",
      sub: `${p.id} · ${p.items
        .map((i) => `${i.petaniNama} ${formatKg(i.jumlah)}`)
        .join(" + ")}`,
      action: { label: "Periksa", href: `/mitra/proposal?p=${p.id}`, primary: true },
    })),
    ...(menungguPetani.length > 0
      ? [
          {
            title: "Tunggu jawaban petani",
            sub: `${menungguPetani.length} penawaran beli menunggu jawaban petani`,
            pill: "Menunggu",
          },
        ]
      : []),
    {
      title: "Cek barang yang datang",
      sub: "Ada foto hasil cek untuk tiap batch",
      action: { label: "Lihat", href: "/mitra/qc-ledger" },
    },
  ];

  const recentOrders: RecentOrder[] = openRequests.slice(0, 3).map((p) => {
    const meta = mitraPermintaanStatusMeta[statusPermintaanMitra(shared, p)];
    const nama = komoditasNama(komoditas, p.komoditas);
    return {
      initials: nama.slice(0, 2).toUpperCase(),
      name: `${nama} ${formatKg(p.jumlah)} — ${p.pembeli}`,
      meta: `Kirim ${formatTanggal(p.jadwal)} · Grade ${p.grade}`,
      pill: meta.label.toUpperCase(),
      tone: meta.tone,
    };
  });

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex min-w-0 flex-col gap-4">
        {/* Hero */}
        <section
          className="relative overflow-hidden rounded-[26px] p-5 shadow-[0_12px_30px_rgba(32,51,32,0.22)] sm:p-6 lg:p-7"
          style={{
            backgroundImage:
              "linear-gradient(135deg, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.16) 20%, rgba(255,255,255,0) 44%), linear-gradient(315deg, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.15) 22%, rgba(255,255,255,0) 48%), linear-gradient(135deg, #2A3F2D 0%, #203320 50%, #16211A 100%)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563] shadow-[0_6px_14px_rgba(0,0,0,0.18)]"
              >
                <Truck className="h-5 w-5" />
              </span>
              <span className="font-sans text-[14px] font-semibold text-white sm:text-[15px]">
                Persiapan kirim
              </span>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 font-sans text-[11.5px] font-semibold text-[#203320]">
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-full ${
                  primaryProposal ? "bg-[#E2A33D]" : "bg-[#3E7A2E]"
                }`}
              />
              {primaryProposal
                ? "Menunggu persetujuanmu"
                : "Tidak ada rencana menunggu"}
            </span>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-sans text-[46px] leading-none font-semibold tracking-[-0.02em] text-white sm:text-[54px]">
                {heroReq ? formatKg(heroJumlah) : "—"}
              </span>
              <span className="font-sans text-[16px] font-medium text-white/85 sm:text-[18px]">
                {heroReq
                  ? `${heroKomoditas} · harus terkirim ${formatTanggal(heroReq.jadwal)}`
                  : "belum ada permintaan terbuka"}
              </span>
            </div>
            <p className="mt-3 max-w-[460px] font-sans text-[13px] leading-[20px] text-white/70">
              {primaryProposal && heroReq
                ? `Stokmu baru ${formatKg(heroStok)} dari ${formatKg(heroJumlah)}. Agen sudah bikin rencana ${primaryProposal.id} (${formatKg(primaryProposal.tercakupKg)}) — tinggal kamu setujui.`
                : heroReq
                  ? `Stokmu ${formatKg(heroStok)} untuk ${heroKomoditas} ${heroReq.id}. Belum ada rencana yang menunggu persetujuanmu.`
                  : "Belum ada permintaan pembeli yang terbuka saat ini."}
            </p>
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: 10 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-2 flex-1 rounded-full ${i < segmenAktif ? "bg-[#D0EE7C]" : "bg-white/20"}`}
                />
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between font-sans text-[12px]">
              <span className="text-white/80">
                {formatKg(heroSiap)} dari {formatKg(heroJumlah)} siap
              </span>
              <span className="font-semibold text-[#D0EE7C]">{pctReady}%</span>
            </div>
          </div>
        </section>

        {/* Overview stats */}
        <section aria-label="Ringkasan" className="grid gap-3 sm:grid-cols-3">
          {overviewStats.map((s) => (
            <StatTile key={s.label} icon={s.icon} label={s.label} value={s.value} helper={s.helper} />
          ))}
        </section>

        {/* Persiapan kirim besok */}
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-sans text-[15px] font-extrabold text-[#203320]">Persiapan kirim besok</h2>
            <span className="font-sans text-[11.5px] text-[#696969]">1 dari 5 selesai</span>
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {deliverySteps.map((step, i) => (
              <div
                key={step.label}
                className={`flex items-center rounded-xl px-3 py-2.5 font-sans text-[11.5px] leading-tight ${
                  step.active
                    ? "bg-[#203320] font-semibold text-white"
                    : "bg-[#F4F4F4] font-medium text-[#696969]"
                }`}
              >
                {i + 1}. {step.label}
              </div>
            ))}
          </div>
        </Card>

        {/* Stok Tomat — chart tetap seperti sebelumnya */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-sans text-[17px] font-bold text-[#203320]">Stok Tomat</h2>
              <p className="mt-1 font-sans text-[11.5px] text-[#696969]">Rata-rata 115 kg per hari minggu ini</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F6F6F6] px-3.5 py-2 font-sans text-[11.5px] font-semibold text-[#203320]">
              <svg aria-hidden="true" className="h-4 w-4 text-[#696969]" focusable="false" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="4" width="14" height="13" rx="2" />
                <path d="M3 8h14M7 2v4M13 2v4" />
              </svg>
              Mingguan
            </span>
          </div>

          <div className="mt-4">
            <div className="relative min-w-0 flex-1">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[168px]">
                <div className="absolute top-0 h-px w-full bg-[#ECECEC]" />
                <div className="absolute top-[56px] h-px w-full bg-[#ECECEC]" />
                <div className="absolute top-[112px] h-px w-full bg-[#ECECEC]" />
                <div className="absolute bottom-0 h-px w-full bg-[#ECECEC]" />
              </div>
              <ChartBar bars={weekBars} />
              <div className="mt-2 flex justify-between px-1 font-sans text-[11px] text-[#696969]">
                {weekBars.map((b) => (
                  <span key={b.day} className="flex-1 text-center">{b.day}</span>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        {/* Yang harus kamu lakukan */}
        <Card>
          <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">Yang harus kamu lakukan</h2>
          <div className="mt-2">
            {checklist.map((c, i) => (
              <div
                key={`${c.title}-${i}`}
                className={`flex items-center gap-3 py-3 ${i < checklist.length - 1 ? "border-b border-[#EFEFEF]" : ""}`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#ECECE7] bg-[#F7F7F4] font-sans text-[13px] font-extrabold text-[#4B5563] shadow-[0_2px_6px_rgba(32,51,32,0.07)]">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-[12.5px] font-semibold text-[#203320]">{c.title}</p>
                  <p className="mt-0.5 font-sans text-[11px] leading-[15px] text-[#696969]">{c.sub}</p>
                </div>
                {c.action && (
                  <Link
                    href={c.action.href}
                    className={`shrink-0 rounded-xl px-4 py-2 font-sans text-[12px] font-semibold whitespace-nowrap transition-colors ${
                      c.action.primary
                        ? "bg-[#D0EE7C] text-black hover:bg-[#C5E56A]"
                        : "border border-[#E3E3E3] bg-white text-[#203320] hover:bg-[#F6F6F6]"
                    }`}
                  >
                    {c.action.label}
                  </Link>
                )}
                {c.pill && (
                  <span className="shrink-0 font-sans text-[11.5px] font-semibold whitespace-nowrap text-[#D9A651]">
                    {c.pill}
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Pesanan terakhir */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">Pesanan terakhir</h2>
            <Link
              href="/mitra/permintaan"
              className="font-sans text-[11.5px] font-semibold text-[#696969] transition-colors hover:text-[#203320]"
            >
              Lihat semua ›
            </Link>
          </div>
          <div className="mt-2">
            {recentOrders.map((o, i) => (
              <div
                key={`${o.name}-${i}`}
                className={`flex items-center gap-3 py-3 ${i < recentOrders.length - 1 ? "border-b border-[#EFEFEF]" : ""}`}
              >
                <Avatar initials={o.initials} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-sans text-[12.5px] font-semibold text-[#203320]">{o.name}</p>
                  <p className="mt-0.5 font-sans text-[11px] text-[#696969]">{o.meta}</p>
                </div>
                <span
                  className={`shrink-0 font-sans text-[11.5px] font-semibold whitespace-nowrap ${statusToneText[o.tone]}`}
                >
                  {o.pill}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Harga pasar hari ini */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">Harga pasar hari ini</h2>
            <span className="font-sans text-[10.5px] text-[#9A9A9A]">contoh data</span>
          </div>
          <div className="mt-2">
            {marketPrices.map((p, i) => (
              <div
                key={p.name}
                className={`flex items-center gap-3 py-3 ${i < marketPrices.length - 1 ? "border-b border-[#EFEFEF]" : ""}`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-[#ECECE7] bg-[#F7F7F4] font-sans text-[12px] font-extrabold text-[#4B5563] shadow-[0_2px_6px_rgba(32,51,32,0.07)]">
                  {p.initial}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-[12.5px] font-semibold text-[#203320]">{p.name}</p>
                  <p className="mt-0.5 font-sans text-[10.5px] text-[#696969]">{p.price}</p>
                </div>
                <span
                  className={`font-sans text-[11.5px] font-bold ${p.up ? "text-[#3E7A2E]" : "text-[#B45309]"}`}
                >
                  {p.pct}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 56 24"
                  className="h-5 w-12 shrink-0"
                  preserveAspectRatio="none"
                >
                  <polyline
                    points={p.points}
                    fill="none"
                    stroke={p.up ? "#3E7A2E" : "#B45309"}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
