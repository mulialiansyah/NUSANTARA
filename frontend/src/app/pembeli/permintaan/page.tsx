"use client";

import { useEffect, useState } from "react";
import { Inbox, Plus, X } from "lucide-react";
import {
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  PageGate,
  PriButton,
  SelectInput,
  StatusText,
  TextInput,
} from "@/components/pembeli-v2/ui";
import { KomoditasCombobox } from "@/components/forms/KomoditasCombobox";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { Toast } from "@/components/ui/Toast";
import { usePageState } from "@/lib/page-state";
import {
  bisaBatalPermintaan,
  cancelPermintaan,
  createPermintaan,
  formatKg,
  formatRupiah,
  formatTanggal,
  usePembeliStore,
  type Permintaan,
} from "@/lib/pembeli-store";

const gradeOptions = [
  { value: "A", label: "Grade A — kualitas atas" },
  { value: "B", label: "Grade B — kualitas sedang" },
];

interface FormErrors {
  komoditas?: string;
  jumlah?: string;
  anggaran?: string;
  lokasi?: string;
  jadwal?: string;
}

export default function PembeliPermintaanPage() {
  const pageState = usePageState();
  const { permintaan } = usePembeliStore();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<
    "SEMUA" | "OPEN" | "COMPLETED" | "CANCELLED"
  >("SEMUA");
  const [cari, setCari] = useState("");

  const [komoditas, setKomoditas] = useState("Tomat");
  const [jumlah, setJumlah] = useState("");
  const [grade, setGrade] = useState("A");
  const [anggaran, setAnggaran] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [jadwal, setJadwal] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [sending, setSending] = useState(false);
  const [banner, setBanner] = useState<{ tone: "lime" | "red"; text: string } | null>(null);

  const [target, setTarget] = useState<Permintaan | null>(null);
  const [cancelling, setCancelling] = useState(false);

  // Tutup drawer dengan Esc & kunci scroll halaman saat terbuka
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  function closeDrawer() {
    if (sending) return;
    setDrawerOpen(false);
    setErrors({});
  }

  function validate(): FormErrors {
    const e: FormErrors = {};
    const jumlahNum = Number(jumlah);
    const anggaranNum = Number(anggaran);
    if (komoditas.trim().length < 2) {
      e.komoditas = "Tulis nama komoditas (minimal 2 huruf), mis. Kentang.";
    }
    if (!jumlah || Number.isNaN(jumlahNum) || jumlahNum <= 0) {
      e.jumlah = "Jumlah harus lebih dari 0 kg.";
    }
    if (!anggaran || Number.isNaN(anggaranNum) || anggaranNum <= 0) {
      e.anggaran = "Anggaran maksimal harus diisi dengan angka yang benar.";
    } else if (jumlahNum > 0 && anggaranNum / jumlahNum < 1000) {
      e.anggaran = "Anggaran minimal Rp1.000 per kg. Sesuaikan jumlah atau anggaran.";
    }
    if (lokasi.trim().length < 4) {
      e.lokasi = "Tulis lokasi kirim selengkap mungkin (minimal 4 karakter).";
    }
    if (!jadwal) {
      e.jadwal = "Pilih jadwal pengiriman.";
    }
    return e;
  }

  function handleSubmit() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) {
      setBanner(null);
      return;
    }
    setSending(true);
    setBanner(null);
    // Simulasi request ke backend (kontrak endpoint belum final — PRD keputusan 15/16)
    setTimeout(() => {
      const baru = createPermintaan({
        komoditas,
        jumlah: Number(jumlah),
        grade: grade as "A" | "B",
        anggaran: Number(anggaran),
        lokasi: lokasi.trim(),
        jadwal,
      });
      setSending(false);
      setDrawerOpen(false);
      setBanner({
        tone: "lime",
        text: baru.menungguPasokan
          ? `Permintaan ${baru.id} dibuat. Belum ada pasokan ${baru.komoditasNama}${
              baru.komoditasBaru ? ` (komoditas baru ditambahkan ke master)` : ""
            } — agen Mitra Niaga memantau listing petani dan akan mengusulkan begitu ada panen tercatat.`
          : `Permintaan ${baru.id} dibuat. Agen Mitra Niaga sudah menemukan pasokan ${baru.komoditasNama} dan menyiapkan rencana untuk ditinjau Mitra.`,
      });
      setKomoditas("Tomat");
      setJumlah("");
      setAnggaran("");
      setLokasi("");
      setJadwal("");
      setErrors({});
    }, 700);
  }

  function handleCancel() {
    if (!target) return;
    setCancelling(true);
    setTimeout(() => {
      cancelPermintaan(target.id);
      setCancelling(false);
      setBanner({
        tone: "red",
        text: `Permintaan ${target.id} dibatalkan dan tidak lagi menerima penawaran.`,
      });
      setTarget(null);
    }, 600);
  }

  const statusTabs: {
    key: "SEMUA" | "OPEN" | "COMPLETED" | "CANCELLED";
    label: string;
    count: number;
  }[] = [
    { key: "SEMUA", label: "Semua", count: permintaan.length },
    {
      key: "OPEN",
      label: "Terbuka",
      count: permintaan.filter((p) => p.status === "OPEN").length,
    },
    {
      key: "COMPLETED",
      label: "Selesai",
      count: permintaan.filter((p) => p.status === "COMPLETED").length,
    },
    {
      key: "CANCELLED",
      label: "Dibatalkan",
      count: permintaan.filter((p) => p.status === "CANCELLED").length,
    },
  ];
  const q = cari.trim().toLowerCase();
  const filtered = permintaan.filter((p) => {
    if (statusFilter !== "SEMUA" && p.status !== statusFilter) return false;
    if (!q) return true;
    return `${p.id} ${p.komoditas} ${p.lokasi} ${p.pembeli}`.toLowerCase().includes(q);
  });

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {banner && (
          <Toast tone={banner.tone === "lime" ? "success" : "danger"} onClose={() => setBanner(null)}>
            {banner.text}
          </Toast>
        )}

        {/* Tab filter status */}
        <div
          role="tablist"
          aria-label="Filter status permintaan"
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

        {/* Pencarian + aksi utama */}
        <ListToolbar
          value={cari}
          onChange={setCari}
          placeholder="Cari ID atau komoditas..."
          label="Cari permintaan"
          action={
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#D0EE7C] px-4 font-sans text-[13px] font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#C5E56A]"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              Buat Permintaan Baru
            </button>
          }
        />

        {/* Daftar permintaan (melebar penuh) */}
        <Card className="min-w-0">
          {permintaan.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="Belum ada permintaan"
                desc="Buat permintaan pertamamu agar Mitra Niaga bisa mengirim penawaran."
              />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-1.5 px-4 py-10 text-center">
              <p className="font-sans text-[13px] font-semibold text-[#203320]">
                Tidak ada permintaan di filter ini
              </p>
              <p className="max-w-[360px] font-sans text-[12px] leading-[17px] text-[#696969]">
                Coba ubah kata kunci pencarian atau pilih filter status yang lain.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr>
                      {[
                        "ID",
                        "Komoditas",
                        "Jumlah",
                        "Grade",
                        "Anggaran",
                        "Jadwal",
                        "Status",
                        "Aksi",
                      ].map((h, i) => (
                        <th
                          key={h}
                          className={`bg-[#F7F7F4] px-3 py-2.5 font-sans text-[11px] font-bold text-[#696969] ${
                            i === 0 ? "rounded-l-lg" : ""
                          } ${i === 7 ? "rounded-r-lg text-right" : ""}`}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p) => (
                      <tr
                        key={p.id}
                        className="border-b border-[#F0F0F0] font-sans text-[12.5px] text-[#203320] last:border-b-0"
                      >
                        <td className="px-3 py-3 font-mono text-[11.5px] text-[#3A3A3A]">
                          {p.id}
                        </td>
                        <td className="px-3 py-3 font-semibold">{p.komoditas}</td>
                        <td className="px-3 py-3">{formatKg(p.jumlah)}</td>
                        <td className="px-3 py-3">{p.grade}</td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {formatRupiah(p.anggaran)}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {formatTanggal(p.jadwal)}
                        </td>
                        <td className="px-3 py-3">
                          <StatusText status={p.status} />
                        </td>
                        <td className="px-3 py-3 text-right">
                          {bisaBatalPermintaan(p) ? (
                            <button
                              type="button"
                              onClick={() => setTarget(p)}
                              className="cursor-pointer rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold text-[#B3261E] transition-colors hover:bg-[#FDF0F0]"
                            >
                              Batalkan
                            </button>
                          ) : (
                            <span
                              className="font-sans text-[11px] text-[#9A9A9A]"
                              title={
                                p.status === "CANCELLED"
                                  ? "Sudah dibatalkan"
                                  : "Sudah menjadi pesanan aktif"
                              }
                            >
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 border-t border-[#EFEFEF] pt-3 text-center font-sans text-[11.5px] text-[#696969]">
                {filtered.length} permintaan
              </p>
            </>
          )}

          {permintaan.length === 0 && (
            <div className="mt-3 flex items-center gap-2 font-sans text-[11.5px] text-[#9A9A9A]">
              <Inbox aria-hidden="true" className="h-4 w-4" />
              Contoh data demo — belum ada data di backend.
            </div>
          )}
        </Card>
      </div>

      {/* Drawer kanan: Buat Permintaan Baru */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
          className="fixed inset-0 z-50"
        >
          <button
            type="button"
            aria-label="Tutup panel"
            onClick={closeDrawer}
            className="animate-overlay-in absolute inset-0 cursor-default bg-[#16211A]/45"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-white shadow-[-24px_0_60px_rgba(22,33,26,0.28)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100dvh-32px)] sm:rounded-[24px]">
            {/* Header panel */}
            <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Tutup"
                disabled={sending}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320] disabled:cursor-not-allowed"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
              <span className="rounded-full bg-[#F1FADF] px-3 py-1 font-sans text-[10.5px] font-bold text-[#3E7A2E]">
                Permintaan baru
              </span>
            </div>

            <div className="px-5 pt-2 sm:px-6">
              <h2
                id="drawer-title"
                className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
              >
                Buat Permintaan Baru
              </h2>
              <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                Isi kebutuhanmu, lalu Mitra Niaga akan mengirim penawaran untuk
                permintaan ini.
              </p>
            </div>

            {/* Form (scroll internal) */}
            <div className="mt-4 flex-1 overflow-y-auto px-5 pb-6 sm:px-6">
              <form
                id="form-permintaan"
                className="flex flex-col gap-3.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmit();
                }}
                noValidate
              >
                <Field
                  label="Komoditas"
                  htmlFor="komoditas"
                  hint="pilih atau ketik baru"
                  error={errors.komoditas}
                >
                  <KomoditasCombobox
                    id="komoditas"
                    value={komoditas}
                    onChange={setKomoditas}
                    invalid={Boolean(errors.komoditas)}
                  />
                </Field>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <Field
                    label="Jumlah kebutuhan"
                    htmlFor="jumlah"
                    hint="dalam kg"
                    error={errors.jumlah}
                  >
                    <TextInput
                      id="jumlah"
                      value={jumlah}
                      onChange={setJumlah}
                      placeholder="500"
                      type="number"
                      inputMode="numeric"
                      invalid={Boolean(errors.jumlah)}
                    />
                  </Field>
                  <Field label="Grade" htmlFor="grade">
                    <SelectInput
                      id="grade"
                      value={grade}
                      onChange={setGrade}
                      options={gradeOptions}
                    />
                  </Field>
                </div>

                <Field
                  label="Anggaran maksimal"
                  htmlFor="anggaran"
                  hint="dalam Rupiah"
                  error={errors.anggaran}
                >
                  <TextInput
                    id="anggaran"
                    value={anggaran}
                    onChange={setAnggaran}
                    placeholder="7500000"
                    type="number"
                    inputMode="numeric"
                    invalid={Boolean(errors.anggaran)}
                  />
                </Field>

                <Field label="Lokasi kirim" htmlFor="lokasi" error={errors.lokasi}>
                  <TextInput
                    id="lokasi"
                    value={lokasi}
                    onChange={setLokasi}
                    placeholder="Gudang Segar, Jakarta Selatan"
                    invalid={Boolean(errors.lokasi)}
                  />
                </Field>

                <Field label="Jadwal pengiriman" htmlFor="jadwal" error={errors.jadwal}>
                  <TextInput
                    id="jadwal"
                    value={jadwal}
                    onChange={setJadwal}
                    type="date"
                    invalid={Boolean(errors.jadwal)}
                  />
                </Field>

                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <PriButton type="submit" disabled={sending}>
                    {sending ? "Mengirim..." : "Buat Permintaan"}
                  </PriButton>
                  <span className="font-sans text-[11px] text-[#9A9A9A]">
                    Wajib: jumlah, anggaran, lokasi, jadwal.
                  </span>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Batalkan permintaan?"
        message="Permintaan ini akan berstatus Dibatalkan dan tidak lagi menerima penawaran dari Mitra Niaga. Tindakan ini tidak bisa dibatalkan."
        detail={
          target && (
            <>
              <strong className="font-sans">{target.id}</strong> · {target.komoditas}{" "}
              {formatKg(target.jumlah)} · Grade {target.grade} ·{" "}
              {formatTanggal(target.jadwal)}
            </>
          )
        }
        confirmLabel="Ya, batalkan"
        loading={cancelling}
        onConfirm={handleCancel}
        onClose={() => setTarget(null)}
      />
    </PageGate>
  );
}
