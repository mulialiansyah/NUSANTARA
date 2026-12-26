"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  AkunStatusText,
  Card,
  ConfirmDialog,
  EmptyState,
  PageGate,
  TableFoot,
  TableHead,
  Tabs,
} from "@/components/admin-v2/ui";
import { Toast } from "@/components/ui/Toast";
import {
  peranLabel,
  ubahStatusAkun,
  useAdminStore,
  type Akun,
  type PeranAkun,
  type StatusAkun,
} from "@/lib/admin-store";
import { usePageState } from "@/lib/page-state";
import { formatTanggal } from "@/lib/shared-store";

type TabKey = "SEMUA" | StatusAkun;

const statusTabs: { key: TabKey; label: string }[] = [
  { key: "SEMUA", label: "Semua" },
  { key: "PENDING_VERIFICATION", label: "Menunggu Verifikasi" },
  { key: "ACTIVE", label: "Aktif" },
  { key: "SUSPENDED", label: "Ditangguhkan" },
  { key: "REJECTED", label: "Ditolak" },
];

const peranFilter: { key: "SEMUA" | PeranAkun; label: string }[] = [
  { key: "SEMUA", label: "Semua peran" },
  { key: "PEMBELI", label: "Pembeli" },
  { key: "PETANI", label: "Petani" },
  { key: "MITRA", label: "Mitra Niaga" },
  { key: "ADMIN", label: "Admin" },
];

type AksiTarget = {
  akun: Akun;
  tujuan: StatusAkun;
  aksi: "SETUJUI" | "TOLAK" | "TANGGUHKAN" | "AKTIFKAN";
};

const aksiMeta: Record<
  AksiTarget["aksi"],
  { judul: string; pesan: string; konfirmasi: string; tone: "danger" | "lime" }
> = {
  SETUJUI: {
    judul: "Setujui akun ini?",
    pesan: "Akun langsung aktif dan bisa masuk ke dashboard sesuai perannya.",
    konfirmasi: "Ya, setujui",
    tone: "lime",
  },
  TOLAK: {
    judul: "Tolak akun ini?",
    pesan: "Pendaftaran ditolak dan pemilik akun perlu mendaftar ulang.",
    konfirmasi: "Ya, tolak",
    tone: "danger",
  },
  TANGGUHKAN: {
    judul: "Tangguhkan akun ini?",
    pesan: "Akun langsung tidak bisa masuk sampai kamu mengaktifkannya lagi.",
    konfirmasi: "Ya, tangguhkan",
    tone: "danger",
  },
  AKTIFKAN: {
    judul: "Aktifkan kembali akun ini?",
    pesan: "Akun boleh masuk lagi ke dashboard sesuai perannya.",
    konfirmasi: "Ya, aktifkan",
    tone: "lime",
  },
};

export default function AdminPenggunaPage() {
  const pageState = usePageState();
  const { akun } = useAdminStore();

  const [tab, setTab] = useState<TabKey>("SEMUA");
  const [peran, setPeran] = useState<"SEMUA" | PeranAkun>("SEMUA");
  const [cari, setCari] = useState("");
  const [target, setTarget] = useState<AksiTarget | null>(null);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ tone: "lime" | "red"; text: string } | null>(null);

  const counts = useMemo(() => {
    const c: Record<TabKey, number> = {
      SEMUA: akun.length,
      PENDING_VERIFICATION: 0,
      ACTIVE: 0,
      SUSPENDED: 0,
      REJECTED: 0,
    };
    akun.forEach((a) => {
      c[a.status] += 1;
    });
    return c;
  }, [akun]);

  const rows = akun.filter((a) => {
    if (tab !== "SEMUA" && a.status !== tab) return false;
    if (peran !== "SEMUA" && a.peran !== peran) return false;
    const q = cari.trim().toLowerCase();
    if (q && !`${a.nama} ${a.email} ${a.id}`.toLowerCase().includes(q)) return false;
    return true;
  });

  function konfirmasi() {
    if (!target) return;
    setBusy(true);
    setTimeout(() => {
      ubahStatusAkun(
        target.akun.id,
        target.tujuan,
        aksiMeta[target.aksi].pesan,
      );
      setBusy(false);
      setBanner({
        tone: target.tujuan === "ACTIVE" ? "lime" : "red",
        text:
          target.tujuan === "ACTIVE"
            ? `${target.akun.nama} disetujui dan sudah aktif.`
            : `${target.akun.nama} ${
                target.tujuan === "SUSPENDED"
                  ? "ditangguhkan"
                  : "ditolak"
              }. Perubahan tercatat di Audit Log.`,
      });
      setTarget(null);
    }, 500);
  }

  return (
    <PageGate state={pageState}>
      <div className="flex flex-col gap-4">
        {banner && (
          <Toast tone={banner.tone === "lime" ? "success" : "danger"} onClose={() => setBanner(null)}>
            {banner.text}
          </Toast>
        )}

        <Tabs
          items={statusTabs.map((t) => ({ ...t, count: counts[t.key] }))}
          active={tab}
          onChange={(k) => setTab(k as TabKey)}
          label="Filter status akun"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-11 min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#E3E3E3] bg-white px-3.5 sm:max-w-[320px]">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[#9A9A9A]" />
            <input
              type="text"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari nama atau email..."
              aria-label="Cari pengguna"
              className="min-w-0 flex-1 bg-transparent font-sans text-[13px] text-[#203320] placeholder:text-[#9A9A9A] focus:outline-none"
            />
          </div>
          <select
            value={peran}
            onChange={(e) => setPeran(e.target.value as "SEMUA" | PeranAkun)}
            aria-label="Filter peran"
            className="h-11 cursor-pointer rounded-xl border border-[#E3E3E3] bg-white px-3.5 font-sans text-[13px] font-semibold text-[#203320] focus:border-[#203320] focus:outline-none"
          >
            {peranFilter.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <Card className="min-w-0">
          {rows.length === 0 ? (
            <EmptyState
              title="Tidak ada pengguna di filter ini"
              desc="Coba ubah kata kunci pencarian atau pilih filter lain."
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <TableHead
                    headers={["Nama", "Peran", "Status akun", "Tanggal daftar", "Aksi"]}
                  />
                  <tbody>
                    {rows.map((a, idx) => {
                      const isLast = idx === rows.length - 1;
                      return (
                        <tr
                          key={a.id}
                          className={!isLast ? "border-b border-[#F0F0F0]" : ""}
                        >
                          <td className="px-3 py-3">
                            <p className="font-sans text-[12.5px] font-semibold text-[#203320]">
                              {a.nama}
                            </p>
                            <p className="mt-0.5 font-sans text-[11px] text-[#696969]">
                              {a.id} · {a.email}
                            </p>
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#3A3A3A]">
                            {peranLabel[a.peran]}
                          </td>
                          <td className="px-3 py-3">
                            <AkunStatusText status={a.status} />
                          </td>
                          <td className="px-3 py-3 font-sans text-[12.5px] whitespace-nowrap text-[#203320]">
                            {formatTanggal(a.daftar)}
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              {a.status === "PENDING_VERIFICATION" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setTarget({ akun: a, tujuan: "ACTIVE", aksi: "SETUJUI" })
                                    }
                                    className="cursor-pointer rounded-lg bg-[#D0EE7C] px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#C5E56A]"
                                  >
                                    Setujui
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setTarget({ akun: a, tujuan: "REJECTED", aksi: "TOLAK" })
                                    }
                                    className="cursor-pointer rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#B3261E] transition-colors hover:bg-[#FDF0F0]"
                                  >
                                    Tolak
                                  </button>
                                </>
                              )}
                              {a.status === "ACTIVE" && a.peran !== "ADMIN" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setTarget({ akun: a, tujuan: "SUSPENDED", aksi: "TANGGUHKAN" })
                                  }
                                  className="cursor-pointer rounded-lg border border-[#E3E3E3] bg-white px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-[#B3261E] transition-colors hover:bg-[#FDF0F0]"
                                >
                                  Tangguhkan
                                </button>
                              )}
                              {(a.status === "SUSPENDED" || a.status === "REJECTED") && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setTarget({ akun: a, tujuan: "ACTIVE", aksi: "AKTIFKAN" })
                                  }
                                  className="cursor-pointer rounded-lg bg-[#D0EE7C] px-2.5 py-1.5 font-sans text-[11px] font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#C5E56A]"
                                >
                                  Aktifkan
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TableFoot count={rows.length} unit="pengguna" />
            </>
          )}
        </Card>

        <ConfirmDialog
          open={target !== null}
          title={target ? aksiMeta[target.aksi].judul : ""}
          message={target ? aksiMeta[target.aksi].pesan : ""}
          detail={
            target ? (
              <span>
                <span className="font-semibold">{target.akun.nama}</span> —{" "}
                {target.akun.email} ({peranLabel[target.akun.peran]})
              </span>
            ) : undefined
          }
          confirmLabel={target ? aksiMeta[target.aksi].konfirmasi : "Lanjutkan"}
          tone={target ? aksiMeta[target.aksi].tone : "danger"}
          loading={busy}
          onConfirm={konfirmasi}
          onClose={() => {
            if (!busy) setTarget(null);
          }}
        />
      </div>
    </PageGate>
  );
}
