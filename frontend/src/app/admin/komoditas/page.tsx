"use client";

import { useEffect, useState } from "react";
import { Pencil, X } from "lucide-react";
import {
  Card,
  EmptyState,
  PageGate,
  TableFoot,
  TableHead,
} from "@/components/admin-v2/ui";
import { Toast } from "@/components/ui/Toast";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { ubahKomoditas } from "@/lib/admin-store";
import { usePageState } from "@/lib/page-state";
import { formatTanggal, useSharedStore } from "@/lib/shared-store";

const asalLabel: Record<string, string> = {
  SEED: "Bawaan demo",
  PERMINTAAN: "Dari permintaan",
  LISTING: "Dari panen petani",
  MANUAL: "Ditambah admin",
};

export default function AdminKomoditasPage() {
  const pageState = usePageState();
  const { komoditas } = useSharedStore();

  const [cari, setCari] = useState("");
  const [editKode, setEditKode] = useState<string | null>(null);
  const [satuan, setSatuan] = useState("kg");
  const [shelf, setShelf] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ tone: "lime" | "red"; text: string } | null>(null);

  const q = cari.trim().toLowerCase();
  const filtered = q
    ? komoditas.filter((k) => `${k.nama} ${k.kode}`.toLowerCase().includes(q))
    : komoditas;

  const active = komoditas.find((k) => k.kode === editKode) ?? null;

  useEffect(() => {
    if (!active) return;
    setSatuan(active.satuan);
    setShelf(active.shelfLifeDays === null ? "" : String(active.shelfLifeDays));
    setError(null);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditKode(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  function simpan() {
    if (!active) return;
    const nilaiShelf = shelf.trim();
    if (nilaiShelf !== "") {
      const n = Number(nilaiShelf);
      if (!Number.isFinite(n) || n <= 0 || !Number.isInteger(n)) {
        setError("Umur simpan harus bilangan bulat lebih dari 0, atau dikosongkan.");
        return;
      }
    }
    ubahKomoditas(active.kode, {
      satuan: satuan.trim() || "kg",
      shelfLifeDays: nilaiShelf === "" ? null : Number(nilaiShelf),
    });
    setBanner({
      tone: "lime",
      text: `Komoditas ${active.nama} diperbarui — satuan ${satuan.trim() || "kg"}, umur simpan ${
        nilaiShelf === "" ? "tanpa batas" : `${nilaiShelf} hari`
      }.`,
    });
    setEditKode(null);
  }

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {banner && (
          <Toast tone={banner.tone === "lime" ? "success" : "danger"} onClose={() => setBanner(null)}>
            {banner.text}
          </Toast>
        )}

        <ListToolbar
          value={cari}
          onChange={setCari}
          placeholder="Cari nama atau kode komoditas..."
          label="Cari komoditas"
        />

        <Card className="min-w-0">
          {komoditas.length === 0 ? (
            <EmptyState
              title="Belum ada komoditas"
              desc="Komoditas baru otomatis tercatat saat Pembeli membuat permintaan atau Petani mencatat panen."
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="Tidak ada hasil pencarian"
              desc="Coba kata kunci lain atau hapus pencarian."
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <TableHead
                    headers={["Komoditas", "Satuan", "Umur simpan", "Asal data", "Dibuat", "Aksi"]}
                  />
                  <tbody>
                    {filtered.map((k, idx) => {
                      const isLast = idx === filtered.length - 1;
                      return (
                        <tr
                          key={k.kode}
                          className={!isLast ? "border-b border-[#F0F0F0]" : ""}
                        >
                          <td className="px-3 py-3">
                            <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                              {k.nama}
                            </p>
                            <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                              {k.kode}
                            </p>
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#3A3A3A]">
                            {k.satuan}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#203320]">
                            {k.shelfLifeDays === null ? (
                              <span className="text-[#9A9A9A]">Tanpa batas</span>
                            ) : (
                              `${k.shelfLifeDays} hari`
                            )}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#3A3A3A]">
                            {asalLabel[k.dibuatDari] ?? k.dibuatDari}
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#696969]">
                            {formatTanggal(k.dibuatPada)}
                          </td>
                          <td className="px-3 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setEditKode(k.kode)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                            >
                              <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                              Ubah
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TableFoot count={filtered.length} unit="komoditas" />
            </>
          )}
        </Card>

        {/* Drawer ubah komoditas */}
        {active && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="komoditas-drawer-title"
            className="fixed inset-0 z-50"
          >
            <button
              type="button"
              aria-label="Tutup panel"
              onClick={() => setEditKode(null)}
              className="animate-overlay-in absolute inset-0 cursor-default bg-[#16211A]/45"
            />
            <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-white shadow-[-24px_0_60px_rgba(22,33,26,0.28)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100dvh-32px)] sm:rounded-[24px]">
              <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] px-5 py-3 sm:px-6">
                <button
                  type="button"
                  onClick={() => setEditKode(null)}
                  aria-label="Tutup"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320]"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
                <span className="rounded-full bg-[#F1F1EF] px-2.5 py-1 font-sans text-[10px] font-bold tracking-[0.5px] text-[#203320] uppercase">
                  Master Komoditas
                </span>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                <h2
                  id="komoditas-drawer-title"
                  className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
                >
                  Ubah {active.nama}
                </h2>
                <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                  {active.kode} · tercatat sejak {formatTanggal(active.dibuatPada)} ·
                  asal {asalLabel[active.dibuatDari] ?? active.dibuatDari}
                </p>

                <div className="mt-5 flex flex-col gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-sans text-[12.5px] font-semibold text-[#3A3A3A]">
                      Nama komoditas
                    </span>
                    <input
                      type="text"
                      value={active.nama}
                      disabled
                      className="w-full rounded-xl border border-[#E3E3E3] bg-[#F6F6F6] px-3.5 py-3 font-sans text-[13px] text-[#9A9A9A]"
                    />
                    <span className="font-sans text-[11px] text-[#9A9A9A]">
                      Nama mengikuti permintaan/panen dan tidak diubah manual.
                    </span>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-sans text-[12.5px] font-semibold text-[#3A3A3A]">
                      Satuan
                    </span>
                    <input
                      type="text"
                      value={satuan}
                      onChange={(e) => {
                        setSatuan(e.target.value);
                        setError(null);
                      }}
                      placeholder="kg"
                      className="w-full rounded-xl border border-[#E3E3E3] bg-[#FBFBFB] px-3.5 py-3 font-sans text-[13px] text-[#203320] focus:border-[#203320] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-sans text-[12.5px] font-semibold text-[#3A3A3A]">
                      Umur simpan (hari)
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={shelf}
                      onChange={(e) => {
                        setShelf(e.target.value);
                        setError(null);
                      }}
                      placeholder="Kosongkan jika tanpa batas"
                      className="w-full rounded-xl border border-[#E3E3E3] bg-[#FBFBFB] px-3.5 py-3 font-sans text-[13px] text-[#203320] focus:border-[#203320] focus:bg-white focus:outline-none"
                    />
                    <span className="font-sans text-[11px] text-[#9A9A9A]">
                      Dipakai petani untuk memperkirakan batas jual hasil panen.
                    </span>
                    {error && (
                      <span className="font-sans text-[11.5px] text-[#B3261E]">{error}</span>
                    )}
                  </label>
                </div>

                <div className="mt-5 rounded-xl border border-[#EFEFEF] bg-[#FBFBFB] p-3.5">
                  <p className="font-sans text-[11.5px] leading-[16px] text-[#696969]">
                    Perubahan langsung tersimpan di data demo dan tercatat di
                    Audit Log sebagai pelaku <b>Admin Nusantara</b>.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#F0F0F0] px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={() => setEditKode(null)}
                  className="cursor-pointer rounded-xl border border-[#E3E3E3] bg-white px-5 py-3 font-sans text-[14px] font-semibold text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={simpan}
                  className="cursor-pointer rounded-xl bg-[#D0EE7C] px-5 py-3 font-sans text-[14px] font-semibold text-black transition-colors hover:bg-[#C5E56A]"
                >
                  Simpan perubahan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageGate>
  );
}
