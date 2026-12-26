"use client";

import { useMemo, useState } from "react";
import { Boxes, History, Wallet } from "lucide-react";
import { usePageState } from "@/lib/page-state";
import {
  formatKg,
  formatRupiah,
  formatTanggal,
  usePetaniStore,
} from "@/lib/petani-store";
import {
  Card,
  EmptyState,
  PageGate,
  StatTile,
} from "@/components/petani-v2/ui";
import { ListToolbar } from "@/components/ui/ListToolbar";
import {
  PeriodePicker,
  rentangPeriode,
  type PeriodeValue,
} from "@/components/ui/PeriodePicker";

const KOLOM = ["Tanggal", "Mitra", "Komoditas", "Jumlah", "Nilai"];

export default function RiwayatPenjualan() {
  const pageState = usePageState();
  const { riwayat } = usePetaniStore();
  const [periode, setPeriode] = useState<PeriodeValue>({ jenis: "SEMUA" });
  const [cari, setCari] = useState("");

  const { dari, sampai } = rentangPeriode(periode);

  /** Filter periode — dasar kartu ringkasan. */
  const periodeRows = useMemo(() => {
    if (!dari && !sampai) return riwayat;
    return riwayat.filter(
      (t) => (!dari || t.tanggal >= dari) && (!sampai || t.tanggal <= sampai),
    );
  }, [riwayat, dari, sampai]);

  /** Filter periode + pencarian — dasar tabel. */
  const filtered = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return periodeRows;
    return periodeRows.filter((t) =>
      [t.mitra, t.komoditas, t.id, formatTanggal(t.tanggal)]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [periodeRows, cari]);

  const totalVolume = periodeRows.reduce((sum, t) => sum + t.jumlah, 0);
  const totalNilai = periodeRows.reduce((sum, t) => sum + t.nilai, 0);
  const totalVolumeTabel = filtered.reduce((sum, t) => sum + t.jumlah, 0);
  const totalNilaiTabel = filtered.reduce((sum, t) => sum + t.nilai, 0);

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatTile
            icon={Boxes}
            label="Total Volume Terjual"
            value={formatKg(totalVolume)}
            helper={
              periode.jenis === "SEMUA" ? "Sepanjang riwayat" : "Pada periode terpilih"
            }
          />
          <StatTile
            icon={Wallet}
            label="Total Nilai Penjualan"
            value={formatRupiah(totalNilai)}
            helper="Nilai kotor sebelum biaya"
          />
          <StatTile
            icon={History}
            label="Jumlah Transaksi"
            value={String(periodeRows.length)}
            helper="Transaksi tercatat"
          />
        </div>

        <ListToolbar
          value={cari}
          onChange={setCari}
          placeholder="Cari mitra atau komoditas..."
          label="Cari transaksi"
        >
          <PeriodePicker value={periode} onChange={setPeriode} />
        </ListToolbar>

        <Card className="min-w-0">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-1.5 px-4 py-10 text-center">
              <p className="font-sans text-[13px] font-semibold text-[#203320]">
                {periodeRows.length === 0
                  ? "Belum ada transaksi pada periode ini"
                  : "Tidak ada hasil pencarian"}
              </p>
              <p className="max-w-[360px] font-sans text-[12px] leading-[17px] text-[#696969]">
                {periodeRows.length === 0
                  ? "Pilih periode lain, atau tunggu penawaran yang kamu setujui masuk ke riwayat."
                  : "Coba ubah kata kunci pencarian atau pilih periode lain."}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr>
                      {KOLOM.map((h, i) => (
                        <th
                          key={h}
                          className={`bg-[#F7F7F4] px-3 py-2.5 font-sans text-[11px] font-bold text-[#696969] ${
                            i === 0 ? "rounded-l-lg" : ""
                          } ${
                            i === KOLOM.length - 1
                              ? "rounded-r-lg text-right"
                              : i >= 3
                                ? "text-right"
                                : ""
                          }`}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((t) => (
                      <tr
                        key={t.id}
                        className="border-b border-[#F0F0F0] font-sans text-[12.5px] text-[#203320] last:border-b-0"
                      >
                        <td className="px-3 py-3 whitespace-nowrap text-[#696969]">
                          {formatTanggal(t.tanggal)}
                        </td>
                        <td className="px-3 py-3 font-bold">{t.mitra}</td>
                        <td className="px-3 py-3">{t.komoditas}</td>
                        <td className="px-3 py-3 text-right whitespace-nowrap">
                          {formatKg(t.jumlah)}
                        </td>
                        <td className="px-3 py-3 text-right font-bold whitespace-nowrap">
                          {formatRupiah(t.nilai)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-[#E3E3E3] font-sans text-[12.5px] text-[#203320]">
                      <td className="px-3 py-3 font-extrabold" colSpan={3}>
                        Total
                      </td>
                      <td className="px-3 py-3 text-right font-extrabold whitespace-nowrap">
                        {formatKg(totalVolumeTabel)}
                      </td>
                      <td className="px-3 py-3 text-right font-extrabold whitespace-nowrap">
                        {formatRupiah(totalNilaiTabel)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="mt-3 border-t border-[#EFEFEF] pt-3 text-center font-sans text-[11.5px] text-[#696969]">
                {filtered.length} transaksi
              </p>
            </>
          )}
        </Card>
      </div>
    </PageGate>
  );
}
