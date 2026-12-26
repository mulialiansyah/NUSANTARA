"use client";

import { useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import {
  Card,
  CardHead,
  ConfirmDialog,
  PageGate,
} from "@/components/admin-v2/ui";
import { Toast } from "@/components/ui/Toast";
import { formatWaktu, resetDemo, useAdminStore } from "@/lib/admin-store";
import { usePageState } from "@/lib/page-state";

const yangDireset: { judul: string; detail: string }[] = [
  {
    judul: "Permintaan & pesanan pembeli",
    detail: "Permintaan, penawaran, pesanan, dan verifikasi penerimaan kembali seperti awal demo.",
  },
  {
    judul: "Panen & penawaran petani",
    detail: "Listing panen, penawaran masuk, dan riwayat transaksi petani dikembalikan.",
  },
  {
    judul: "Rencana agen Mitra",
    detail: "Proposal, keputusan persetujuan, dan stok Mitra kembali ke kondisi bawaan.",
  },
  {
    judul: "Master komoditas",
    detail: "Komoditas dinamis (termasuk yang baru dibuat) kembali ke daftar bawaan.",
  },
  {
    judul: "Akun & jalankan agen AI",
    detail: "Status akun dan daftar run AI kembali seperti awal. Audit log tidak dihapus.",
  },
];

export default function AdminResetDemoPage() {
  const pageState = usePageState();
  const { audit } = useAdminStore();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const terakhir = audit.find((l) => l.aksi === "Reset demo");

  function handleReset() {
    setBusy(true);
    setTimeout(() => {
      resetDemo();
      setBusy(false);
      setConfirm(false);
      setBanner(
        "Data demo sudah dikembalikan ke kondisi awal. Semua perubahan simulasi di dashboard lain ikut ter-reset.",
      );
    }, 700);
  }

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {banner && (
          <Toast tone="success" onClose={() => setBanner(null)}>
            {banner}
          </Toast>
        )}

        <Card className="border-[#F3C6C6]">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border border-[#F3C6C6] bg-[#FDF0F0] text-[#B3261E]"
            >
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-sans text-[16px] font-extrabold text-[#203320]">
                Hanya untuk demo
              </h2>
              <p className="mt-1.5 max-w-[640px] font-sans text-[12.5px] leading-[18px] text-[#696969]">
                Tombol ini menghapus semua perubahan simulasi yang dibuat selama
                sesi demo dan mengembalikan data ke kondisi awal. Pakai hanya
                saat presentasi atau pengujian — tidak ada data produksi di
                sini.
              </p>
              {terakhir && (
                <p className="mt-2 font-sans text-[11.5px] text-[#9A9A9A]">
                  Terakhir direset: {formatWaktu(terakhir.waktu)} oleh{" "}
                  {terakhir.pelaku}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setConfirm(true)}
              className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#B3261E] px-5 py-3 font-sans text-[14px] font-semibold text-white transition-colors hover:bg-[#9B1C1C] sm:w-auto"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              Reset Data Demo
            </button>
          </div>
        </Card>

        <Card>
          <CardHead
            title="Yang dikembalikan ke kondisi awal"
            sub="Setelah direset, semua dashboard kembali menampilkan data bawaan demo"
          />
          <ul className="mt-4">
            {yangDireset.map((item, i) => (
              <li
                key={item.judul}
                className={`flex items-start gap-3 py-3 ${
                  i < yangDireset.length - 1 ? "border-b border-[#F0F0F0]" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D0EE7C]"
                />
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-semibold text-[#203320]">
                    {item.judul}
                  </p>
                  <p className="mt-0.5 font-sans text-[12px] leading-[17px] text-[#696969]">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl border border-[#EFEFEF] bg-[#FBFBFB] px-4 py-3 font-sans text-[11.5px] leading-[16px] text-[#696969]">
            Reset ini sendiri tetap tercatat di Audit Log sebagai bukti
            aktivitas admin.
          </p>
        </Card>

        <ConfirmDialog
          open={confirm}
          title="Reset seluruh data demo?"
          message="Semua perubahan simulasi di dashboard Pembeli, Petani, dan Mitra akan hilang dan kembali ke kondisi awal."
          detail="Akun, audit log, dan riwayat aksi admin tetap tersimpan."
          confirmLabel="Ya, reset sekarang"
          tone="danger"
          loading={busy}
          onConfirm={handleReset}
          onClose={() => {
            if (!busy) setConfirm(false);
          }}
        />
      </div>
    </PageGate>
  );
}
