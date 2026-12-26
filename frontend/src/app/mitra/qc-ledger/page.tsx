"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Info,
  Loader,
  Minus,
  Sprout,
  X,
} from "lucide-react";
import {
  Card,
  CardHead,
  Pill,
  PriButton,
  QcCaptureSlot,
} from "@/components/mitra/ui";
import {
  checkWithServer,
  isBlocked,
  readProvenance,
  statusLabels,
  type AiCheckResult,
  type Provenance,
} from "@/lib/provenance";

const batches = [
  { initial: "A", name: "Petani A", code: "TMT-001", grade: "A", amount: "200 kg" },
  { initial: "B", name: "Petani B", code: "TMT-002", grade: "A", amount: "150 kg" },
];

const qcChecks = [
  "Kemasan utuh, tidak ada yang sobek",
  "Tidak ada tanda busuk atau layu",
  "Sesuai grade A — 500 kg",
];

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 3 * 1024 * 1024;

type SlotKey = "incoming" | "check" | "extra";

type Slot = {
  preview: string | null;
  provenance: Provenance | null;
  error: string | null;
};

const emptySlot: Slot = { preview: null, provenance: null, error: null };

const slotMeta: Record<SlotKey, { id: string; label: string; sub: string }> = {
  incoming: { id: "qc-incoming", label: "Foto barang datang", sub: "Wajib" },
  check: { id: "qc-check", label: "Foto hasil cek", sub: "Wajib" },
  extra: { id: "qc-extra", label: "Tambah foto", sub: "Opsional" },
};

export default function MitraQcLedgerPage() {
  const [slots, setSlots] = useState<Record<SlotKey, Slot>>({
    incoming: emptySlot,
    check: emptySlot,
    extra: emptySlot,
  });
  const [detailBatch, setDetailBatch] = useState<(typeof batches)[number] | null>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  useEffect(() => {
    if (!detailBatch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailBatch(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailBatch]);

  async function handleSelect(key: SlotKey, file: File) {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setSlots((s) => ({
        ...s,
        [key]: { ...emptySlot, error: "Format harus JPG, PNG, atau WEBP." },
      }));
      return;
    }
    if (file.size > MAX_SIZE) {
      setSlots((s) => ({
        ...s,
        [key]: { ...emptySlot, error: "Ukuran foto melebihi 3 MB." },
      }));
      return;
    }

    const preview = URL.createObjectURL(file);
    urlsRef.current.push(preview);
    setSlots((s) => ({
      ...s,
      [key]: {
        preview,
        error: null,
        provenance: { status: "checking", detail: "Membaca metadata foto…" },
      },
    }));

    let local: Provenance;
    let server: AiCheckResult;
    try {
      [local, server] = await Promise.all([readProvenance(file), checkWithServer(file)]);
    } catch (err) {
      console.error("Verifikasi asal foto gagal:", err);
      setSlots((s) => {
        if (s[key].preview !== preview) return s;
        return {
          ...s,
          [key]: {
            ...s[key],
            provenance: {
              status: "unverified",
              detail: "Pemeriksaan gagal dijalankan, coba foto lagi.",
            },
          },
        };
      });
      return;
    }

    let result: Provenance;
    if (server.available && server.ai) {
      result = {
        status: "ai",
        detail: `Pemeriksaan AI${
          typeof server.score === "number" ? ` ${Math.round(server.score * 100)}%` : ""
        } · ${local.detail}`,
      };
    } else if (server.available) {
      result = { ...local, detail: `${local.detail} · lolos pemeriksaan AI` };
    } else {
      result = { ...local, detail: `${local.detail} · pemeriksaan AI belum aktif` };
    }

    setSlots((s) => {
      if (s[key].preview !== preview) return s;
      return { ...s, [key]: { ...s[key], provenance: result } };
    });
  }

  function handleRemove(key: SlotKey) {
    setSlots((s) => ({ ...s, [key]: emptySlot }));
  }

  const attached = (Object.keys(slots) as SlotKey[]).filter((k) => slots[k].preview);
  const failed = attached.filter(
    (k) => slots[k].provenance && isBlocked(slots[k].provenance.status),
  );
  const checking = attached.filter((k) => slots[k].provenance?.status === "checking");
  const passed = attached.length - failed.length - checking.length;
  const blocked = failed.length > 0 || checking.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-5 sm:p-6">
        <CardHead
          icon={Sprout}
          title="Barang Masuk & Stok"
          sub="Batch dari petani yang perlu dicek dan ringkasan stok setelah masuk"
        />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#EFEFEF] font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                <th className="py-2 pr-3 font-bold">Petani</th>
                <th className="py-2 pr-3 font-bold">Kode</th>
                <th className="py-2 pr-3 font-bold">Grade</th>
                <th className="py-2 pr-3 font-bold">Jumlah</th>
                <th className="py-2 pr-3 font-bold">Status</th>
                <th className="py-2 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr
                  key={b.code}
                  className="border-b border-[#F0F0F0] font-sans text-[12.5px] text-[#203320] last:border-b-0"
                >
                  <td className="py-3 pr-3 font-semibold">{b.name}</td>
                  <td className="py-3 pr-3 font-mono text-[11.5px] text-[#3A3A3A]">{b.code}</td>
                  <td className="py-3 pr-3">{b.grade}</td>
                  <td className="py-3 pr-3 font-semibold">{b.amount}</td>
                  <td className="py-3 pr-3">
                    <Pill tone="amber">Perlu dicek</Pill>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setDetailBatch(b)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                    >
                      <Info aria-hidden="true" className="h-3.5 w-3.5" />
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 font-sans text-[11.5px] leading-[17px] text-[#696969]">
          Semua batch menunggu konfirmasi kamu sebelum masuk hitungan stok.
        </p>

        <div className="mt-4 border-t border-[#F0F0F0] pt-1">
          <dl className="flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] py-3">
              <div>
                <dt className="font-sans text-[12.5px] text-[#696969]">Stok awal</dt>
                <p className="mt-0.5 font-sans text-[11px] text-[#9A9A9A]">
                  Stok bebas sebelum barang datang
                </p>
              </div>
              <dd className="font-sans text-[14px] font-bold text-[#203320]">150 kg</dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-3">
              <div>
                <dt className="font-sans text-[12.5px] text-[#696969]">Barang masuk</dt>
                <p className="mt-0.5 font-sans text-[11px] text-[#9A9A9A]">
                  Dari Petani A dan Petani B
                </p>
              </div>
              <dd className="font-sans text-[14px] font-bold text-[#3E7A2E]">+350 kg</dd>
            </div>
          </dl>
          <div className="mt-2 flex items-center justify-between rounded-[14px] bg-[#203320] px-4 py-3.5">
            <span className="font-sans text-[12px] text-white/80">Total stok setelah QC</span>
            <span className="font-sans text-[17px] font-extrabold text-[#D0EE7C]">500 kg</span>
          </div>
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <CardHead
          icon={Camera}
          title="Riwayat QC"
          sub="Ambil foto lewat kamera dan pastikan asalnya bukan tangkapan layar, hasil edit, atau gambar AI"
          right={<Pill tone="lime">Kondisi: Bagus</Pill>}
        />
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-0">
          <div className="min-w-0 flex-1 lg:pr-6">
            <div className="flex flex-wrap gap-3">
              {(Object.keys(slotMeta) as SlotKey[]).map((key) => (
                <QcCaptureSlot
                  key={key}
                  id={slotMeta[key].id}
                  label={slotMeta[key].label}
                  sub={slotMeta[key].sub}
                  preview={slots[key].preview}
                  provenance={slots[key].provenance}
                  error={slots[key].error}
                  onSelect={(file) => handleSelect(key, file)}
                  onRemove={() => handleRemove(key)}
                />
              ))}
            </div>
            <p className="mt-3 font-sans text-[11.5px] leading-[17px] text-[#696969]">
              {attached.length === 0
                ? "Belum ada foto. Ambil langsung dari kamera agar metadatanya terbaca."
                : `${passed} foto lolos verifikasi · ${failed.length} gagal`}
              {attached.length > 0 && checking.length > 0
                ? ` · ${checking.length} masih diperiksa`
                : ""}
            </p>
            {failed.length > 0 && (
              <p className="mt-1.5 font-sans text-[11.5px] leading-[17px] text-[#9B1C1C]">
                Ada foto yang gagal verifikasi. Hapus dan ambil ulang sebelum menyimpan QC.
              </p>
            )}
          </div>
          <div
            aria-hidden="true"
            className="hidden w-px shrink-0 self-stretch bg-[#F0F0F0] lg:block"
          />
          <div className="flex min-w-0 flex-1 flex-col lg:pl-6">
            <p className="font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
              Hasil pengecekan
            </p>
            <div className="mt-3 flex flex-col gap-2.5">
              {qcChecks.map((c) => (
                <div key={c} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[7px] border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563] shadow-[0_1px_4px_rgba(32,51,32,0.06)]"
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <p className="flex-1 font-sans text-[12.5px] leading-[18px] text-[#3A3A3A]">
                    {c}
                  </p>
                </div>
              ))}
            </div>

            <div className="my-4 h-px w-full bg-[#F0F0F0]" />

            <p className="font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
              Verifikasi asal foto
            </p>
            {attached.length === 0 ? (
              <p className="mt-2.5 font-sans text-[11.5px] leading-[17px] text-[#9A9A9A]">
                Belum ada foto untuk diverifikasi. Hasil asal tiap foto akan muncul di sini
                setelah kamu menambahkan foto.
              </p>
            ) : (
              <>
            <div className="mt-3 flex flex-col gap-3">
              {(Object.keys(slotMeta) as SlotKey[]).map((key) => {
                const preview = slots[key].preview;
                const p = slots[key].provenance;
                const state = !preview || !p ? "empty" : p.status;
                const Icon =
                  state === "empty" || state === "unverified"
                    ? Minus
                    : state === "checking"
                      ? Loader
                      : state === "camera"
                        ? Camera
                        : isBlocked(state as Provenance["status"])
                          ? X
                          : Check;
                const tone =
                  state === "empty"
                    ? "text-[#9A9A9A]"
                    : state === "camera"
                      ? "text-[#203320]"
                      : state === "screenshot"
                        ? "text-[#92400E]"
                        : state === "checking" || state === "unverified"
                          ? "text-[#696969]"
                          : "text-[#9B1C1C]";
                const statusText =
                  state === "empty" ? "Belum ada foto" : statusLabels[state as Provenance["status"]];
                return (
                  <div key={key} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[7px] border border-[#ECECE7] bg-[#F7F7F4] shadow-[0_1px_4px_rgba(32,51,32,0.06)] ${tone}`}
                    >
                      <Icon
                        className={`h-3 w-3 ${state === "checking" ? "animate-spin" : ""}`}
                        strokeWidth={2.5}
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-sans text-[12.5px] leading-[17px] font-semibold text-[#203320]">
                        {slotMeta[key].label}
                      </p>
                      <p className={`font-sans text-[11.5px] leading-[16px] font-bold ${tone}`}>
                        {statusText}
                      </p>
                      {p && preview && (
                        <p className="truncate font-sans text-[11px] leading-[15px] text-[#696969]" title={p.detail}>
                          {p.detail}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] px-3.5 py-3">
              <p className="font-sans text-[11.5px] leading-[17px] text-[#3A3A3A]">
                {blocked
                  ? `${failed.length} foto gagal verifikasi — Simpan QC terkunci sampai semua foto lolos.`
                  : `${passed} foto lolos verifikasi dari ${attached.length} terlampir.`}
              </p>
            </div>
              </>
            )}
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <PriButton variant="white">Batal</PriButton>
          <PriButton
            variant="lime"
            disabled={blocked}
            title={
              blocked
                ? "Ada foto yang belum lolos verifikasi asal foto"
                : "Simpan hasil QC"
            }
          >
            Simpan QC
          </PriButton>
        </div>
      </div>
      {blocked && (
        <p className="-mt-2 text-right font-sans text-[11.5px] text-[#9B1C1C]">
          Simpan QC terkunci sampai semua foto lolos verifikasi asal foto.
        </p>
      )}

      {/* Drawer kanan: Detail Batch */}
      {detailBatch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="batch-drawer-title"
          className="fixed inset-0 z-50"
        >
          <button
            type="button"
            aria-label="Tutup panel"
            onClick={() => setDetailBatch(null)}
            className="animate-overlay-in absolute inset-0 cursor-default bg-[#16211A]/45"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-white shadow-[-24px_0_60px_rgba(22,33,26,0.28)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100dvh-32px)] sm:rounded-[24px]">
            {/* Header bar: tombol tutup + status, dipisah garis dari judul & isi */}
            <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] px-5 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => setDetailBatch(null)}
                aria-label="Tutup"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
              <Pill tone="amber">Perlu dicek</Pill>
            </div>

            {/* Isi (scroll internal) */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              <h2
                id="batch-drawer-title"
                className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
              >
                Detail Batch
              </h2>
              <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                Batch {detailBatch.code} dari {detailBatch.name}.
              </p>

              <p className="mt-5 font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                Detail batch
              </p>
              <div className="mt-2">
                {[
                  { label: "Petani", value: detailBatch.name },
                  { label: "Kode batch", value: detailBatch.code },
                  { label: "Grade", value: detailBatch.grade },
                  { label: "Jumlah", value: detailBatch.amount },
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
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <span className="font-sans text-[12px] text-[#696969]">Status</span>
                  <Pill tone="amber">Perlu dicek</Pill>
                </div>
              </div>

              <div className="mt-4 rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] px-3.5 py-3">
                <p className="font-sans text-[11.5px] leading-[17px] text-[#3A3A3A]">
                  Menunggu konfirmasi QC kamu sebelum batch ini masuk hitungan stok.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
