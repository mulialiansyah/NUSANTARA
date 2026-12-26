"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import {
  Card,
  EmptyState,
  PageGate,
  TableFoot,
  TableHead,
} from "@/components/admin-v2/ui";
import { formatWaktu, useAdminStore } from "@/lib/admin-store";
import { usePageState } from "@/lib/page-state";

function unduhCsv(rows: { waktu: string; pelaku: string; aksi: string; objek: string; detail: string }[]) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const baris = [
    ["waktu", "pelaku", "aksi", "objek", "detail"].join(","),
    ...rows.map((r) => [r.waktu, r.pelaku, r.aksi, r.objek, r.detail].map(esc).join(",")),
  ];
  const blob = new Blob([baris.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `audit-log-nusantara-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function AdminAuditLogPage() {
  const pageState = usePageState();
  const { audit } = useAdminStore();

  const [pelaku, setPelaku] = useState("SEMUA");
  const [aksi, setAksi] = useState("SEMUA");
  const [cari, setCari] = useState("");

  const daftarPelaku = useMemo(
    () => Array.from(new Set(audit.map((l) => l.pelaku))),
    [audit],
  );
  const daftarAksi = useMemo(
    () => Array.from(new Set(audit.map((l) => l.aksi))),
    [audit],
  );

  const rows = audit.filter((l) => {
    if (pelaku !== "SEMUA" && l.pelaku !== pelaku) return false;
    if (aksi !== "SEMUA" && l.aksi !== aksi) return false;
    const q = cari.trim().toLowerCase();
    if (q && !`${l.aksi} ${l.objek} ${l.detail}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-11 min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-[#E3E3E3] bg-white px-3.5 sm:max-w-[300px]">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#9A9A9A]" />
            <input
              type="text"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari aksi atau objek..."
              aria-label="Cari log"
              className="min-w-0 flex-1 bg-transparent font-sans text-[13px] text-[#203320] placeholder:text-[#9A9A9A] focus:outline-none"
            />
          </div>

          <select
            value={pelaku}
            onChange={(e) => setPelaku(e.target.value)}
            aria-label="Filter pelaku"
            className="h-11 cursor-pointer rounded-xl border border-[#E3E3E3] bg-white px-3.5 font-sans text-[13px] font-semibold text-[#203320] focus:border-[#203320] focus:outline-none"
          >
            <option value="SEMUA">Semua pelaku</option>
            {daftarPelaku.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={aksi}
            onChange={(e) => setAksi(e.target.value)}
            aria-label="Filter aksi"
            className="h-11 cursor-pointer rounded-xl border border-[#E3E3E3] bg-white px-3.5 font-sans text-[13px] font-semibold text-[#203320] focus:border-[#203320] focus:outline-none"
          >
            <option value="SEMUA">Semua aksi</option>
            {daftarAksi.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => unduhCsv(rows)}
            disabled={rows.length === 0}
            className={`inline-flex h-11 items-center gap-2 rounded-xl px-4 font-sans text-[13px] font-semibold transition-colors ${
              rows.length === 0
                ? "cursor-not-allowed bg-[#EFEFEF] text-[#9A9A9A]"
                : "cursor-pointer bg-[#D0EE7C] text-black hover:bg-[#C5E56A]"
            }`}
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            Ekspor CSV
          </button>
        </div>

        <Card className="min-w-0">
          {rows.length === 0 ? (
            <EmptyState
              title="Tidak ada log di filter ini"
              desc="Coba ubah kata kunci atau pilih filter pelaku/aksi yang lain."
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <TableHead headers={["Waktu", "Pelaku", "Aksi", "Objek", "Detail"]} />
                  <tbody>
                    {rows.map((l, idx) => {
                      const isLast = idx === rows.length - 1;
                      return (
                        <tr
                          key={l.id}
                          className={!isLast ? "border-b border-[#F0F0F0]" : ""}
                        >
                          <td className="px-3 py-3 font-sans text-[12px] whitespace-nowrap text-[#696969]">
                            {formatWaktu(l.waktu)}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#203320]">
                            {l.pelaku}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] font-semibold whitespace-nowrap text-[#3A3A3A]">
                            {l.aksi}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#203320]">
                            {l.objek}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12px] leading-[17px] text-[#696969]">
                            {l.detail}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TableFoot count={rows.length} unit="log" />
            </>
          )}
        </Card>
      </div>
    </PageGate>
  );
}
