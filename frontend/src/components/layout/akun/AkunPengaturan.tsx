"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Globe, Lock, RotateCcw, Smartphone } from "lucide-react";
import {
  ubahNotifikasi,
  ubahPreferensi,
  useAkunStore,
  type RoleAkun,
} from "@/lib/akun";
import { cardCls, fieldCls, SectionTitle, Toggle } from "./parts";

const NOTIF_LABEL: Record<RoleAkun, Record<string, string>> = {
  mitra: {
    penawaranBaru: "Permintaan baru masuk",
    penawaranDijawab: "Jawaban penawaran dari pembeli",
    statusPesanan: "Perubahan status pengiriman",
    pengingatJadwal: "Pengingat jadwal kirim",
    ringkasanAi: "Ringkasan agen AI",
  },
  pembeli: {
    penawaranBaru: "Penawaran baru dari Mitra Niaga",
    penawaranDijawab: "Penawaran disetujui atau ditolak",
    statusPesanan: "Perubahan status pesanan",
    pengingatJadwal: "Pengingat jadwal kirim",
    ringkasanAi: "Ringkasan aktivitas",
  },
  petani: {
    penawaranBaru: "Penawaran masuk baru",
    penawaranDijawab: "Penawaran dijawab",
    statusPesanan: "Perubahan status listing",
    pengingatJadwal: "Pengingat jadwal panen",
    ringkasanAi: "Ringkasan Prediksi AI",
  },
  admin: {
    penawaranBaru: "Akun menunggu verifikasi",
    penawaranDijawab: "Transaksi baru",
    statusPesanan: "Agen AI gagal atau fallback",
    pengingatJadwal: "Audit log penting",
    ringkasanAi: "Ringkasan harian platform",
  },
};

interface ConfirmState {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export function AkunPengaturan({
  role,
  onResetDemo,
}: {
  role: RoleAkun;
  onResetDemo: () => void;
}) {
  const router = useRouter();
  const { preferensi } = useAkunStore();

  const [banner, setBanner] = useState<{ tone: "lime" | "red"; text: string } | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);

  // Ganti sandi
  const [sandiOpen, setSandiOpen] = useState(false);
  const [sandiLama, setSandiLama] = useState("");
  const [sandiBaru, setSandiBaru] = useState("");
  const [sandiKonfirmasi, setSandiKonfirmasi] = useState("");
  const [sandiError, setSandiError] = useState<string | null>(null);

  useEffect(() => {
    if (!confirm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirm(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirm]);

  function simpanSandi() {
    if (sandiLama.length < 1) return setSandiError("Sandi lama wajib diisi.");
    if (sandiBaru.length < 8) return setSandiError("Sandi baru minimal 8 karakter.");
    if (sandiBaru === sandiLama) return setSandiError("Sandi baru harus berbeda dari sandi lama.");
    if (sandiBaru !== sandiKonfirmasi)
      return setSandiError("Konfirmasi sandi baru tidak cocok.");
    setSandiError(null);
    setSandiOpen(false);
    setSandiLama("");
    setSandiBaru("");
    setSandiKonfirmasi("");
    setBanner({ tone: "lime", text: "Sandi berhasil diubah (simulasi)." });
  }

  return (
    <div className="flex flex-col gap-4">
      {banner && (
        <div
          role="status"
          className={`rounded-[14px] border px-4 py-3 font-sans text-[12.5px] leading-[18px] ${
            banner.tone === "lime"
              ? "border-[#CBE79A] bg-[#F1FADF] text-[#203320]"
              : "border-[#F3C6C6] bg-[#FDF0F0] text-[#9B1C1C]"
          }`}
        >
          {banner.text}
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        {/* Notifikasi */}
        <section className={cardCls}>
          <SectionTitle icon={Bell} title="Notifikasi" />
          <div className="mt-3 overflow-hidden rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB]">
            {(
              [
                "penawaranBaru",
                "penawaranDijawab",
                "statusPesanan",
                "pengingatJadwal",
                "ringkasanAi",
              ] as const
            ).map((key, i) => (
              <div
                key={key}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 ${
                  i > 0 ? "border-t border-[#EFEFEF]" : ""
                }`}
              >
                <span className="font-sans text-[12.5px] text-[#203320]">
                  {NOTIF_LABEL[role][key]}
                </span>
                <Toggle
                  label={NOTIF_LABEL[role][key]}
                  checked={preferensi.notifikasi[key]}
                  onChange={(v) => ubahNotifikasi({ [key]: v })}
                />
              </div>
            ))}
          </div>
          <p className="mt-3 font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#9A9A9A] uppercase">
            Kanal pengiriman
          </p>
          <div className="mt-1.5 overflow-hidden rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB]">
            <div className="flex items-center justify-between gap-3 border-b border-[#EFEFEF] px-3.5 py-2.5">
              <span className="font-sans text-[12.5px] text-[#203320]">
                Dalam aplikasi (selalu aktif)
              </span>
              <Toggle label="Dalam aplikasi" checked disabled onChange={() => {}} />
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-[#EFEFEF] px-3.5 py-2.5">
              <span className="font-sans text-[12.5px] text-[#203320]">Email</span>
              <Toggle
                label="Kanal email"
                checked={preferensi.notifikasi.kanalEmail}
                onChange={(v) => ubahNotifikasi({ kanalEmail: v })}
              />
            </div>
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              <span className="font-sans text-[12.5px] text-[#203320]">WhatsApp</span>
              <Toggle
                label="Kanal WhatsApp"
                checked={preferensi.notifikasi.kanalWhatsapp}
                onChange={(v) => ubahNotifikasi({ kanalWhatsapp: v })}
              />
            </div>
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-4">
          {/* Keamanan */}
          <section className={cardCls}>
            <SectionTitle icon={Lock} title="Keamanan" />
            <div className="mt-3 overflow-hidden rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB]">
              <button
                type="button"
                onClick={() => {
                  setSandiOpen((v) => !v);
                  setSandiError(null);
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[#F6F6F6]"
              >
                <span className="font-sans text-[12.5px] font-semibold text-[#203320]">
                  Ganti sandi
                </span>
                <span className="font-sans text-[11.5px] text-[#696969]">
                  {sandiOpen ? "Tutup" : "Ubah ›"}
                </span>
              </button>
              {sandiOpen && (
                <div className="flex flex-col gap-2.5 border-t border-[#EFEFEF] px-3.5 py-3">
                  <input
                    type="password"
                    aria-label="Sandi lama"
                    placeholder="Sandi lama"
                    value={sandiLama}
                    onChange={(e) => setSandiLama(e.target.value)}
                    className={fieldCls}
                  />
                  <input
                    type="password"
                    aria-label="Sandi baru"
                    placeholder="Sandi baru (min. 8 karakter)"
                    value={sandiBaru}
                    onChange={(e) => setSandiBaru(e.target.value)}
                    className={fieldCls}
                  />
                  <input
                    type="password"
                    aria-label="Konfirmasi sandi baru"
                    placeholder="Ulangi sandi baru"
                    value={sandiKonfirmasi}
                    onChange={(e) => setSandiKonfirmasi(e.target.value)}
                    className={fieldCls}
                  />
                  {sandiError && (
                    <p role="alert" className="font-sans text-[11.5px] text-[#B3261E]">
                      {sandiError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={simpanSandi}
                    className="cursor-pointer self-start rounded-xl bg-[#D0EE7C] px-4 py-2.5 font-sans text-[12.5px] font-semibold text-black transition-colors hover:bg-[#C5E56A]"
                  >
                    Simpan Sandi
                  </button>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFEF] px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Smartphone aria-hidden="true" className="h-4 w-4 shrink-0 text-[#696969]" />
                  <div className="min-w-0">
                    <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                      Perangkat ini
                    </p>
                    <p className="font-sans text-[10.5px] text-[#9A9A9A]">
                      Browser · sesi aktif sekarang
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setConfirm({
                      title: "Keluar dari semua perangkat?",
                      message: "Semua sesi aktif akan diakhiri dan kamu perlu masuk kembali.",
                      confirmLabel: "Ya, keluar semua",
                      onConfirm: () => {
                        setConfirm(null);
                        router.push("/login");
                      },
                    })
                  }
                  className="cursor-pointer rounded-lg border border-[#F3C6C6] bg-white px-3 py-1.5 font-sans text-[11.5px] font-semibold text-[#B3261E] transition-colors hover:bg-[#FDF0F0]"
                >
                  Keluar dari semua perangkat
                </button>
              </div>
            </div>
          </section>

          {/* Preferensi */}
          <section className={cardCls}>
            <SectionTitle icon={Globe} title="Preferensi" />
            <div className="mt-3 overflow-hidden rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB]">
              <div className="flex items-center justify-between gap-3 border-b border-[#EFEFEF] px-3.5 py-2.5">
                <span className="font-sans text-[12.5px] text-[#203320]">Bahasa</span>
                <select
                  aria-label="Bahasa"
                  value={preferensi.bahasa}
                  onChange={() => {}}
                  className="cursor-pointer rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11.5px] font-semibold text-[#203320] focus:outline-none"
                >
                  <option value="id">Bahasa Indonesia</option>
                </select>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-[#EFEFEF] px-3.5 py-2.5">
                <span className="font-sans text-[12.5px] text-[#203320]">Format tanggal</span>
                <select
                  aria-label="Format tanggal"
                  value={preferensi.formatTanggal}
                  onChange={(e) =>
                    ubahPreferensi({
                      formatTanggal: e.target.value as "panjang" | "iso",
                    })
                  }
                  className="cursor-pointer rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11.5px] font-semibold text-[#203320] focus:outline-none"
                >
                  <option value="panjang">24 Des 2026</option>
                  <option value="iso">2026-12-24</option>
                </select>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-[#EFEFEF] px-3.5 py-2.5">
                <span className="font-sans text-[12.5px] text-[#203320]">Satuan berat</span>
                <span className="font-sans text-[12px] font-semibold text-[#696969]">
                  Kilogram (kg)
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                <div className="min-w-0">
                  <span className="block font-sans text-[12.5px] text-[#203320]">
                    Tampilkan kontrol DEMO
                  </span>
                  <span className="block font-sans text-[10.5px] text-[#9A9A9A]">
                    Sakelar mode fallback/galat di Prediksi AI
                  </span>
                </div>
                <Toggle
                  label="Tampilkan kontrol DEMO"
                  checked={preferensi.tampilkanDemo}
                  onChange={(v) => ubahPreferensi({ tampilkanDemo: v })}
                />
              </div>
            </div>
            <p className="mt-3 font-sans text-[10.5px] leading-[15px] text-[#9A9A9A]">
              Perubahan preferensi tersimpan otomatis di perangkat ini (simulasi, belum
              dikirim ke backend).
            </p>
          </section>
        </div>
      </div>

      {/* Zona demo */}
      <section className={cardCls}>
        <SectionTitle icon={RotateCcw} title="Zona Demo" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] px-3.5 py-3">
          <div className="min-w-0">
            <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
              Reset data demo
            </p>
            <p className="mt-0.5 font-sans text-[11px] leading-[15px] text-[#696969]">
              Kembalikan seluruh data simulasi ke kondisi awal.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setConfirm({
                title: "Reset data demo?",
                message:
                  "Semua listing, permintaan, penawaran, dan transaksi simulasi akan kembali ke data awal. Tindakan ini tidak bisa dibatalkan.",
                confirmLabel: "Ya, reset data",
                onConfirm: () => {
                  onResetDemo();
                  setConfirm(null);
                  setBanner({
                    tone: "lime",
                    text: "Data demo dikembalikan ke kondisi awal.",
                  });
                },
              })
            }
            className="cursor-pointer rounded-lg border border-[#F3C6C6] bg-white px-3 py-1.5 font-sans text-[11.5px] font-semibold text-[#B3261E] transition-colors hover:bg-[#FDF0F0]"
          >
            Reset data demo
          </button>
        </div>
        <p className="mt-3 font-sans text-[10.5px] leading-[15px] text-[#9A9A9A]">
          Tindakan ini memengaruhi seluruh data simulasi lintas role.
        </p>
      </section>

      <p className="font-sans text-[10.5px] text-[#9A9A9A]">NUSANTARA v1.7 · Data simulasi</p>

      {/* Dialog konfirmasi in-page */}
      {confirm && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="akun-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Tutup konfirmasi"
            onClick={() => setConfirm(null)}
            className="absolute inset-0 cursor-default bg-[#16211A]/45"
          />
          <div className="relative w-full max-w-[400px] rounded-[20px] border border-[#E3E3E3] bg-white p-5 shadow-[0_24px_60px_rgba(22,33,26,0.35)] sm:p-6">
            <h2
              id="akun-confirm-title"
              className="font-sans text-[16px] leading-tight font-extrabold text-[#203320]"
            >
              {confirm.title}
            </h2>
            <p className="mt-2 font-sans text-[13px] leading-[19px] text-[#696969]">
              {confirm.message}
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirm(null)}
                className="cursor-pointer rounded-xl border border-[#E3E3E3] bg-white px-4 py-2.5 font-sans text-[13px] font-semibold text-[#203320] transition-colors hover:bg-[#F6F6F6]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirm.onConfirm}
                className="cursor-pointer rounded-xl bg-[#B3261E] px-4 py-2.5 font-sans text-[13px] font-semibold text-white transition-colors hover:bg-[#9B1C1C]"
              >
                {confirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
