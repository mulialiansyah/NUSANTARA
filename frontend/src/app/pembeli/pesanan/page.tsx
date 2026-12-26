"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Info, X } from "lucide-react";
import {
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  PageGate,
  StatusBadge,
  StatusText,
  TextArea,
} from "@/components/pembeli-v2/ui";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { Toast } from "@/components/ui/Toast";
import { usePageState } from "@/lib/page-state";
import {
  bisaBatalPesanan,
  bisaVerifikasi,
  cancelPesanan,
  formatKg,
  formatRupiah,
  formatTanggal,
  usePembeliStore,
  verifikasiPesanan,
  type Pesanan,
} from "@/lib/pembeli-store";

const pengirimanSteps = [
  { key: "PROCESSING", label: "Diproses" },
  { key: "READY_TO_SHIP", label: "Siap kirim" },
  { key: "SHIPPED", label: "Dalam perjalanan" },
  { key: "DELIVERED", label: "Sampai" },
] as const;

const tableHeaders = ["Pesanan", "Komoditas", "Jadwal kirim", "Status", "Aksi"];

export default function PembeliPesananPage() {
  const pageState = usePageState();
  const { pesanan } = usePembeliStore();

  const [cancelTarget, setCancelTarget] = useState<Pesanan | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const [detailOrder, setDetailOrder] = useState<Pesanan | null>(null);
  const [verifTarget, setVerifTarget] = useState<Pesanan | null>(null);
  const [catatan, setCatatan] = useState("");
  const [fotoName, setFotoName] = useState<string | null>(null);
  const [catatanError, setCatatanError] = useState<string | null>(null);
  const [fotoError, setFotoError] = useState<string | null>(null);
  const [confirmVerif, setConfirmVerif] = useState(false);
  const [verifBusy, setVerifBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [banner, setBanner] = useState<{ tone: "lime" | "red"; text: string } | null>(null);

  useEffect(() => {
    if (!detailOrder) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailOrder(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailOrder]);

  useEffect(() => {
    if (!verifTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (confirmVerif) {
        if (!verifBusy) setConfirmVerif(false);
      } else {
        setVerifTarget(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [verifTarget, confirmVerif, verifBusy]);

  function handleCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    setTimeout(() => {
      cancelPesanan(cancelTarget.id);
      setCancelling(false);
      setBanner({
        tone: "red",
        text: `Pesanan ${cancelTarget.id} dibatalkan sebelum barang keluar gudang. Stok Mitra yang tadi ditahan sudah dilepas kembali.`,
      });
      setCancelTarget(null);
    }, 700);
  }

  function pickFoto(file: File | undefined) {
    setFotoError(null);
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFotoError("Format foto harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFotoError("Ukuran foto maksimal 5 MB.");
      return;
    }
    setFotoName(file.name);
  }

  function submitVerifikasi() {
    const eCatatan = catatan.trim().length < 5 ? "Tulis catatan penerimaan (minimal 5 karakter)." : null;
    const eFoto = !fotoName ? "Lampirkan foto bukti penerimaan." : null;
    setCatatanError(eCatatan);
    setFotoError(eFoto);
    if (eCatatan || eFoto) return;
    setConfirmVerif(true);
  }

  function handleVerifikasi() {
    if (!verifTarget) return;
    setVerifBusy(true);
    setTimeout(() => {
      verifikasiPesanan(verifTarget.id, catatan.trim(), fotoName ?? "");
      setVerifBusy(false);
      setBanner({
        tone: "lime",
        text: `Penerimaan ${verifTarget.id} diverifikasi. Pesanan berstatus Selesai (COMPLETED).`,
      });
      setConfirmVerif(false);
      setVerifTarget(null);
      setCatatan("");
      setFotoName(null);
      setCatatanError(null);
      setFotoError(null);
      if (fileRef.current) fileRef.current.value = "";
    }, 700);
  }

  const detailStepIndex = detailOrder
    ? pengirimanSteps.findIndex((s) => s.key === detailOrder.pengiriman)
    : -1;

  const [statusFilter, setStatusFilter] = useState<
    "SEMUA" | "ACTIVE" | "CANCELLED" | "COMPLETED"
  >("SEMUA");
  const [cari, setCari] = useState("");
  const statusTabs: {
    key: "SEMUA" | "ACTIVE" | "CANCELLED" | "COMPLETED";
    label: string;
    count: number;
  }[] = [
    { key: "SEMUA", label: "Semua", count: pesanan.length },
    { key: "ACTIVE", label: "Berjalan", count: pesanan.filter((o) => o.status === "ACTIVE").length },
    { key: "CANCELLED", label: "Dibatalkan", count: pesanan.filter((o) => o.status === "CANCELLED").length },
    { key: "COMPLETED", label: "Selesai", count: pesanan.filter((o) => o.status === "COMPLETED").length },
  ];
  const q = cari.trim().toLowerCase();
  const filtered = pesanan.filter((o) => {
    if (statusFilter !== "SEMUA" && o.status !== statusFilter) return false;
    if (!q) return true;
    return `${o.id} ${o.komoditas} ${o.permintaanId} ${o.penawaranId}`.toLowerCase().includes(q);
  });

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {banner && (
          <Toast
            tone={banner.tone === "lime" ? "success" : "danger"}
            title={banner.tone === "lime" ? undefined : "Dibatalkan"}
            onClose={() => setBanner(null)}
          >
            {banner.text}
          </Toast>
        )}

        {pesanan.length === 0 ? (
          <EmptyState
            title="Belum ada pesanan"
            desc="Pesanan muncul setelah kamu menyetujui penawaran dari Mitra Niaga."
          />
        ) : (
          <>
            <div
              role="tablist"
              aria-label="Filter status pesanan"
              className="no-scrollbar flex gap-5 overflow-x-auto border-b border-[#E3E3E3] sm:gap-8"
            >
              {statusTabs.map((t) => {
                const active = statusFilter === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(t.key)}
                    className={`relative shrink-0 cursor-pointer pt-1 pb-3 font-sans text-[13px] font-bold whitespace-nowrap transition-colors ${
                      active ? "text-[#203320]" : "text-[#9A9A9A] hover:text-[#696969]"
                    }`}
                  >
                    {t.label} ({t.count})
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
              placeholder="Cari ID atau komoditas..."
              label="Cari pesanan"
            />

            <Card className="min-w-0">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-1.5 px-4 py-10 text-center">
                  <p className="font-sans text-[13px] font-semibold text-[#203320]">
                    Tidak ada pesanan di filter ini
                  </p>
                  <p className="max-w-[360px] font-sans text-[12px] leading-[17px] text-[#696969]">
                    Coba ubah kata kunci pencarian atau pilih filter status yang lain.
                  </p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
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
                  {filtered.map((o, idx) => {
                    const isLast = idx === filtered.length - 1;
                    return (
                      <tr
                        key={o.id}
                        className={!isLast ? "border-b border-[#F0F0F0]" : ""}
                      >
                          <td className="px-3 py-3">
                            <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                              {o.id}
                            </p>
                            <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                              {o.permintaanId} · {o.penawaranId}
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
                            {formatTanggal(o.jadwal)}
                          </td>
                          <td className="px-3 py-3">
                            <StatusText status={o.status} />
                          </td>
                          <td className="px-3 py-3 text-right">
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setDetailOrder(o)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                              >
                                <Info aria-hidden="true" className="h-3.5 w-3.5" />
                                Detail
                              </button>
                              {o.status === "ACTIVE" && bisaBatalPesanan(o) && (
                                <button
                                  type="button"
                                  onClick={() => setCancelTarget(o)}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#B3261E] transition-colors hover:bg-[#FDF0F0]"
                                >
                                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                                  Batalkan
                                </button>
                              )}
                              {o.status === "ACTIVE" && bisaVerifikasi(o) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVerifTarget(o);
                                    setCatatan("");
                                    setFotoName(null);
                                    setCatatanError(null);
                                    setFotoError(null);
                                  }}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#D0EE7C] px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#C5E56A]"
                                >
                                  <Camera aria-hidden="true" className="h-3.5 w-3.5" />
                                  Verifikasi Terima
                                </button>
                              )}
                              {o.status === "ACTIVE" && !bisaBatalPesanan(o) && !bisaVerifikasi(o) && (
                                <span className="font-sans text-[11px] text-[#9A9A9A]">
                                  {o.pengiriman === "SHIPPED"
                                    ? "Sudah keluar gudang"
                                    : "Tidak ada aksi"}
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
                  <p className="mt-3 border-t border-[#EFEFEF] pt-3 text-center font-sans text-[11.5px] text-[#696969]">
                    {filtered.length} pesanan
                  </p>
                </>
              )}
            </Card>
          </>
        )}
      </div>

      {/* Drawer kanan: Detail Pesanan */}
      {detailOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pesanan-drawer-title"
          className="fixed inset-0 z-50"
        >
          <button
            type="button"
            aria-label="Tutup panel"
            onClick={() => setDetailOrder(null)}
            className="animate-overlay-in absolute inset-0 cursor-default bg-[#16211A]/45"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-white shadow-[-24px_0_60px_rgba(22,33,26,0.28)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100dvh-32px)] sm:rounded-[24px]">
            {/* Header bar: tombol tutup + status */}
            <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] px-5 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                aria-label="Tutup"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
              <StatusBadge status={detailOrder.status} />
            </div>

            {/* Isi (scroll internal) */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <h2
                id="pesanan-drawer-title"
                className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
              >
                Detail Pesanan
              </h2>
              <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                {detailOrder.id} — {detailOrder.komoditas} Grade {detailOrder.grade}{" "}
                {formatKg(detailOrder.jumlah)}.
              </p>

              <p className="mt-5 font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                Pengiriman
              </p>
              <div className="mt-2 flex items-center justify-between gap-3 py-2">
                <span className="font-sans text-[12px] text-[#696969]">Status pengiriman</span>
                <StatusBadge status={detailOrder.pengiriman} />
              </div>

              {detailOrder.status !== "CANCELLED" && (
                <ol className="relative mt-4 flex w-full items-start">
                  <span
                    aria-hidden="true"
                    className="absolute top-3.5 right-[12.5%] left-[12.5%] h-[2px] -translate-y-1/2 bg-[#E7E7E7]"
                  />
                  {pengirimanSteps.map((s, i) => {
                    const bubble =
                      i < detailStepIndex
                        ? "bg-[#203320] text-[#D0EE7C]"
                        : i === detailStepIndex
                          ? "bg-[#D0EE7C] text-[#203320] ring-4 ring-[#D0EE7C]/30"
                          : "bg-[#EFEFEF] text-[#8A8A8A]";
                    return (
                      <li
                        key={s.key}
                        className="relative z-10 flex flex-1 flex-col items-center px-1 text-center"
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-sans text-[11px] font-extrabold ${bubble}`}
                        >
                          {i + 1}
                        </span>
                        <p
                          className={`mt-2 font-sans text-[10.5px] leading-tight font-semibold ${
                            i <= detailStepIndex ? "text-[#203320]" : "text-[#8A8A8A]"
                          }`}
                        >
                          {s.label}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              )}

              {detailOrder.status === "CANCELLED" && (
                <div className="mt-4 rounded-[12px] border border-[#F3C6C6] bg-[#FDF0F0] px-3.5 py-2.5 font-sans text-[11.5px] leading-[16px] text-[#9B1C1C]">
                  Dibatalkan sebelum barang keluar gudang — stok Mitra yang tadi ditahan sudah
                  dilepas kembali.
                </div>
              )}

              {detailOrder.status === "COMPLETED" && (
                <div className="mt-4 rounded-[12px] border border-[#CBE79A] bg-[#F1FADF] px-3.5 py-2.5 font-sans text-[11.5px] leading-[16px] text-[#203320]">
                  Selesai (COMPLETED) — diterima dengan catatan: “{detailOrder.catatanTerima}”
                  {detailOrder.fotoTerima ? ` · foto: ${detailOrder.fotoTerima}` : ""}
                </div>
              )}

              <div className="my-5 h-px w-full bg-[#F0F0F0]" />

              <p className="font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                Detail pesanan
              </p>
              <div className="mt-2">
                {[
                  { label: "No. Pesanan", value: detailOrder.id },
                  { label: "Komoditas", value: `${detailOrder.komoditas} Grade ${detailOrder.grade}` },
                  { label: "Jumlah", value: formatKg(detailOrder.jumlah) },
                  { label: "Permintaan", value: detailOrder.permintaanId },
                  { label: "Penawaran", value: detailOrder.penawaranId },
                  { label: "Jadwal kirim", value: formatTanggal(detailOrder.jadwal) },
                  { label: "Total barang", value: formatRupiah(detailOrder.total) },
                  { label: "Ongkir", value: formatRupiah(detailOrder.ongkir) },
                  { label: "Total bayar", value: formatRupiah(detailOrder.total + detailOrder.ongkir) },
                ].map((r) => (
                  <div
                    key={r.label}
                    className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] py-2.5"
                  >
                    <span className="font-sans text-[12px] text-[#696969]">{r.label}</span>
                    <span className="text-right font-sans text-[12.5px] font-semibold text-[#203320]">
                      {r.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="my-5 h-px w-full bg-[#F0F0F0]" />

              <p className="font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                Pembayaran
              </p>
              <div className="mt-2 flex items-center justify-between gap-3 py-2">
                <span className="font-sans text-[12px] text-[#696969]">Status pembayaran</span>
                <StatusBadge status={detailOrder.pembayaran} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drawer kanan: Verifikasi Penerimaan */}
      {verifTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="verif-drawer-title"
          className="fixed inset-0 z-50"
        >
          <button
            type="button"
            aria-label="Tutup panel"
            onClick={() => setVerifTarget(null)}
            className="animate-overlay-in absolute inset-0 cursor-default bg-[#16211A]/45"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-white shadow-[-24px_0_60px_rgba(22,33,26,0.28)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100dvh-32px)] sm:rounded-[24px]">
            {/* Header bar: tombol tutup + status */}
            <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] px-5 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => setVerifTarget(null)}
                aria-label="Tutup"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
              <StatusBadge status={verifTarget.status} />
            </div>

            {/* Isi (scroll internal) */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <h2
                id="verif-drawer-title"
                className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
              >
                Verifikasi Penerimaan
              </h2>
              <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                {verifTarget.id} — {verifTarget.komoditas} Grade {verifTarget.grade} ·{" "}
                {formatKg(verifTarget.jumlah)}
              </p>

              <div className="mt-5 flex flex-col gap-3.5">
                <Field
                  label="Catatan penerimaan"
                  htmlFor={`catatan-${verifTarget.id}`}
                  error={catatanError ?? undefined}
                >
                  <TextArea
                    id={`catatan-${verifTarget.id}`}
                    value={catatan}
                    onChange={setCatatan}
                    placeholder="Contoh: 500 kg tomat sesuai pesanan, 3 kg busuk tidak kami terima."
                    rows={3}
                    invalid={Boolean(catatanError)}
                  />
                </Field>

                <Field
                  label="Foto bukti penerimaan"
                  htmlFor={`foto-${verifTarget.id}`}
                  hint="JPG/PNG/WebP · maks 5 MB"
                  error={fotoError ?? undefined}
                >
                  <div className="flex items-center gap-3">
                    <input
                      ref={fileRef}
                      id={`foto-${verifTarget.id}`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      capture="environment"
                      className="sr-only"
                      onChange={(e) => {
                        pickFoto(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                    <label
                      htmlFor={`foto-${verifTarget.id}`}
                      className={`flex h-[84px] w-[118px] cursor-pointer flex-col items-center justify-center gap-[5px] rounded-[14px] text-center ${
                        fotoError
                          ? "border-[1.5px] border-dashed border-[#E4A6A6] bg-[#FDF7F7] text-[#B3261E]"
                          : "border-[1.5px] border-dashed border-[#D9D9D4] bg-white text-[#9A9A9A]"
                      }`}
                    >
                      <Camera aria-hidden="true" className="h-[22px] w-[22px]" />
                      <span className="text-center text-[10.5px] leading-tight font-semibold">
                        {fotoName ? "Ganti foto" : "Ambil / pilih foto"}
                      </span>
                    </label>
                    {fotoName && (
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-sans text-[12px] font-semibold text-[#203320]">
                          {fotoName}
                        </span>
                        <span className="mt-0.5 block font-sans text-[11px] text-[#696969]">
                          Siap dikirim sebagai bukti terima.
                        </span>
                      </span>
                    )}
                  </div>
                </Field>
              </div>
            </div>

            {/* Footer aksi */}
            <div className="border-t border-[#F0F0F0] px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={submitVerifikasi}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D0EE7C] px-5 py-3 font-sans text-[14px] font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#C5E56A]"
              >
                Kirim Verifikasi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dialog batalkan pesanan */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Batalkan pesanan ini?"
        message="Barang belum keluar gudang, jadi pesanan masih bisa dibatalkan. Stok Mitra yang tadi ditahan akan dilepas kembali dan pesanan berstatus Dibatalkan."
        detail={
          cancelTarget && (
            <>
              <strong className="font-sans">{cancelTarget.id}</strong> ·{" "}
              {cancelTarget.komoditas} {formatKg(cancelTarget.jumlah)} · Ongkir{" "}
              {formatRupiah(cancelTarget.ongkir)}
            </>
          )
        }
        confirmLabel="Ya, batalkan pesanan"
        loading={cancelling}
        onConfirm={handleCancel}
        onClose={() => setCancelTarget(null)}
      />

      {/* Dialog konfirmasi verifikasi terima */}
      <ConfirmDialog
        open={confirmVerif}
        tone="lime"
        title="Konfirmasi penerimaan?"
        message="Pastikan barang sudah diterima dan sesuai. Pesanan akan berstatus Selesai (COMPLETED) beserta foto dan catatanmu."
        detail={
          verifTarget && (
            <>
              <strong className="font-sans">{verifTarget.id}</strong> ·{" "}
              {verifTarget.komoditas} {formatKg(verifTarget.jumlah)}
              <br />
              Catatan: {catatan.trim()}
              <br />
              Foto: {fotoName}
            </>
          )
        }
        confirmLabel="Ya, terima barang"
        loading={verifBusy}
        onConfirm={handleVerifikasi}
        onClose={() => setConfirmVerif(false)}
      />
    </PageGate>
  );
}
