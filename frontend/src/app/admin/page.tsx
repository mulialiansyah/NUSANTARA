"use client";

import Link from "next/link";
import { ArrowRight, Bot, ShieldCheck, Users, Wallet } from "lucide-react";
import {
  Card,
  CardHead,
  EmptyState,
  PageGate,
  StatTile,
} from "@/components/admin-v2/ui";
import {
  formatWaktu,
  peranLabel,
  useAdminStore,
  type PeranAkun,
} from "@/lib/admin-store";
import { usePageState } from "@/lib/page-state";
import { formatKg, formatRupiah, useSharedStore } from "@/lib/shared-store";

const roleColors: Record<PeranAkun, string> = {
  PEMBELI: "#203320",
  PETANI: "#D0EE7C",
  MITRA: "#D9A651",
  ADMIN: "#C9C9C4",
};

const transaksiStatus: { key: string; label: string }[] = [
  { key: "ACTIVE", label: "Berjalan" },
  { key: "COMPLETED", label: "Selesai" },
  { key: "CANCELLED", label: "Dibatalkan" },
];

export default function AdminOverviewPage() {
  const pageState = usePageState();
  const { akun, runs, audit } = useAdminStore();
  const { pesanan, permintaan, proposals } = useSharedStore();

  const pending = akun.filter((a) => a.status === "PENDING_VERIFICATION");
  const peranCounts = (["PEMBELI", "PETANI", "MITRA", "ADMIN"] as PeranAkun[]).map(
    (p) => ({ peran: p, jumlah: akun.filter((a) => a.peran === p).length }),
  );
  const totalAkun = akun.length || 1;
  let sudut = 0;
  const donutStops = peranCounts
    .filter((c) => c.jumlah > 0)
    .map((c) => {
      const dari = sudut;
      sudut += (c.jumlah / totalAkun) * 360;
      return `${roleColors[c.peran]} ${dari}deg ${sudut}deg`;
    })
    .join(", ");

  const transaksiCounts = transaksiStatus.map((s) => ({
    ...s,
    jumlah: pesanan.filter((p) => p.status === s.key).length,
  }));
  const maxTransaksi = Math.max(1, ...transaksiCounts.map((t) => t.jumlah));
  const totalTransaksi = transaksiCounts.reduce((a, b) => a + b.jumlah, 0) || 1;

  const aiSuccess = runs.filter((r) => r.mode === "AI" && r.status === "SUCCESS").length;
  const fallback = runs.filter((r) => r.mode === "FALLBACK").length;
  const gagal = runs.filter((r) => r.status === "FAILED").length;
  const totalRun = runs.length || 1;

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {/* Ringkasan angka */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile
            icon={Users}
            label="Total pengguna"
            value={String(akun.length)}
            helper={`${peranCounts.filter((c) => c.jumlah > 0).length} peran aktif`}
          />
          <StatTile
            icon={ShieldCheck}
            label="Menunggu verifikasi"
            value={String(pending.length)}
            helper={pending.length > 0 ? "Perlu tindakanmu" : "Semua sudah ditinjau"}
          />
          <StatTile
            icon={Wallet}
            label="Transaksi"
            value={String(pesanan.length)}
            helper={`${permintaan.length} permintaan pembeli`}
          />
          <StatTile
            icon={Bot}
            label="Run agen AI"
            value={String(runs.length)}
            helper={`${proposals.length} rencana agen`}
          />
        </div>

        {/* Grafik */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHead
              title="Distribusi pengguna"
              sub="Jumlah akun per peran"
            />
            <div className="mt-4 flex items-center gap-5">
              <div
                aria-hidden="true"
                className="relative h-[132px] w-[132px] shrink-0 rounded-full"
                style={{
                  background: `conic-gradient(${donutStops || "#EFEFEF 0deg 360deg"})`,
                }}
              >
                <span className="absolute inset-[26px] flex flex-col items-center justify-center rounded-full bg-white">
                  <span className="font-sans text-[20px] leading-none font-extrabold text-[#203320]">
                    {akun.length}
                  </span>
                  <span className="mt-1 font-sans text-[10px] font-bold tracking-[0.5px] text-[#696969] uppercase">
                    Akun
                  </span>
                </span>
              </div>
              <ul className="min-w-0 flex-1">
                {peranCounts.map((c) => (
                  <li
                    key={c.peran}
                    className="flex items-center justify-between gap-3 py-1.5"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-[4px]"
                        style={{ backgroundColor: roleColors[c.peran] }}
                      />
                      <span className="truncate font-sans text-[12px] text-[#3A3A3A]">
                        {peranLabel[c.peran]}
                      </span>
                    </span>
                    <span className="font-sans text-[12.5px] font-bold text-[#203320]">
                      {c.jumlah}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <Card>
            <CardHead
              title="Transaksi per status"
              sub={`${pesanan.length} pesanan tercatat`}
            />
            <ul className="mt-4 flex flex-col gap-3.5">
              {transaksiCounts.map((t) => (
                <li key={t.key}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-[12px] text-[#3A3A3A]">{t.label}</span>
                    <span className="font-sans text-[12.5px] font-bold text-[#203320]">
                      {t.jumlah}{" "}
                      <span className="font-sans text-[11px] font-normal text-[#9A9A9A]">
                        ({Math.round((t.jumlah / totalTransaksi) * 100)}%)
                      </span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F0F0F0]">
                    <div
                      className={`h-full rounded-full ${
                        t.key === "ACTIVE"
                          ? "bg-[#D9A651]"
                          : t.key === "COMPLETED"
                            ? "bg-[#3E7A2E]"
                            : "bg-[#B3261E]"
                      }`}
                      style={{ width: `${(t.jumlah / maxTransaksi) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-[#F0F0F0] pt-3">
              <p className="font-sans text-[11.5px] text-[#696969]">
                Nilai total{" "}
                <span className="font-bold text-[#203320]">
                  {formatRupiah(pesanan.reduce((a, b) => a + b.total, 0))}
                </span>{" "}
                dari {formatKg(pesanan.reduce((a, b) => a + b.jumlah, 0))}
              </p>
            </div>
          </Card>

          <Card>
            <CardHead
              title="Rasio agen AI"
              sub={`${runs.length} run tercatat`}
            />
            <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-[#F0F0F0]">
              <div
                className="h-full bg-[#3E7A2E]"
                style={{ width: `${(aiSuccess / totalRun) * 100}%` }}
              />
              <div
                className="h-full bg-[#D9A651]"
                style={{ width: `${(fallback / totalRun) * 100}%` }}
              />
              <div
                className="h-full bg-[#B3261E]"
                style={{ width: `${(gagal / totalRun) * 100}%` }}
              />
            </div>
            <ul className="mt-4 flex flex-col gap-2.5">
              {[
                { label: "AI sukses", jumlah: aiSuccess, warna: "bg-[#3E7A2E]" },
                { label: "Fallback", jumlah: fallback, warna: "bg-[#D9A651]" },
                { label: "Gagal", jumlah: gagal, warna: "bg-[#B3261E]" },
              ].map((r) => (
                <li key={r.label} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 rounded-[4px] ${r.warna}`}
                    />
                    <span className="font-sans text-[12px] text-[#3A3A3A]">{r.label}</span>
                  </span>
                  <span className="font-sans text-[12.5px] font-bold text-[#203320]">
                    {r.jumlah} run · {Math.round((r.jumlah / totalRun) * 100)}%
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-[#F0F0F0] pt-3">
              <Link
                href="/admin/monitoring-ai"
                className="inline-flex cursor-pointer items-center gap-1 font-sans text-[12px] font-semibold text-[#203320] hover:underline"
              >
                Buka Monitoring AI
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        </div>

        {/* Perlu tindakan + aktivitas */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHead
              title="Perlu tindakanmu"
              sub="Akun yang menunggu verifikasi admin"
              right={
                pending.length > 0 ? (
                  <Link
                    href="/admin/pengguna"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#D0EE7C] px-3 py-2 font-sans text-[11.5px] font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#C5E56A]"
                  >
                    Tinjau akun
                  </Link>
                ) : undefined
              }
            />
            {pending.length === 0 ? (
              <p className="mt-4 rounded-xl border border-[#EFEFEF] bg-[#FBFBFB] px-4 py-5 text-center font-sans text-[12.5px] text-[#696969]">
                Tidak ada akun yang menunggu. Kerja bagus!
              </p>
            ) : (
              <ul className="mt-3">
                {pending.map((a, i) => (
                  <li
                    key={a.id}
                    className={`flex flex-wrap items-center justify-between gap-3 py-3 ${
                      i < pending.length - 1 ? "border-b border-[#F0F0F0]" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-sans text-[13px] font-semibold text-[#203320]">
                        {a.nama}
                      </p>
                      <p className="mt-0.5 truncate font-sans text-[11.5px] text-[#696969]">
                        {peranLabel[a.peran]} · {a.email} · daftar{" "}
                        {formatWaktu(a.daftar)}
                      </p>
                    </div>
                    <span className="shrink-0 font-sans text-[12px] font-semibold whitespace-nowrap text-[#D9A651]">
                      Menunggu Verifikasi
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardHead
              title="Aktivitas terbaru"
              sub="Lima aksi admin terakhir"
              right={
                <Link
                  href="/admin/audit-log"
                  className="inline-flex cursor-pointer items-center gap-1 font-sans text-[11.5px] font-semibold text-[#203320] hover:underline"
                >
                  Audit Log
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              }
            />
            {audit.length === 0 ? (
              <EmptyState title="Belum ada aktivitas" desc="Aksi admin akan tercatat di sini." />
            ) : (
              <ul className="mt-3">
                {audit.slice(0, 5).map((l, i) => (
                  <li
                    key={l.id}
                    className={`flex items-start justify-between gap-3 py-3 ${
                      i < Math.min(audit.length, 5) - 1 ? "border-b border-[#F0F0F0]" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                        {l.aksi} · {l.objek}
                      </p>
                      <p className="mt-0.5 font-sans text-[11.5px] leading-[16px] text-[#696969]">
                        {l.detail}
                      </p>
                    </div>
                    <span className="shrink-0 font-sans text-[11px] whitespace-nowrap text-[#9A9A9A]">
                      {formatWaktu(l.waktu)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </PageGate>
  );
}
