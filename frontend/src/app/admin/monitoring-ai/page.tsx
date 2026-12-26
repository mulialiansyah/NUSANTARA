"use client";

import { useEffect, useState } from "react";
import { Bot, CheckCircle2, Timer, X } from "lucide-react";
import {
  Card,
  CardHead,
  EmptyState,
  PageGate,
  StatTile,
  StatusTeks,
  TableFoot,
  TableHead,
  Tabs,
} from "@/components/admin-v2/ui";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { formatWaktu, useAdminStore, type Airun } from "@/lib/admin-store";
import { usePageState } from "@/lib/page-state";

const runStatusLabel: Record<Airun["status"], string> = {
  SUCCESS: "Sukses",
  FALLBACK: "Fallback",
  FAILED: "Gagal",
};

const toolStatusMeta: Record<
  "OK" | "GAGAL" | "LEWAT",
  { label: string; kelas: string }
> = {
  OK: { label: "Berhasil", kelas: "text-[#3E7A2E]" },
  GAGAL: { label: "Gagal", kelas: "text-[#B3261E]" },
  LEWAT: { label: "Dilewati", kelas: "text-[#D9A651]" },
};

function formatDurasi(ms: number) {
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(1).replace(".", ",")} dtk`;
}

export default function AdminMonitoringAiPage() {
  const pageState = usePageState();
  const { runs } = useAdminStore();
  const [detail, setDetail] = useState<Airun | null>(null);
  const [tab, setTab] = useState<"SEMUA" | Airun["status"]>("SEMUA");
  const [cari, setCari] = useState("");

  useEffect(() => {
    if (!detail) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetail(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail]);

  const ai = runs.filter((r) => r.mode === "AI").length;
  const fallback = runs.filter((r) => r.mode === "FALLBACK").length;
  const sukses = runs.filter((r) => r.status === "SUCCESS").length;
  const fallbackStatus = runs.filter((r) => r.status === "FALLBACK").length;
  const gagal = runs.filter((r) => r.status === "FAILED").length;
  const total = runs.length || 1;
  const rataDurasi = runs.length
    ? Math.round(runs.reduce((a, b) => a + b.durasiMs, 0) / runs.length)
    : 0;
  const aktif = detail ? runs.find((r) => r.id === detail.id) ?? detail : null;

  const q = cari.trim().toLowerCase();
  const visibleRuns = runs.filter((r) => {
    if (tab !== "SEMUA" && r.status !== tab) return false;
    if (!q) return true;
    return `${r.id} ${r.konteks} ${r.agen} ${r.pengguna} ${r.mode === "AI" ? "AI" : "Fallback"} ${runStatusLabel[r.status]}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile
            icon={Bot}
            label="Total run"
            value={String(runs.length)}
            helper="Agen Mitra & Petani"
          />
          <StatTile
            icon={CheckCircle2}
            label="Sukses"
            value={String(sukses)}
            helper={`${Math.round((sukses / total) * 100)}% dari semua run`}
          />
          <StatTile
            icon={Timer}
            label="Rata-rata durasi"
            value={formatDurasi(rataDurasi)}
            helper={`${fallback} run memakai fallback`}
          />
          <StatTile
            icon={Bot}
            label="Rasio AI vs fallback"
            value={`${ai}:${fallback}`}
            helper="Mode pemrosesan run"
          />
        </div>

        <Card>
          <CardHead title="Rasio AI sukses vs fallback" sub={`${runs.length} run tercatat`} />
          <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-[#F0F0F0]">
            <div
              className="h-full bg-[#3E7A2E]"
              style={{ width: `${(sukses / total) * 100}%` }}
            />
            <div
              className="h-full bg-[#D9A651]"
              style={{ width: `${(fallback / total) * 100}%` }}
            />
            <div
              className="h-full bg-[#B3261E]"
              style={{ width: `${((runs.length - sukses - fallback) / total) * 100}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {[
              { label: `AI sukses — ${sukses} run`, kelas: "bg-[#3E7A2E]" },
              { label: `Fallback — ${fallback} run`, kelas: "bg-[#D9A651]" },
              {
                label: `Gagal — ${runs.length - sukses - fallback} run`,
                kelas: "bg-[#B3261E]",
              },
            ].map((l) => (
              <span key={l.label} className="flex items-center gap-2">
                <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-[4px] ${l.kelas}`} />
                <span className="font-sans text-[12px] text-[#3A3A3A]">{l.label}</span>
              </span>
            ))}
          </div>
        </Card>

        {/* Tab status run */}
        <Tabs
          items={[
            { key: "SEMUA", label: "Semua", count: runs.length },
            { key: "SUCCESS", label: "Sukses", count: sukses },
            { key: "FALLBACK", label: "Fallback", count: fallbackStatus },
            { key: "FAILED", label: "Gagal", count: gagal },
          ]}
          active={tab}
          onChange={(k) => setTab(k as "SEMUA" | Airun["status"])}
          label="Status run agen"
        />

        {/* Pencarian run */}
        <ListToolbar
          value={cari}
          onChange={setCari}
          placeholder="Cari ID run atau konteks..."
          label="Cari run"
        />

        <Card className="min-w-0">
          {visibleRuns.length === 0 ? (
            <EmptyState
              title={runs.length === 0 ? "Belum ada run agen" : "Tidak ada run di filter ini"}
              desc={
                runs.length === 0
                  ? "Run agen AI tercatat saat Mitra atau Petani memakai fitur cerdas."
                  : "Coba ubah tab status atau kata kunci pencarian untuk menemukan run yang dicari."
              }
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] border-collapse text-left">
                  <TableHead
                    headers={[
                      "Waktu",
                      "Agen",
                      "Konteks",
                      "Mode",
                      "Durasi",
                      "Status",
                      "Tool",
                      "Aksi",
                    ]}
                  />
                  <tbody>
                    {visibleRuns.map((r, idx) => {
                      const isLast = idx === visibleRuns.length - 1;
                      return (
                        <tr
                          key={r.id}
                          className={!isLast ? "border-b border-[#F0F0F0]" : ""}
                        >
                          <td className="px-3 py-3">
                            <p className="font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#203320]">
                              {r.id}
                            </p>
                            <p className="mt-0.5 font-sans text-[11px] whitespace-nowrap text-[#696969]">
                              {formatWaktu(r.waktu)}
                            </p>
                          </td>
                          <td className="px-3 py-3">
                            <p className="font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#203320]">
                              {r.agen}
                            </p>
                            <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                              {r.pengguna}
                            </p>
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#3A3A3A]">
                            {r.konteks}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#203320]">
                            {r.mode === "AI" ? "AI" : "Fallback"}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#3A3A3A]">
                            {formatDurasi(r.durasiMs)}
                          </td>
                          <td className="px-3 py-3">
                            <StatusTeks status={r.status} label={runStatusLabel[r.status]} />
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#3A3A3A]">
                            {r.tools.length} tool
                          </td>
                          <td className="px-3 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setDetail(r)}
                              className="cursor-pointer rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                            >
                              Detail
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TableFoot count={visibleRuns.length} unit="run" />
            </>
          )}
        </Card>

        {/* Drawer detail run */}
        {aktif && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="run-drawer-title"
            className="fixed inset-0 z-50"
          >
            <button
              type="button"
              aria-label="Tutup panel"
              onClick={() => setDetail(null)}
              className="animate-overlay-in absolute inset-0 cursor-default bg-[#16211A]/45"
            />
            <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col bg-white shadow-[-24px_0_60px_rgba(22,33,26,0.28)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100dvh-32px)] sm:rounded-[24px]">
              <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] px-5 py-3 sm:px-6">
                <button
                  type="button"
                  onClick={() => setDetail(null)}
                  aria-label="Tutup"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320]"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
                <StatusTeks status={aktif.status} label={runStatusLabel[aktif.status]} />
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                <h2
                  id="run-drawer-title"
                  className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
                >
                  Detail Eksekusi Agen
                </h2>
                <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                  {aktif.id} — {aktif.konteks}
                </p>

                <div className="mt-4 divide-y divide-[#F0F0F0] rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] px-4">
                  {[
                    { label: "Waktu Eksekusi", value: formatWaktu(aktif.waktu) },
                    { label: "Agen", value: `Agen ${aktif.agen}` },
                    { label: "Pengguna", value: aktif.pengguna },
                    { label: "Konteks", value: aktif.konteks },
                    {
                      label: "Mode Eksekusi",
                      value: aktif.mode === "AI" ? "AI" : "Fallback",
                    },
                    { label: "Durasi Total", value: formatDurasi(aktif.durasiMs) },
                    { label: "Jumlah Tool", value: `${aktif.tools.length} tool` },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <span className="font-sans text-[12px] text-[#696969]">
                        {row.label}
                      </span>
                      <span className="min-w-0 text-right font-sans text-[12.5px] font-semibold text-[#203320]">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mt-5 font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                  Riwayat Eksekusi Tool
                </p>
                <ol className="mt-2 flex flex-col gap-2.5">
                  {aktif.tools.map((t, i) => (
                    <li
                      key={`${t.nama}-${i}`}
                      className="rounded-[14px] border border-[#EFEFEF] bg-white p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[7px] border border-[#ECECE7] bg-[#F7F7F4] font-sans text-[10.5px] font-extrabold text-[#4B5563]"
                          >
                            {i + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="font-sans text-[13px] font-semibold text-[#203320]">
                              {t.nama}
                            </p>
                            <p className="mt-1 font-sans text-[11.5px] leading-[16px] text-[#696969]">
                              Keterangan: {t.ringkas}
                            </p>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <span
                            className={`font-sans text-[11.5px] font-semibold whitespace-nowrap ${toolStatusMeta[t.status].kelas}`}
                          >
                            {toolStatusMeta[t.status].label}
                          </span>
                          <p className="mt-0.5 font-sans text-[11px] text-[#9A9A9A]">
                            {formatDurasi(t.durasiMs)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-5 rounded-xl border border-[#EFEFEF] bg-[#FBFBFB] p-3.5">
                  <p className="font-sans text-[11.5px] leading-[16px] text-[#696969]">
                    Halaman ini bersifat baca-saja dan disediakan untuk keperluan
                    pengawasan. Perubahan rencana hanya dapat dilakukan oleh
                    pengguna Mitra Niaga melalui halaman Persetujuan.
                  </p>
                </div>
              </div>

              <div className="flex justify-end border-t border-[#F0F0F0] px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => setDetail(null)}
                  className="cursor-pointer rounded-xl border border-[#E3E3E3] bg-white px-5 py-3 font-sans text-[14px] font-semibold text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageGate>
  );
}
