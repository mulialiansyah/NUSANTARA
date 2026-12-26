"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Info, X } from "lucide-react";
import { Card, Pill, PriButton } from "@/components/mitra/ui";
import { ListToolbar } from "@/components/ui/ListToolbar";
import {
  formatKg,
  formatRupiah,
  formatTanggal,
  komoditasNama,
  mintaSusunUlangProposal,
  prosesKeputusanProposal,
  useSharedStore,
  type Proposal,
  type ProposalStatus,
} from "@/lib/shared-store";

type ProposalTab = "SEMUA" | ProposalStatus;
type FeedbackTone = "lime" | "amber" | "red";
type DrawerMode = "detail" | "setujui" | "tolak" | "ubah";

const TABS: { key: ProposalTab; label: string }[] = [
  { key: "SEMUA", label: "Semua" },
  { key: "PENDING_APPROVAL", label: "Menunggu Persetujuan" },
  { key: "EXECUTED", label: "Disetujui" },
  { key: "REJECTED", label: "Ditolak" },
  { key: "STALE", label: "Gagal Validasi" },
];

const statusLabel: Record<ProposalStatus, string> = {
  PENDING_APPROVAL: "Menunggu Persetujuan",
  EXECUTED: "Disetujui",
  REJECTED: "Ditolak",
  STALE: "Gagal Validasi",
};

const statusTone: Record<ProposalStatus, "amber" | "lime" | "red"> = {
  PENDING_APPROVAL: "amber",
  EXECUTED: "lime",
  REJECTED: "red",
  STALE: "red",
};

const statusTextClass: Record<ProposalStatus, string> = {
  PENDING_APPROVAL: "text-[#D9A651]",
  EXECUTED: "text-[#3E7A2E]",
  REJECTED: "text-[#B3261E]",
  STALE: "text-[#B3261E]",
};

const tableHeaders = ["Rencana", "Pembeli", "Alokasi", "Total biaya", "Status", "Aksi"];

const feedbackClass: Record<FeedbackTone, string> = {
  lime: "border-[#CBE79A] bg-[#F1FADF] text-[#203320]",
  amber: "border-[#F3E3AE] bg-[#FEF9E7] text-[#92400E]",
  red: "border-[#F3C6C6] bg-[#FDF0F0] text-[#9B1C1C]",
};

export default function MitraProposalPage() {
  const shared = useSharedStore();
  const { komoditas, permintaan, proposals, listings } = shared;

  const [tab, setTab] = useState<ProposalTab>("SEMUA");
  const [cari, setCari] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<DrawerMode>("detail");
  const [ubahText, setUbahText] = useState("");
  const [feedback, setFeedback] = useState<{ tone: FeedbackTone; text: string } | null>(
    null,
  );
  const drawerBodyRef = useRef<HTMLDivElement>(null);

  // Baca ?p=PROP-xxx dan ?tab=... setelah mount agar aman hidrasi.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("p");
    const t = params.get("tab");
    if (p) setSelectedId(p);
    if (t && TABS.some((x) => x.key === t)) setTab(t as ProposalTab);
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (mode !== "detail") {
        setMode("detail");
      } else {
        setSelectedId(null);
        setFeedback(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, mode]);

  const sorted = proposals.slice().sort((a, b) => {
    const pa = a.status === "PENDING_APPROVAL" ? 0 : 1;
    const pb = b.status === "PENDING_APPROVAL" ? 0 : 1;
    return pa - pb || b.id.localeCompare(a.id);
  });

  const counts = proposals.reduce<Record<ProposalTab, number>>(
    (acc, p) => {
      acc.SEMUA += 1;
      acc[p.status] += 1;
      return acc;
    },
    { SEMUA: 0, PENDING_APPROVAL: 0, EXECUTED: 0, REJECTED: 0, STALE: 0 },
  );

  const q = cari.trim().toLowerCase();
  const filtered = (tab === "SEMUA" ? sorted : sorted.filter((p) => p.status === tab)).filter(
    (p) => {
      if (!q) return true;
      const req = permintaan.find((r) => r.id === p.permintaanId);
      return `${p.id} ${p.permintaanId} ${req?.pembeli ?? ""} ${req?.komoditas ?? ""}`
        .toLowerCase()
        .includes(q);
    },
  );

  const active = selectedId
    ? proposals.find((p) => p.id === selectedId)
    : undefined;
  const activeReq = active
    ? permintaan.find((p) => p.id === active.permintaanId)
    : undefined;
  const overBudget =
    active && activeReq ? active.totalBiaya > activeReq.anggaran : false;

  function gulirKeAtas() {
    window.requestAnimationFrame(() => {
      drawerBodyRef.current?.scrollTo({ top: 0 });
    });
  }

  function bukaDrawer(p: Proposal) {
    setSelectedId(p.id);
    setFeedback(null);
    setMode("detail");
    setUbahText("");
    gulirKeAtas();
  }

  function tutupDrawer() {
    setSelectedId(null);
    setFeedback(null);
    setMode("detail");
  }

  function gantiMode(next: DrawerMode) {
    setMode(next);
    gulirKeAtas();
  }

  function jalankanKeputusan(keputusan: "APPROVE" | "REJECT") {
    if (!active) return;
    setMode("detail");
    const activeId = active.id;
    const hasil = prosesKeputusanProposal(activeId, keputusan);

    if (keputusan === "REJECT") {
      setFeedback({
        tone: hasil.ok ? "red" : "amber",
        text: hasil.ok
          ? `Rencana ${activeId} ditolak. Agen tidak mengeksekusi rencana ini dan tidak ada stok yang diambil.`
          : hasil.alasan ?? "Rencana sudah tidak bisa ditolak.",
      });
      gulirKeAtas();
      return;
    }

    if (hasil.ok) {
      setFeedback({
        tone: "lime",
        text: `Rencana ${activeId} disetujui. Penawaran beli sudah dikirim ke petani — stok masuk setelah petani setuju dan lolos QC.`,
      });
    } else if (hasil.status === "STALE") {
      if (hasil.newProposalId) setSelectedId(hasil.newProposalId);
      setFeedback({
        tone: "amber",
        text: hasil.newProposalId
          ? `Rencana ${activeId} gagal validasi: ${hasil.alasan} Agen sudah menyusun rencana baru ${hasil.newProposalId} (versi berikutnya).`
          : `Rencana ${activeId} gagal validasi: ${hasil.alasan} Belum ada pasokan pengganti — permintaan kembali menunggu pasokan.`,
      });
    } else {
      setFeedback({
        tone: "red",
        text: hasil.alasan ?? `Rencana ${activeId} tidak bisa diproses.`,
      });
    }
    gulirKeAtas();
  }

  function kirimUbah() {
    if (!active) return;
    const oldId = active.id;
    const hasil = mintaSusunUlangProposal(oldId, ubahText);
    setMode("detail");
    setUbahText("");
    if (hasil.newProposalId) {
      setSelectedId(hasil.newProposalId);
      setFeedback({
        tone: "lime",
        text: `Permintaan perubahan terkirim ke agen. Rencana ${oldId} diganti versi baru ${hasil.newProposalId}.`,
      });
    } else {
      setFeedback({
        tone: "amber",
        text: "Perubahan dicatat, tetapi belum ada pasokan yang bisa disusun ulang. Agen akan memantau pasokan berikutnya.",
      });
    }
    gulirKeAtas();
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Tab filter status rencana */}
      <div
        role="tablist"
        aria-label="Filter status rencana"
        className="no-scrollbar flex gap-5 overflow-x-auto border-b border-[#E3E3E3] sm:gap-8"
      >
        {TABS.map((t) => {
          const isActive = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setTab(t.key)}
              className={`relative shrink-0 cursor-pointer pt-1 pb-3 font-sans text-[13px] font-bold whitespace-nowrap transition-colors ${
                isActive ? "text-[#203320]" : "text-[#9A9A9A] hover:text-[#696969]"
              }`}
            >
              {t.label} ({counts[t.key]})
              {isActive && (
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
        placeholder="Cari rencana atau pembeli..."
        label="Cari rencana"
      />

      <Card className="min-w-0 p-5 sm:p-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 px-4 py-10 text-center">
            <p className="font-sans text-[13px] font-semibold text-[#203320]">
              {proposals.length === 0
                ? "Belum ada rencana pengadaan"
                : "Tidak ada rencana di filter ini"}
            </p>
            <p className="max-w-[380px] font-sans text-[12px] leading-[17px] text-[#696969]">
              {proposals.length === 0
                ? "Rencana akan muncul di sini begitu ada permintaan Pembeli dengan komoditas yang cocok dengan listing Petani."
                : "Coba ubah kata kunci pencarian atau pilih filter status yang lain."}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-left">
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
                  {filtered.map((p) => {
                    const req = permintaan.find((r) => r.id === p.permintaanId);
                    const petaniList = [...new Set(p.items.map((i) => i.petaniNama))];
                    return (
                      <tr
                        key={p.id}
                        className="border-b border-[#F0F0F0] font-sans text-[12.5px] text-[#203320] last:border-b-0"
                      >
                        <td className="px-3 py-3">
                          <p className="font-semibold">{p.id}</p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                            {p.permintaanId} · versi {p.versi}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-semibold">{req?.pembeli ?? "—"}</p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                            {req
                              ? `${komoditasNama(komoditas, req.komoditas)} ${formatKg(
                                  req.jumlah,
                                )} · Grade ${req.grade}`
                              : "Permintaan tidak ditemukan"}
                          </p>
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-semibold whitespace-nowrap">
                            {formatKg(p.tercakupKg)}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                            {p.items.length} petani · {petaniList.join(", ")}
                          </p>
                        </td>
                        <td className="px-3 py-3 font-semibold whitespace-nowrap">
                          {formatRupiah(p.totalBiaya)}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`font-sans text-[12.5px] font-semibold whitespace-nowrap ${statusTextClass[p.status]}`}
                          >
                            {statusLabel[p.status]}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          {p.status === "PENDING_APPROVAL" ? (
                            <button
                              type="button"
                              onClick={() => bukaDrawer(p)}
                              className="inline-flex cursor-pointer items-center justify-end rounded-lg bg-[#D0EE7C] px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#C5E56A]"
                            >
                              Tinjau
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => bukaDrawer(p)}
                              className="inline-flex cursor-pointer items-center justify-end gap-1 rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#203320] transition-colors hover:bg-[#F6F6F6]"
                            >
                              <Info aria-hidden="true" className="h-3.5 w-3.5" />
                              Detail
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 border-t border-[#EFEFEF] pt-3 text-center font-sans text-[11.5px] text-[#696969]">
              {filtered.length} rencana
            </p>
          </>
        )}
      </Card>

      {/* Drawer kanan: Detail Rencana */}
      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="proposal-drawer-title"
          className="fixed inset-0 z-50"
        >
          <button
            type="button"
            aria-label="Tutup panel"
            onClick={tutupDrawer}
            className="animate-overlay-in absolute inset-0 cursor-default bg-[#16211A]/45"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-white shadow-[-24px_0_60px_rgba(22,33,26,0.28)] sm:inset-y-4 sm:right-4 sm:max-h-[calc(100dvh-32px)] sm:rounded-[24px]">
            {/* Header bar: tombol tutup + status */}
            <div className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] px-5 py-3 sm:px-6">
              <button
                type="button"
                onClick={tutupDrawer}
                aria-label="Tutup"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#696969] transition-colors hover:bg-[#F1F1EF] hover:text-[#203320]"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
              <Pill tone={statusTone[active.status]}>
                {statusLabel[active.status].toUpperCase()}
              </Pill>
            </div>

            {/* Isi (scroll internal) */}
            <div
              ref={drawerBodyRef}
              className="flex-1 overflow-y-auto px-5 py-5 sm:px-6"
            >
              {mode === "detail" ? (
                <>
              <h2
                id="proposal-drawer-title"
                className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]"
              >
                Detail Rencana
              </h2>
              <p className="mt-1.5 font-sans text-[12.5px] leading-[18px] text-[#696969]">
                {active.id} · versi {active.versi} untuk {active.permintaanId}
                {activeReq
                  ? ` — ${komoditasNama(komoditas, activeReq.komoditas)} Grade ${
                      activeReq.grade
                    } ${formatKg(activeReq.jumlah)}.`
                  : "."}
              </p>

              {feedback && (
                <div
                  role="status"
                  className={`mt-4 flex items-start justify-between gap-2 rounded-[14px] border px-3.5 py-3 font-sans text-[12px] leading-[17px] ${feedbackClass[feedback.tone]}`}
                >
                  <span className="min-w-0">{feedback.text}</span>
                  <button
                    type="button"
                    aria-label="Tutup pesan"
                    onClick={() => setFeedback(null)}
                    className="shrink-0 cursor-pointer font-bold"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Banner status rencana */}
              {active.status === "PENDING_APPROVAL" && (
                <div className="mt-4 rounded-[14px] border border-[#F3E3AE] bg-[#FEF9E7] px-3.5 py-3">
                  <p className="font-sans text-[12.5px] font-extrabold text-[#92400E]">
                    Belum berlaku
                  </p>
                  <p className="mt-1 font-sans text-[12px] leading-[17px] text-[#92400E]">
                    Rencana ini baru jalan kalau kamu setuju. Stok dan harga akan
                    dicek ulang sebelum penawaran beli dikirim ke petani.
                  </p>
                </div>
              )}
              {active.status === "EXECUTED" && (
                <div className="mt-4 rounded-[14px] border border-[#CBE79A] bg-[#F1FADF] px-3.5 py-3">
                  <p className="font-sans text-[12.5px] font-extrabold text-[#203320]">
                    Rencana disetujui
                  </p>
                  <p className="mt-1 font-sans text-[12px] leading-[17px] text-[#203320]">
                    Penawaran beli sudah dikirim ke petani. Stok masuk setelah
                    petani setuju dan lolos QC.
                  </p>
                </div>
              )}
              {active.status === "REJECTED" && (
                <div className="mt-4 rounded-[14px] border border-[#F3C6C6] bg-[#FDF0F0] px-3.5 py-3">
                  <p className="font-sans text-[12.5px] font-extrabold text-[#9B1C1C]">
                    Rencana ditolak
                  </p>
                  <p className="mt-1 font-sans text-[12px] leading-[17px] text-[#9B1C1C]">
                    {active.alasanStatus ?? "Rencana ini tidak dieksekusi."}
                  </p>
                </div>
              )}
              {active.status === "STALE" && (
                <div className="mt-4 rounded-[14px] border border-[#F3E3AE] bg-[#FEF9E7] px-3.5 py-3">
                  <p className="font-sans text-[12.5px] font-extrabold text-[#92400E]">
                    Stok berubah — rencana gagal validasi
                  </p>
                  <p className="mt-1 font-sans text-[12px] leading-[17px] text-[#92400E]">
                    {active.alasanStatus ??
                      "Stok atau harga listing berubah sebelum rencana dieksekusi."}{" "}
                    Rencana ini tidak jadi dieksekusi.
                  </p>
                </div>
              )}

              <div className="my-5 h-px w-full bg-[#F0F0F0]" />

              {/* Ringkasan permintaan */}
              <p className="font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                Permintaan
              </p>
              {activeReq ? (
                <div className="mt-2">
                  {[
                    { label: "No. Permintaan", value: activeReq.id },
                    { label: "Pembeli", value: activeReq.pembeli },
                    {
                      label: "Komoditas",
                      value: `${komoditasNama(komoditas, activeReq.komoditas)} Grade ${
                        activeReq.grade
                      }`,
                    },
                    { label: "Jumlah", value: formatKg(activeReq.jumlah) },
                    { label: "Anggaran", value: formatRupiah(activeReq.anggaran) },
                    { label: "Jadwal kirim", value: formatTanggal(activeReq.jadwal) },
                  ].map((r) => (
                    <div
                      key={r.label}
                      className="flex items-center justify-between gap-3 border-b border-[#F0F0F0] py-2.5 last:border-b-0"
                    >
                      <span className="font-sans text-[12px] text-[#696969]">
                        {r.label}
                      </span>
                      <span className="text-right font-sans text-[12.5px] font-semibold text-[#203320]">
                        {r.value}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 font-sans text-[12px] text-[#696969]">
                  Permintaan {active.permintaanId} tidak ditemukan.
                </p>
              )}

              <div className="my-5 h-px w-full bg-[#F0F0F0]" />

              {/* Ringkasan angka rencana */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                  Ringkasan rencana
                </p>
                {active.tercakupKg >= active.kekuranganKg ? (
                  <Pill tone="lime">MENUTUP KEKURANGAN</Pill>
                ) : (
                  <Pill tone="amber">
                    KURANG{" "}
                    {formatKg(active.kekuranganKg - active.tercakupKg).toUpperCase()}
                  </Pill>
                )}
              </div>
              <div className="mt-2 divide-y divide-[#F0F0F0] rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] px-4">
                {[
                  {
                    label: "Stok Mitra terpakai",
                    value: formatKg(active.stokMitraTerpakaiKg),
                    strong: false,
                  },
                  {
                    label: "Kekurangan",
                    value: formatKg(active.kekuranganKg),
                    strong: false,
                  },
                  {
                    label: "Total biaya petani",
                    value: formatRupiah(active.totalBiaya),
                    strong: true,
                  },
                ].map((r) => (
                  <div
                    key={r.label}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="font-sans text-[12px] text-[#696969]">{r.label}</span>
                    <span
                      className={`font-sans text-[12.5px] text-[#203320] ${
                        r.strong ? "font-bold" : "font-semibold"
                      }`}
                    >
                      {r.value}
                    </span>
                  </div>
                ))}
              </div>
              {overBudget && activeReq && (
                <p className="mt-2.5 rounded-xl border border-[#F3E3AE] bg-[#FEF9E7] px-3 py-2.5 font-sans text-[11.5px] leading-[16px] text-[#92400E]">
                  Total biaya petani melebihi anggaran Pembeli sebesar{" "}
                  {formatRupiah(active.totalBiaya - activeReq.anggaran)}. Tinjau
                  margin sebelum menyetujui.
                </p>
              )}

              <div className="my-5 h-px w-full bg-[#F0F0F0]" />

              {/* Alokasi petani */}
              <div className="flex items-center justify-between gap-2">
                <p className="font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
                  Alokasi Petani ({active.items.length})
                </p>
                <span className="font-sans text-[10.5px] text-[#9A9A9A]">
                  {formatKg(active.tercakupKg)} dari petani
                </span>
              </div>
              <div className="mt-2 flex flex-col gap-2.5">
                {active.items.map((item) => {
                  const currentListing = listings.find((l) => l.id === item.listingId);
                  const listingNonaktif =
                    active.status === "PENDING_APPROVAL" &&
                    currentListing &&
                    currentListing.status !== "ACTIVE";
                  return (
                    <div
                      key={item.listingId}
                      className="rounded-[14px] border border-[#EFEFEF] bg-white p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-sans text-[13px] font-semibold text-[#203320]">
                            {item.petaniNama}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                            Listing {item.listingId}
                            {currentListing
                              ? ` · panen ${formatTanggal(currentListing.tanggalPanen)}`
                              : ""}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-sans text-[13px] font-bold text-[#203320]">
                            {formatKg(item.jumlah)}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                            {formatRupiah(item.hargaPerKg)}/kg
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#F0F0F0] pt-2.5">
                        <span className="font-sans text-[11.5px] text-[#696969]">
                          Subtotal
                        </span>
                        <span className="font-sans text-[12.5px] font-semibold text-[#203320]">
                          {formatRupiah(item.subtotal)}
                        </span>
                      </div>
                      {listingNonaktif && currentListing && (
                        <p className="mt-2.5 rounded-xl border border-[#F3C6C6] bg-[#FDF0F0] px-3 py-2 font-sans text-[11px] leading-[16px] text-[#9B1C1C]">
                          Listing saat ini{" "}
                          {currentListing.status === "WITHDRAWN"
                            ? "sudah ditarik petani"
                            : "sudah habis terjual"}{" "}
                          — menyetujui akan memicu validasi ulang gagal dan agen
                          menyusun ulang rencana.
                        </p>
                      )}
                      <details className="group mt-2.5">
                        <summary className="inline-flex cursor-pointer list-none items-center gap-1 font-sans text-[11.5px] font-semibold text-[#696969] transition-colors hover:text-[#203320] [&::-webkit-details-marker]:hidden">
                          Kenapa pilih {item.petaniNama}?
                          <ChevronDown
                            aria-hidden="true"
                            className="h-3.5 w-3.5 transition-transform group-open:rotate-180"
                          />
                        </summary>
                        <ul className="mt-2 flex flex-col gap-1.5">
                          {item.alasan.map((alasan, idx) => (
                            <li
                              key={`${alasan}-${idx}`}
                              className="flex items-start gap-2 font-sans text-[11.5px] leading-[16px] text-[#3A3A3A]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-[#9A9A9A]"
                              />
                              {alasan}
                            </li>
                          ))}
                        </ul>
                      </details>
                    </div>
                  );
                })}
              </div>

              {active.status === "PENDING_APPROVAL" && (
                <button
                  type="button"
                  onClick={() => {
                    tutupDrawer();
                    setTab("STALE");
                  }}
                  className="mt-4 cursor-pointer font-sans text-[12px] font-semibold text-[#203320] hover:underline"
                >
                  Kalau stok berubah, lihat rencana cadangan ›
                </button>
              )}
                </>
              ) : mode === "tolak" ? (
                <>
                  <h2 className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]">
                    Tolak rencana ini?
                  </h2>
                  <p className="mt-2 font-sans text-[13px] leading-[19px] text-[#696969]">
                    Agen tidak akan mengeksekusi rencana ini dan tidak ada stok
                    yang diambil. Kamu bisa meminta agen menyusun ulang.
                  </p>
                  {activeReq && (
                    <div className="mt-4 rounded-xl border border-[#EFEFEF] bg-[#FBFBFB] p-3.5 font-sans text-[12px] leading-[17px] text-[#3A3A3A]">
                      <strong>
                        {active.id} · {activeReq.id}
                      </strong>
                      <br />
                      {komoditasNama(komoditas, activeReq.komoditas)}{" "}
                      {formatKg(activeReq.jumlah)} · alokasi{" "}
                      {formatKg(active.tercakupKg)} · total{" "}
                      {formatRupiah(active.totalBiaya)}
                    </div>
                  )}
                </>
              ) : mode === "setujui" ? (
                <>
                  <h2 className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]">
                    Setujui rencana pengadaan?
                  </h2>
                  <p className="mt-2 font-sans text-[13px] leading-[19px] text-[#696969]">
                    Stok dan harga akan dicek ulang. Jika masih valid, penawaran
                    beli resmi dikirim ke Petani dan rencana tercatat disetujui.
                  </p>
                  {activeReq && (
                    <div className="mt-4 rounded-xl border border-[#EFEFEF] bg-[#FBFBFB] p-3.5 font-sans text-[12px] leading-[17px] text-[#3A3A3A]">
                      <strong>
                        {active.id} · {activeReq.id}
                      </strong>
                      <br />
                      {komoditasNama(komoditas, activeReq.komoditas)}{" "}
                      {formatKg(activeReq.jumlah)} · alokasi{" "}
                      {formatKg(active.tercakupKg)} · total{" "}
                      {formatRupiah(active.totalBiaya)}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <h2 className="font-sans text-[22px] leading-tight font-extrabold text-[#203320]">
                    Ubah Rencana
                  </h2>
                  <p className="mt-2 font-sans text-[13px] leading-[19px] text-[#696969]">
                    Beri tahu agen apa yang mau diubah dari usulan ini. Rencana
                    lama diganti versi baru untuk kamu setujui.
                  </p>
                  <div className="mt-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <label
                        htmlFor="ubah-catatan"
                        className="font-sans text-[12px] font-semibold text-[#203320]"
                      >
                        Perubahan yang diminta
                      </label>
                      <span className="font-sans text-[10.5px] text-[#9A9A9A]">
                        opsional
                      </span>
                    </div>
                    <textarea
                      id="ubah-catatan"
                      autoFocus
                      rows={4}
                      value={ubahText}
                      onChange={(e) => setUbahText(e.target.value)}
                      placeholder="Contoh: ganti Petani B, atau kurangi alokasi 50 kg"
                      className="mt-1.5 w-full resize-none rounded-xl border border-[#E3E3E3] bg-[#FBFBFB] px-3.5 py-3 font-sans text-[13px] text-[#203320] placeholder:text-[#9A9A9A] focus:border-[#203320] focus:bg-white focus:outline-none"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Footer aksi */}
            {mode === "detail" ? (
              active.status === "PENDING_APPROVAL" ? (
                <div className="flex flex-col gap-2 border-t border-[#F0F0F0] px-5 py-4 sm:px-6">
                  <div className="grid grid-cols-2 gap-2">
                    <PriButton
                      variant="white"
                      className="justify-center"
                      onClick={() => gantiMode("tolak")}
                    >
                      Tidak setuju
                    </PriButton>
                    <PriButton
                      variant="white"
                      className="justify-center"
                      onClick={() => gantiMode("ubah")}
                    >
                      Ubah rencana
                    </PriButton>
                  </div>
                  <PriButton
                    variant="lime"
                    className="w-full justify-center"
                    onClick={() => gantiMode("setujui")}
                  >
                    Ya, saya setujui
                  </PriButton>
                </div>
              ) : (
                <div className="border-t border-[#F0F0F0] px-5 py-4 sm:px-6">
                  <PriButton
                    variant="white"
                    className="w-full justify-center"
                    onClick={tutupDrawer}
                  >
                    Tutup
                  </PriButton>
                </div>
              )
            ) : (
              <div className="grid grid-cols-2 gap-2 border-t border-[#F0F0F0] px-5 py-4 sm:px-6">
                <PriButton
                  variant="white"
                  className="justify-center"
                  onClick={() => gantiMode("detail")}
                >
                  Batal
                </PriButton>
                {mode === "tolak" ? (
                  <button
                    type="button"
                    onClick={() => jalankanKeputusan("REJECT")}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#B3261E] px-5 py-3 font-sans text-[14px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#9B1C1C]"
                  >
                    Ya, tolak
                  </button>
                ) : mode === "setujui" ? (
                  <PriButton
                    variant="lime"
                    className="justify-center"
                    onClick={() => jalankanKeputusan("APPROVE")}
                  >
                    Ya, setujui
                  </PriButton>
                ) : (
                  <PriButton
                    variant="lime"
                    className="justify-center"
                    onClick={kirimUbah}
                  >
                    Kirim ke Agen
                  </PriButton>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
