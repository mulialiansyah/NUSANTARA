"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { usePageState } from "@/lib/page-state";
import { KomoditasCombobox } from "@/components/forms/KomoditasCombobox";
import {
  bisaTarikListing,
  bisaUbahListing,
  consumePrefill,
  createListing,
  formatKg,
  formatRupiah,
  formatTanggal,
  updateListing,
  withdrawListing,
  type Listing,
  usePetaniStore,
} from "@/lib/petani-store";
import {
  Banner,
  Card,
  ConfirmDialog,
  Field,
  FotoUpload,
  PageGate,
  Pill,
  PriButton,
  SelectInput,
  StatusBadge,
  StatusText,
  TextArea,
  TextInput,
} from "@/components/petani-v2/ui";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { Toast } from "@/components/ui/Toast";

interface FormState {
  komoditas: string;
  jumlah: string;
  tanggalPanen: string;
  harga: string;
  grade: "A" | "B";
  catatan: string;
}

const emptyForm: FormState = {
  komoditas: "Tomat",
  jumlah: "",
  tanggalPanen: "",
  harga: "",
  grade: "A",
  catatan: "",
};

const MAX_FOTO_BYTES = 5 * 1024 * 1024;
const FOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

type FilterStatus = "SEMUA" | "ACTIVE" | "WITHDRAWN" | "SOLD_OUT";

const tableHeaders = [
  "ID",
  "Komoditas",
  "Jumlah Awal",
  "Sisa",
  "Harga",
  "Tanggal Panen",
  "Status",
  "Aksi",
];

export default function KetersediaanPanen() {
  const pageState = usePageState();
  const { listings, prefill } = usePetaniStore();

  // Form tambah
  const [form, setForm] = useState<FormState>(emptyForm);
  const [foto, setFoto] = useState<File | null>(null);
  const [fotoError, setFotoError] = useState<string | null>(null);
  const [fotoUploading, setFotoUploading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [saved, setSaved] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [prefillInfo, setPrefillInfo] = useState<string | null>(null);

  // Prefill dari Prediksi AI (PRD 7.10.3)
  useEffect(() => {
    if (!prefill) return;
    const p = consumePrefill();
    if (!p) return;
    setForm((f) => ({
      ...f,
      tanggalPanen: p.tanggalPanen,
      harga: String(p.hargaPerKg),
    }));
    setPrefillInfo(
      `Tanggal panen dan harga terisi dari hasil Prediksi AI (${formatTanggal(p.tanggalPanen)} · ${formatRupiah(p.hargaPerKg)}/kg). Periksa kembali sebelum menyimpan.`,
    );
    setSaved(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]);

  // Filter daftar
  const [filter, setFilter] = useState<FilterStatus>("SEMUA");
  const [cari, setCari] = useState("");
  const [formOpen, setFormOpen] = useState<"create" | "edit" | null>(null);

  // Dialog edit
  const [editing, setEditing] = useState<Listing | null>(null);
  const [editForm, setEditForm] = useState({
    jumlah: "",
    harga: "",
    tanggalPanen: "",
    catatan: "",
  });
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    if (!formOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFormOpen(null);
        setEditing(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [formOpen]);

  const filtered = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return listings.filter((l) => {
      if (filter !== "SEMUA" && l.status !== filter) return false;
      if (!q) return true;
      return `${l.id} ${l.komoditas} ${l.petani} ${l.grade}`.toLowerCase().includes(q);
    });
  }, [listings, filter, cari]);

  const tabs: { key: FilterStatus; label: string; count: number }[] = [
    { key: "SEMUA", label: "Semua", count: listings.length },
    {
      key: "ACTIVE",
      label: "Aktif",
      count: listings.filter((l) => l.status === "ACTIVE").length,
    },
    {
      key: "WITHDRAWN",
      label: "Ditarik",
      count: listings.filter((l) => l.status === "WITHDRAWN").length,
    },
    {
      key: "SOLD_OUT",
      label: "Habis",
      count: listings.filter((l) => l.status === "SOLD_OUT").length,
    },
  ];

  // Dialog tarik
  const [withdrawTarget, setWithdrawTarget] = useState<Listing | null>(null);

  function validateTambah(): boolean {
    const e: Partial<Record<keyof FormState, string>> = {};
    const jumlah = Number(form.jumlah);
    const harga = Number(form.harga);
    if (form.komoditas.trim().length < 2)
      e.komoditas = "Tulis nama komoditas (minimal 2 huruf), mis. Kentang.";
    if (!form.jumlah || Number.isNaN(jumlah) || jumlah <= 0)
      e.jumlah = "Jumlah wajib diisi dalam kg (angka lebih dari 0).";
    if (!form.tanggalPanen) e.tanggalPanen = "Tanggal panen wajib diisi.";
    if (!form.harga || Number.isNaN(harga) || harga <= 0)
      e.harga = "Harga penawaran per kg wajib diisi.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSelectFoto(file: File) {
    setFotoError(null);
    setSaved(null);
    if (!FOTO_TYPES.includes(file.type)) {
      setFoto(null);
      setFotoError("Format foto harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > MAX_FOTO_BYTES) {
      setFoto(null);
      setFotoError("Ukuran foto melebihi 5 MB. Kompres dulu atau pilih foto lain.");
      return;
    }
    setFotoUploading(true);
    setTimeout(() => {
      setFoto(file);
      setFotoUploading(false);
    }, 400);
  }

  function handleSimpan() {
    setSaved(null);
    setSaveError(null);
    if (!validateTambah()) return;
    try {
      const baru = createListing({
        komoditas: form.komoditas,
        jumlahAwal: Number(form.jumlah),
        hargaPerKg: Number(form.harga),
        tanggalPanen: form.tanggalPanen,
        grade: form.grade,
        catatan: form.catatan.trim() || "—",
        foto: foto?.name,
      });
      setForm(emptyForm);
      setFoto(null);
      setPrefillInfo(null);
      setErrors({});
      setFormOpen(null);
      setSaved(
        baru.proposalBaruId
          ? `Listing ${baru.id} tersimpan. Agen Mitra Niaga langsung menemukan pasokan ini dan menyiapkan rencana ${baru.proposalBaruId} untuk disetujui Mitra.`
          : `Listing ${baru.id} tersimpan dan tampil untuk Mitra Niaga.`,
      );
    } catch {
      setSaveError("Gagal menyimpan listing. Coba lagi.");
    }
  }

  function openEdit(l: Listing) {
    setEditError(null);
    setEditing(l);
    setEditForm({
      jumlah: String(l.jumlahAwal),
      harga: String(l.hargaPerKg),
      tanggalPanen: l.tanggalPanen,
      catatan: l.catatan,
    });
    setFormOpen("edit");
  }

  function closeForm() {
    setFormOpen(null);
    setEditing(null);
  }

  function handleSimpanEdit() {
    if (!editing) return;
    const jumlah = Number(editForm.jumlah);
    const harga = Number(editForm.harga);
    const terikat = editing.jumlahAwal - editing.sisa; // porsi sudah terikat komitmen
    if (!jumlah || Number.isNaN(jumlah) || jumlah < terikat) {
      setEditError(
        `Jumlah awal minimal ${formatKg(terikat)} karena porsi itu sudah terikat komitmen.`,
      );
      return;
    }
    if (!harga || Number.isNaN(harga) || harga <= 0) {
      setEditError("Harga per kg wajib diisi dengan angka lebih dari 0.");
      return;
    }
    updateListing(editing.id, {
      jumlahAwal: jumlah,
      sisa: jumlah - terikat,
      hargaPerKg: harga,
      tanggalPanen: editForm.tanggalPanen,
      catatan: editForm.catatan.trim() || "—",
    });
    setSaved(`Perubahan listing ${editing.id} tersimpan.`);
    setEditing(null);
    setFormOpen(null);
  }

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {prefillInfo && (
          <Banner tone="amber" onClose={() => setPrefillInfo(null)}>
            <strong>Terisi dari Prediksi AI.</strong> {prefillInfo} Angka tersebut
            adalah estimasi, bukan jaminan — gunakan keputusanmu sendiri.
          </Banner>
        )}
        {saved && (
          <Toast tone="success" onClose={() => setSaved(null)}>
            {saved}
          </Toast>
        )}
        {saveError && (
          <Toast tone="danger" onClose={() => setSaveError(null)}>
            {saveError}
          </Toast>
        )}

        {/* Tab filter status */}
        <div
          role="tablist"
          aria-label="Filter listing"
          className="no-scrollbar flex gap-5 overflow-x-auto border-b border-[#E3E3E3] sm:gap-8"
        >
          {tabs.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(t.key)}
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
          label="Cari listing"
          action={
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setFormOpen("create");
              }}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[#D0EE7C] px-4 font-sans text-[13px] font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#C5E56A]"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              Catat Panen Baru
            </button>
          }
        />

        <Card className="min-w-0">
          {/* Daftar listing */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-1.5 px-4 py-10 text-center">
              <p className="font-sans text-[13px] font-semibold text-[#203320]">
                {listings.length === 0 ? "Belum ada listing panen" : "Tidak ada di filter ini"}
              </p>
              <p className="max-w-[360px] font-sans text-[12px] leading-[17px] text-[#696969]">
                {listings.length === 0
                  ? "Catat panen pertamamu lewat tombol Catat Panen Baru agar Mitra Niaga bisa melihatnya."
                  : "Coba ubah kata kunci pencarian atau pilih filter status yang lain."}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left">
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
                  {filtered.map((l) => {
                    const canEdit = bisaUbahListing(l);
                    const canWithdraw = bisaTarikListing(l);
                    const reason = l.terikatKomitmen
                      ? "Porsi sudah terikat komitmen"
                      : l.status !== "ACTIVE"
                        ? "Hanya listing aktif"
                        : null;
                    return (
                      <tr
                        key={l.id}
                        className="border-b border-[#F0F0F0] font-sans text-[12.5px] text-[#203320] last:border-b-0"
                      >
                        <td className="px-3 py-3 font-mono text-[11.5px] text-[#3A3A3A]">
                          {l.id}
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-semibold">{l.komoditas}</p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                            Grade {l.grade}
                          </p>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">{formatKg(l.jumlahAwal)}</td>
                        <td
                          className={`px-3 py-3 font-semibold whitespace-nowrap ${l.sisa === 0 ? "text-[#9A9A9A]" : ""}`}
                        >
                          {formatKg(l.sisa)}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {formatRupiah(l.hargaPerKg)}/kg
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-[#696969]">
                          {formatTanggal(l.tanggalPanen)}
                        </td>
                        <td className="px-3 py-3">
                          <StatusText status={l.status} />
                        </td>
                        <td className="px-3 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              disabled={!canEdit}
                              title={canEdit ? "Edit listing" : (reason ?? undefined)}
                              onClick={() => openEdit(l)}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap transition-colors ${
                                canEdit
                                  ? "cursor-pointer border border-[#E3E3E3] bg-white text-[#203320] hover:bg-[#F6F6F6]"
                                  : "cursor-not-allowed border border-[#EFEFEF] bg-[#FBFBFB] text-[#B5B5B5]"
                              }`}
                            >
                              <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={!canWithdraw}
                              title={canWithdraw ? "Tarik listing" : (reason ?? undefined)}
                              onClick={() => setWithdrawTarget(l)}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap transition-colors ${
                                canWithdraw
                                  ? "cursor-pointer border border-[#E3E3E3] bg-white text-[#B3261E] hover:bg-[#FDF0F0]"
                                  : "cursor-not-allowed border border-[#EFEFEF] bg-[#FBFBFB] text-[#B5B5B5]"
                              }`}
                            >
                              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                              Tarik
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
              <p className="mt-3 border-t border-[#EFEFEF] pt-3 text-center font-sans text-[11.5px] text-[#696969]">
                {filtered.length} listing
              </p>
            </>
          )}
        </Card>
      </div>

      {/* Drawer kanan: Catat Panen Baru / Edit Listing */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="panen-drawer-title"
          className="fixed inset-0 z-50"
        >
          <button
            type="button"
            aria-label="Tutup panel"
            onClick={closeForm}
            className="animate-overlay-in absolute inset-0 cursor-default bg-[#16211A]/45"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-white shadow-[-24px_0_60px_rgba(22,33,26,0.28)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100dvh-32px)] sm:rounded-[24px]">
            {/* Header bar: tombol tutup + status */}
            <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] px-5 py-3 sm:px-6">
              <button
                type="button"
                onClick={closeForm}
                aria-label="Tutup"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
              {formOpen === "edit" && editing ? (
                <StatusBadge status={editing.status} />
              ) : (
                <Pill tone="lime">Listing baru</Pill>
              )}
            </div>

            {/* Isi (scroll internal) */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {formOpen === "create" && (
                <>
                  <h2
                    id="panen-drawer-title"
                    className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
                  >
                    Catat Panen Baru
                  </h2>
                  <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                    Catat panen yang siap dijual. Foto bukti opsional tapi membantu Mitra Niaga.
                  </p>

                  <form
                    className="mt-5 flex flex-col gap-3.5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSimpan();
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
                        value={form.komoditas}
                        onChange={(v) => setForm((f) => ({ ...f, komoditas: v }))}
                        invalid={Boolean(errors.komoditas)}
                      />
                    </Field>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                      <Field label="Jumlah" htmlFor="jumlah" hint="kg" error={errors.jumlah}>
                        <TextInput
                          id="jumlah"
                          value={form.jumlah}
                          inputMode="numeric"
                          placeholder="Contoh: 500"
                          invalid={Boolean(errors.jumlah)}
                          onChange={(v) => setForm((f) => ({ ...f, jumlah: v }))}
                        />
                      </Field>
                      <Field
                        label="Tanggal Panen"
                        htmlFor="tanggal"
                        error={errors.tanggalPanen}
                      >
                        <TextInput
                          id="tanggal"
                          type="date"
                          value={form.tanggalPanen}
                          invalid={Boolean(errors.tanggalPanen)}
                          onChange={(v) => setForm((f) => ({ ...f, tanggalPanen: v }))}
                        />
                      </Field>
                    </div>

                    <Field
                      label="Harga Penawaran"
                      htmlFor="harga"
                      hint="Rp / kg"
                      error={errors.harga}
                    >
                      <TextInput
                        id="harga"
                        value={form.harga}
                        inputMode="numeric"
                        placeholder="Contoh: 12500"
                        invalid={Boolean(errors.harga)}
                        onChange={(v) => setForm((f) => ({ ...f, harga: v }))}
                      />
                    </Field>

                    <Field
                      label="Kualitas Awal (menurut Petani)"
                      htmlFor="grade"
                      hint="bukan hasil QC Mitra"
                    >
                      <SelectInput
                        id="grade"
                        value={form.grade}
                        onChange={(v) => setForm((f) => ({ ...f, grade: v as "A" | "B" }))}
                        options={[
                          { value: "A", label: "Grade A — kualitas terbaik" },
                          { value: "B", label: "Grade B — kualitas baik" },
                        ]}
                      />
                    </Field>

                    <Field label="Catatan" htmlFor="catatan" hint="opsional">
                      <TextArea
                        id="catatan"
                        value={form.catatan}
                        placeholder="Mis. irigasi drip, panen kebun timur..."
                        onChange={(v) => setForm((f) => ({ ...f, catatan: v }))}
                      />
                    </Field>

                    <Field label="Foto Bukti" htmlFor="foto" hint="opsional">
                      <FotoUpload
                        id="foto"
                        fileName={fotoUploading ? "Mengunggah..." : (foto?.name ?? null)}
                        error={fotoError}
                        onSelect={handleSelectFoto}
                        onRemove={() => {
                          setFoto(null);
                          setFotoError(null);
                        }}
                      />
                    </Field>

                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <PriButton type="submit" disabled={fotoUploading}>
                        {fotoUploading ? (
                          "Mengunggah..."
                        ) : (
                          <>
                            <Plus aria-hidden="true" className="h-4 w-4" />
                            Simpan Listing
                          </>
                        )}
                      </PriButton>
                      <span className="font-sans text-[11px] text-[#9A9A9A]">
                        Wajib: jumlah, tanggal panen, harga.
                      </span>
                    </div>
                  </form>
                </>
              )}

              {formOpen === "edit" && editing && (
                <>
                  <h2
                    id="panen-drawer-title"
                    className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
                  >
                    Edit Listing {editing.id}
                  </h2>
                  <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                    {editing.komoditas} · {formatKg(editing.sisa)} tersisa dari{" "}
                    {formatKg(editing.jumlahAwal)} · {formatRupiah(editing.hargaPerKg)}/kg
                  </p>

                  <div className="mt-5 flex flex-col gap-3.5">
                    <Field label="Jumlah Awal" htmlFor="e-jumlah" hint="kg">
                      <TextInput
                        id="e-jumlah"
                        value={editForm.jumlah}
                        inputMode="numeric"
                        onChange={(v) => setEditForm((f) => ({ ...f, jumlah: v }))}
                      />
                    </Field>
                    <p className="-mt-2 font-sans text-[11px] text-[#9A9A9A]">
                      Minimal {formatKg(editing.jumlahAwal - editing.sisa)} karena sudah
                      terikat komitmen.
                    </p>
                    <Field label="Harga" htmlFor="e-harga" hint="Rp / kg">
                      <TextInput
                        id="e-harga"
                        value={editForm.harga}
                        inputMode="numeric"
                        onChange={(v) => setEditForm((f) => ({ ...f, harga: v }))}
                      />
                    </Field>
                    <Field label="Tanggal Panen" htmlFor="e-tanggal">
                      <TextInput
                        id="e-tanggal"
                        type="date"
                        value={editForm.tanggalPanen}
                        onChange={(v) => setEditForm((f) => ({ ...f, tanggalPanen: v }))}
                      />
                    </Field>
                    <Field label="Catatan" htmlFor="e-catatan">
                      <TextArea
                        id="e-catatan"
                        value={editForm.catatan}
                        onChange={(v) => setEditForm((f) => ({ ...f, catatan: v }))}
                      />
                    </Field>
                    {editError && (
                      <p
                        role="alert"
                        className="flex items-start gap-1.5 rounded-xl border border-[#F3C6C6] bg-[#FDF0F0] px-3 py-2.5 font-sans text-[11.5px] leading-[16px] text-[#B3261E]"
                      >
                        <AlertTriangle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {editError}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer aksi (mode edit) */}
            {formOpen === "edit" && (
              <div className="flex flex-wrap justify-end gap-2.5 border-t border-[#F0F0F0] px-5 py-4 sm:px-6">
                <PriButton variant="white" onClick={closeForm}>
                  Batal
                </PriButton>
                <PriButton onClick={handleSimpanEdit}>Simpan Perubahan</PriButton>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dialog tarik */}
      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        title="Tarik listing ini?"
        message="Listing tidak akan tampil lagi untuk Mitra Niaga. Tindakan ini tidak bisa dibatalkan."
        detail={
          withdrawTarget && (
            <div className="flex flex-col gap-1">
              <span>
                <strong>{withdrawTarget.id}</strong> · {withdrawTarget.komoditas} ·{" "}
                {formatKg(withdrawTarget.sisa)} tersisa
              </span>
              <span>{formatRupiah(withdrawTarget.hargaPerKg)}/kg</span>
            </div>
          )
        }
        confirmLabel="Ya, tarik listing"
        onConfirm={() => {
          if (withdrawTarget) withdrawListing(withdrawTarget.id);
          setWithdrawTarget(null);
        }}
        onClose={() => setWithdrawTarget(null)}
      />
    </PageGate>
  );
}
