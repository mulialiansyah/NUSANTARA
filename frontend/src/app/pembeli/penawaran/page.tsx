"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import {
  Card,
  ConfirmDialog,
  EmptyState,
  PageGate,
  StatusText,
} from "@/components/pembeli-v2/ui";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { Toast } from "@/components/ui/Toast";
import { usePageState } from "@/lib/page-state";
import {
  bisaPutuskanPenawaran,
  formatKg,
  formatRupiah,
  formatTanggal,
  putuskanPenawaran,
  usePembeliStore,
  type Penawaran,
} from "@/lib/pembeli-store";

type Filter = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

const filters: { key: Filter; label: string }[] = [
  { key: "ALL", label: "Semua" },
  { key: "PENDING", label: "Menunggu Jawaban" },
  { key: "APPROVED", label: "Disetujui" },
  { key: "REJECTED", label: "Ditolak" },
];

const tableHeaders = [
  "Mitra",
  "Komoditas",
  "Harga per kg",
  "Total",
  "Jadwal kirim",
  "Status",
  "Aksi",
];

export default function PembeliPenawaranPage() {
  const pageState = usePageState();
  const { penawaran } = usePembeliStore();

  const [filter, setFilter] = useState<Filter>("ALL");
  const [cari, setCari] = useState("");
  const [target, setTarget] = useState<{ offer: Penawaran; putusan: "APPROVED" | "REJECTED" } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ tone: "lime" | "red"; text: string } | null>(null);

  const q = cari.trim().toLowerCase();
  const visible = penawaran.filter((o) => {
    if (filter !== "ALL" && o.status !== filter) return false;
    if (!q) return true;
    return `${o.id} ${o.mitra} ${o.komoditas} ${o.permintaanId}`.toLowerCase().includes(q);
  });

  function decide() {
    if (!target) return;
    setBusy(true);
    // Simulasi: backend menjalankan reservasi stok atomik lalu mencatat keputusan
    setTimeout(() => {
      putuskanPenawaran(target.offer.id, target.putusan);
      setBusy(false);
      setBanner(
        target.putusan === "APPROVED"
          ? {
              tone: "lime",
              text: `Penawaran ${target.offer.id} disetujui. Stok ${formatKg(target.offer.jumlah)} dari ${target.offer.mitra} sudah dikunci untukmu.`,
            }
          : {
              tone: "red",
              text: `Penawaran ${target.offer.id} ditolak. ${target.offer.mitra} akan menerima pemberitahuan.`,
            },
      );
      setTarget(null);
    }, 700);
  }

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {banner && (
          <Toast
            tone={banner.tone === "lime" ? "success" : "danger"}
            title={banner.tone === "lime" ? undefined : "Ditolak"}
            onClose={() => setBanner(null)}
          >
            {banner.text}
          </Toast>
        )}

        {/* Filter status — tab bergaris bawah */}
        <div
          role="tablist"
          aria-label="Filter penawaran"
          className="no-scrollbar flex gap-5 overflow-x-auto border-b border-[#E3E3E3] sm:gap-8"
        >
          {filters.map((f) => {
            const count =
              f.key === "ALL"
                ? penawaran.length
                : penawaran.filter((o) => o.status === f.key).length;
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.key)}
                className={`relative shrink-0 cursor-pointer pt-1 pb-3 font-sans text-[13px] font-bold whitespace-nowrap transition-colors ${
                  active
                    ? "text-[#203320]"
                    : "text-[#9A9A9A] hover:text-[#696969]"
                }`}
              >
                {f.label} ({count})
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#203320]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Pencarian */}
        <ListToolbar
          value={cari}
          onChange={setCari}
          placeholder="Cari mitra atau komoditas..."
          label="Cari penawaran"
        />

        {visible.length === 0 ? (
          <EmptyState
            title="Tidak ada penawaran di filter ini"
            desc={
              penawaran.length === 0
                ? "Penawaran dari Mitra Niaga akan muncul di sini setelah mereka melihat permintaanmu."
                : "Coba ubah kata kunci pencarian atau pilih filter status yang lain."
            }
          />
        ) : (
          <Card className="min-w-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left">
                <thead>
                  <tr>
                    {tableHeaders.map((h, i) => (
                      <th
                        key={h}
                        className={`bg-[#F7F7F4] px-3 py-2.5 font-sans text-[11px] font-bold text-[#696969] ${
                          i === 0 ? "rounded-l-lg" : ""
                        } ${i === tableHeaders.length - 1 ? "rounded-r-lg text-right" : ""}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((o) => {
                    const selesai = !bisaPutuskanPenawaran(o);
                    return (
                      <tr key={o.id} className="border-b border-[#F0F0F0] last:border-b-0">
                        <td className="px-3 py-3">
                          <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                            {o.mitra}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                            {o.id} · untuk permintaan {o.permintaanId}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                            {o.komoditas} Grade {o.grade}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                            {formatKg(o.jumlah)}
                          </p>
                        </td>
                        <td className="px-3 py-3 font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#203320]">
                          {formatRupiah(o.hargaPerKg)}
                          <span className="text-[11px] font-normal text-[#696969]">/kg</span>
                        </td>
                        <td className="px-3 py-3 font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#203320]">
                          {formatRupiah(o.total)}
                        </td>
                        <td className="px-3 py-3 font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#203320]">
                          {formatTanggal(o.jadwal)}
                        </td>
                        <td className="px-3 py-3">
                          <StatusText status={o.status} />
                        </td>
                        <td className="px-3 py-3 text-right">
                          {selesai ? (
                            <span className="font-sans text-[11px] text-[#9A9A9A]">—</span>
                          ) : (
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setTarget({ offer: o, putusan: "REJECTED" })}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E3E3E3] bg-white px-3.5 py-2 font-sans text-[12px] font-semibold whitespace-nowrap text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                              >
                                <X aria-hidden="true" className="h-3.5 w-3.5" />
                                Tolak
                              </button>
                              <button
                                type="button"
                                onClick={() => setTarget({ offer: o, putusan: "APPROVED" })}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D0EE7C] px-3.5 py-2 font-sans text-[12px] font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#C5E56A]"
                              >
                                <Check aria-hidden="true" className="h-3.5 w-3.5" />
                                Setujui
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 border-t border-[#EFEFEF] pt-3 text-center font-sans text-[11.5px] text-[#696969]">
              {visible.length} penawaran
            </p>
          </Card>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        tone={target?.putusan === "APPROVED" ? "lime" : "danger"}
        title={
          target?.putusan === "APPROVED" ? "Setujui penawaran ini?" : "Tolak penawaran ini?"
        }
        message={
          target?.putusan === "APPROVED"
            ? "Stok Mitra Niaga akan dikunci untuk permintaanmu. Setelah disetujui, pesanan dibuat dan tidak bisa dibatalkan lewat halaman ini."
            : "Penawaran akan berstatus Ditolak dan Mitra Niaga menerima pemberitahuan. Kamu masih bisa menerima penawaran lain untuk permintaan yang sama."
        }
        detail={
          target && (
            <>
              <strong className="font-sans">{target.offer.mitra}</strong> ·{" "}
              {target.offer.komoditas} {formatKg(target.offer.jumlah)} ·{" "}
              {formatRupiah(target.offer.hargaPerKg)}/kg · Total{" "}
              {formatRupiah(target.offer.total)} · Kirim{" "}
              {formatTanggal(target.offer.jadwal)}
            </>
          )
        }
        confirmLabel={
          target?.putusan === "APPROVED" ? "Ya, setujui" : "Ya, tolak"
        }
        loading={busy}
        onConfirm={decide}
        onClose={() => setTarget(null)}
      />
    </PageGate>
  );
}
