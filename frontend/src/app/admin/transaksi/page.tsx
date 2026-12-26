"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import {
  Card,
  EmptyState,
  PageGate,
  StatusTeks,
  TableFoot,
  TableHead,
  Tabs,
} from "@/components/admin-v2/ui";
import { usePageState } from "@/lib/page-state";
import { statusInfo } from "@/lib/pembeli-store";
import {
  MITRA_NAMA,
  PEMBELI_NAMA,
  formatKg,
  formatRupiah,
  formatTanggal,
  useSharedStore,
} from "@/lib/shared-store";

const tabs = [
  { key: "PESANAN", label: "Pesanan" },
  { key: "PERMINTAAN", label: "Permintaan" },
] as const;

type TabKey = (typeof tabs)[number]["key"];

export default function AdminTransaksiPage() {
  const pageState = usePageState();
  const { pesanan, permintaan } = useSharedStore();
  const [tab, setTab] = useState<TabKey>("PESANAN");
  const [cari, setCari] = useState("");

  const q = cari.trim().toLowerCase();
  const rowsPesanan = pesanan.filter((p) =>
    q ? `${p.id} ${p.komoditas} ${p.permintaanId}`.toLowerCase().includes(q) : true,
  );
  const rowsPermintaan = permintaan.filter((p) =>
    q ? `${p.id} ${p.komoditas} ${p.pembeli}`.toLowerCase().includes(q) : true,
  );

  const nilaiTotal = pesanan.reduce((a, b) => a + b.total, 0);

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        <Tabs
          items={[
            { key: "PESANAN", label: "Pesanan", count: pesanan.length },
            { key: "PERMINTAAN", label: "Permintaan", count: permintaan.length },
          ]}
          active={tab}
          onChange={(k) => setTab(k as TabKey)}
          label="Jenis transaksi"
        />

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-11 min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#E3E3E3] bg-white px-3.5 sm:max-w-[320px]">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#9A9A9A]" />
            <input
              type="text"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari ID atau komoditas..."
              aria-label="Cari transaksi"
              className="min-w-0 flex-1 bg-transparent font-sans text-[13px] text-[#203320] placeholder:text-[#9A9A9A] focus:outline-none"
            />
          </div>
          <p className="font-sans text-[12.5px] text-[#696969]">
            Nilai total pesanan{" "}
            <span className="font-bold text-[#203320]">{formatRupiah(nilaiTotal)}</span>
          </p>
        </div>

        <Card className="min-w-0">
          {tab === "PESANAN" ? (
            rowsPesanan.length === 0 ? (
              <EmptyState
                title="Tidak ada pesanan"
                desc="Coba kata kunci pencarian yang lain."
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] border-collapse text-left">
                    <TableHead
                      headers={[
                        "Pesanan",
                        "Komoditas",
                        "Nilai",
                        "Pembayaran",
                        "Pengiriman",
                        "Status",
                      ]}
                    />
                    <tbody>
                      {rowsPesanan.map((p, idx) => {
                        const isLast = idx === rowsPesanan.length - 1;
                        return (
                          <tr
                            key={p.id}
                            className={!isLast ? "border-b border-[#F0F0F0]" : ""}
                          >
                            <td className="px-3 py-3">
                              <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                                {p.id}
                              </p>
                              <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                                {PEMBELI_NAMA} → {MITRA_NAMA}
                              </p>
                            </td>
                            <td className="px-3 py-3">
                              <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                                {p.komoditas} Grade {p.grade}
                              </p>
                              <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                                {formatKg(p.jumlah)} · kirim {formatTanggal(p.jadwal)}
                              </p>
                            </td>
                            <td className="px-3 py-3 font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#203320]">
                              {formatRupiah(p.total)}
                            </td>
                            <td className="px-3 py-3">
                              <StatusTeks
                                status={p.pembayaran}
                                label={statusInfo(p.pembayaran).label}
                              />
                            </td>
                            <td className="px-3 py-3">
                              <StatusTeks
                                status={p.pengiriman}
                                label={statusInfo(p.pengiriman).label}
                              />
                            </td>
                            <td className="px-3 py-3">
                              <StatusTeks
                                status={p.status}
                                label={statusInfo(p.status).label}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <TableFoot count={rowsPesanan.length} unit="pesanan" />
              </>
            )
          ) : rowsPermintaan.length === 0 ? (
            <EmptyState
              title="Tidak ada permintaan"
              desc="Coba kata kunci pencarian yang lain."
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <TableHead
                    headers={["Permintaan", "Komoditas", "Jumlah", "Anggaran", "Jadwal", "Status"]}
                  />
                  <tbody>
                    {rowsPermintaan.map((p, idx) => {
                      const isLast = idx === rowsPermintaan.length - 1;
                      return (
                        <tr
                          key={p.id}
                          className={!isLast ? "border-b border-[#F0F0F0]" : ""}
                        >
                          <td className="px-3 py-3">
                            <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                              {p.id}
                            </p>
                            <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                              {p.pembeli}
                            </p>
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#203320]">
                            {p.komoditas} Grade {p.grade}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#3A3A3A]">
                            {formatKg(p.jumlah)}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#203320]">
                            {formatRupiah(p.anggaran)}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#203320]">
                            {formatTanggal(p.jadwal)}
                          </td>
                          <td className="px-3 py-3">
                            <StatusTeks
                              status={p.status}
                              label={statusInfo(p.status).label}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TableFoot count={rowsPermintaan.length} unit="permintaan" />
            </>
          )}
        </Card>
      </div>
    </PageGate>
  );
}
