"use client";

import { useRef, type ReactNode } from "react";
import {
  AlertTriangle,
  Camera,
  Database,
  Inbox,
  Lock,
  Loader,
  ShieldX,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { statusInfo, type PillTone } from "@/lib/petani-store";

export type { PillTone };

const pillStyles: Record<PillTone, string> = {
  amber: "bg-[#FEF3C7] text-[#92400E]",
  lime: "bg-[#EAF7C8] text-[#203320]",
  grey: "bg-[#EEEEEE] text-[#3A3A3A]",
  forest: "bg-[#203320] text-[#D0EE7C]",
  red: "bg-[#FDE8E8] text-[#9B1C1C]",
};

export function Pill({ tone, children }: { tone: PillTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-[9px] py-1 text-[10px] font-bold whitespace-nowrap ${pillStyles[tone]}`}
    >
      {children}
    </span>
  );
}

/** Badge status: selalu berisi teks, warna hanya pendukung (PRD 7.10.8). */
export function StatusBadge({ status }: { status: string }) {
  const info = statusInfo(status);
  return <Pill tone={info.tone}>{info.label}</Pill>;
}

const statusTextColors: Record<string, string> = {
  // Merah — pembatalan, ditolak, ditarik
  CANCELLED: "text-[#B3261E]",
  REJECTED: "text-[#B3261E]",
  WITHDRAWN: "text-[#B3261E]",
  // Oranye — aktif, menunggu jawaban, terbuka, berjalan, dalam proses
  ACTIVE: "text-[#D9A651]",
  PENDING: "text-[#D9A651]",
  OPEN: "text-[#D9A651]",
  UNPAID: "text-[#D9A651]",
  PARTIAL: "text-[#D9A651]",
  PROCESSING: "text-[#D9A651]",
  READY_TO_SHIP: "text-[#D9A651]",
  SHIPPED: "text-[#D9A651]",
  // Hijau — habis terjual, disetujui, selesai, lunas, sampai
  SOLD_OUT: "text-[#3E7A2E]",
  APPROVED: "text-[#3E7A2E]",
  COMPLETED: "text-[#3E7A2E]",
  PAID: "text-[#3E7A2E]",
  DELIVERED: "text-[#3E7A2E]",
};

/** Status untuk sel tabel: teks berwarna tanpa pill latar. */
export function StatusText({ status }: { status: string }) {
  const info = statusInfo(status);
  return (
    <span
      className={`font-sans text-[12.5px] font-semibold whitespace-nowrap ${
        statusTextColors[status] ?? "text-[#3A3A3A]"
      }`}
    >
      {info.label}
    </span>
  );
}

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`min-w-0 rounded-[18px] border border-[#E3E3E3] bg-white/95 p-4 shadow-[0_8px_22px_rgba(32,51,32,0.06)] sm:p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHead({
  icon: Icon,
  title,
  sub,
  right,
}: {
  icon?: LucideIcon;
  title: string;
  sub?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563] shadow-[0_3px_8px_rgba(32,51,32,0.08)]"
          >
            <Icon className="h-[18px] w-[18px]" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="font-sans text-[15px] leading-tight font-extrabold text-[#203320]">
            {title}
          </h2>
          {sub && (
            <p className="mt-1 font-sans text-[12px] leading-[17px] text-[#696969]">{sub}</p>
          )}
        </div>
      </div>
      {right && <div className="ml-auto shrink-0">{right}</div>}
    </div>
  );
}

export function InfoRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value: ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 py-2.5 ${last ? "" : "border-b border-[#F0F0F0]"}`}
    >
      <span className="font-sans text-[12px] text-[#696969]">{label}</span>
      <span className="text-right font-sans text-[12.5px] font-semibold text-[#203320]">
        {value}
      </span>
    </div>
  );
}

export function StatTile({
  icon: Icon,
  label,
  value,
  helper,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  helper?: string;
}) {
  return (
    <div className="min-w-0 rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] p-3.5">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563] shadow-[0_2px_6px_rgba(32,51,32,0.07)]"
        >
          <Icon className="h-[15px] w-[15px]" />
        </span>
        <span className="truncate font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
          {label}
        </span>
      </div>
      <p className="mt-2 font-sans text-[22px] leading-none font-extrabold text-[#203320]">
        {value}
      </p>
      {helper && (
        <p className="mt-1.5 font-sans text-[11px] leading-[15px] text-[#696969]">{helper}</p>
      )}
    </div>
  );
}

export function PriButton({
  children,
  variant = "lime",
  disabled = false,
  onClick,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  variant?: "lime" | "white" | "danger";
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
}) {
  const cls =
    variant === "lime"
      ? "bg-[#D0EE7C] text-black hover:bg-[#C5E56A]"
      : variant === "danger"
        ? "bg-[#B3261E] text-white hover:bg-[#9B1C1C]"
        : "border border-[#E3E3E3] bg-white text-[#203320] hover:bg-[#F6F6F6]";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[14px] font-semibold whitespace-nowrap transition-colors ${
        disabled ? "cursor-not-allowed bg-[#EFEFEF] text-[#9A9A9A]" : `cursor-pointer ${cls}`
      } ${className}`}
    >
      {children}
    </button>
  );
}

/* ------------------------------- Dialog konfirmasi in-halaman ------------------------------- */

export function ConfirmDialog({
  open,
  title,
  message,
  detail,
  confirmLabel = "Ya, lanjutkan",
  cancelLabel = "Batal",
  tone = "danger",
  loading = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  detail?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "lime";
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={loading ? undefined : onClose}
        className="absolute inset-0 bg-[#16211A]/45"
      />
      <div className="relative w-full max-w-[420px] rounded-[20px] border border-[#E3E3E3] bg-white p-5 shadow-[0_24px_60px_rgba(22,33,26,0.35)] sm:p-6">
        <h2
          id="confirm-title"
          className="font-sans text-[16px] leading-tight font-extrabold text-[#203320]"
        >
          {title}
        </h2>
        <p className="mt-2 font-sans text-[13px] leading-[19px] text-[#696969]">{message}</p>
        {detail && (
          <div className="mt-3.5 rounded-xl border border-[#EFEFEF] bg-[#FBFBFB] p-3 font-sans text-[12px] leading-[17px] text-[#3A3A3A]">
            {detail}
          </div>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-2.5">
          <PriButton variant="white" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </PriButton>
          <PriButton
            variant={tone === "danger" ? "danger" : "lime"}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader aria-hidden="true" className="h-4 w-4 animate-spin" />
                Memproses...
              </>
            ) : (
              confirmLabel
            )}
          </PriButton>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Banner ---------------------------------- */

export function Banner({
  tone,
  children,
  onClose,
}: {
  tone: "lime" | "red" | "amber";
  children: ReactNode;
  onClose?: () => void;
}) {
  const cls =
    tone === "lime"
      ? "border-[#CBE79A] bg-[#F1FADF] text-[#203320]"
      : tone === "amber"
        ? "border-[#F0DCA8] bg-[#FEF8E8] text-[#92400E]"
        : "border-[#F3C6C6] bg-[#FDF0F0] text-[#9B1C1C]";
  return (
    <div
      role="status"
      className={`flex items-start justify-between gap-3 rounded-[14px] border px-4 py-3 font-sans text-[12.5px] leading-[18px] ${cls}`}
    >
      <span className="min-w-0">{children}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pesan"
          className="shrink-0 cursor-pointer font-bold"
        >
          ✕
        </button>
      )}
    </div>
  );
}

/** Label "Data simulasi" — wajib tampil pada mode demo (PRD 7.9). */
export function SimulasiBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0DCA8] bg-[#FEF8E8] px-2.5 py-1 font-sans text-[10px] font-bold text-[#92400E]">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#E2A33D]" />
      Data simulasi
    </span>
  );
}

/* ------------------------- State bersama (PRD 7.10.8) ------------------------- */

function StateShell({
  icon: Icon,
  iconClass,
  title,
  desc,
  children,
}: {
  icon: LucideIcon;
  iconClass: string;
  title: string;
  desc: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[18px] border border-[#E3E3E3] bg-white px-6 py-12 text-center shadow-[0_8px_22px_rgba(32,51,32,0.06)]">
      <span
        aria-hidden="true"
        className={`flex h-14 w-14 items-center justify-center rounded-[18px] ${iconClass}`}
      >
        <Icon className="h-6 w-6" />
      </span>
      <h2 className="mt-4 font-sans text-[16px] font-extrabold text-[#203320]">{title}</h2>
      <p className="mt-1.5 max-w-[380px] font-sans text-[12.5px] leading-[18px] text-[#696969]">
        {desc}
      </p>
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2.5">{children}</div>}
    </div>
  );
}

export function EmptyState({
  title,
  desc,
  action,
}: {
  title: string;
  desc: string;
  action?: ReactNode;
}) {
  return (
    <StateShell
      icon={Inbox}
      iconClass="border border-[#ECECE7] bg-[#F7F7F4] text-[#8A8A8A]"
      title={title}
      desc={desc}
    >
      {action}
    </StateShell>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <StateShell
      icon={AlertTriangle}
      iconClass="border border-[#F3C6C6] bg-[#FDF0F0] text-[#B3261E]"
      title="Terjadi kesalahan"
      desc="Data gagal dimuat. Coba lagi, atau ulangi beberapa saat lagi."
    >
      <PriButton variant="white" onClick={onRetry}>
        Coba lagi
      </PriButton>
    </StateShell>
  );
}

export function SessionExpiredState() {
  return (
    <StateShell
      icon={Lock}
      iconClass="border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563]"
      title="Sesi kamu berakhir"
      desc="Masuk kembali untuk melanjutkan mengelola listing panen dan penawaranmu."
    >
      <a
        href="/login"
        className="inline-flex items-center gap-2 rounded-xl bg-[#D0EE7C] px-5 py-3 text-[14px] font-semibold text-black transition-colors hover:bg-[#C5E56A]"
      >
        Masuk lagi
      </a>
    </StateShell>
  );
}

export function DeniedState() {
  return (
    <StateShell
      icon={ShieldX}
      iconClass="border border-[#F3C6C6] bg-[#FDF0F0] text-[#B3261E]"
      title="Akses ditolak"
      desc="Halaman ini hanya untuk akun Petani. Hak akses tetap dijaga di backend."
    >
      <a
        href="/petani"
        className="inline-flex items-center gap-2 rounded-xl bg-[#D0EE7C] px-5 py-3 text-[14px] font-semibold text-black transition-colors hover:bg-[#C5E56A]"
      >
        Ke Beranda
      </a>
    </StateShell>
  );
}

export function PageSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-[104px] animate-pulse rounded-[18px] border border-[#E3E3E3] bg-white/95 p-4"
          >
            <div className="h-3 w-24 animate-pulse rounded bg-[#EFEFEF]" />
            <div className="mt-4 h-6 w-20 animate-pulse rounded bg-[#EFEFEF]" />
          </div>
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-[88px] animate-pulse rounded-[18px] border border-[#E3E3E3] bg-white/95 p-4"
        >
          <div className="h-3 w-40 animate-pulse rounded bg-[#EFEFEF]" />
          <div className="mt-3 h-3 w-64 animate-pulse rounded bg-[#F5F5F5]" />
        </div>
      ))}
    </div>
  );
}

/** Gerbang state halaman: memuat / error / 401 / 403 / siap. */
export function PageGate({
  state,
  children,
  skeleton,
}: {
  state: "loading" | "ready" | "error" | "401" | "403";
  children: ReactNode;
  skeleton?: ReactNode;
}) {
  if (state === "loading") return <>{skeleton ?? <PageSkeleton />}</>;
  if (state === "error")
    return (
      <ErrorState
        onRetry={() => {
          if (typeof window !== "undefined") window.location.reload();
        }}
      />
    );
  if (state === "401") return <SessionExpiredState />;
  if (state === "403") return <DeniedState />;
  return <>{children}</>;
}

/* ---------------------------------- Form ---------------------------------- */

const fieldCls =
  "w-full rounded-xl border border-[#E3E3E3] bg-[#FBFBFB] px-3.5 py-3 font-sans text-[13px] text-[#203320] placeholder:text-[#9A9A9A] focus:border-[#203320] focus:bg-white focus:outline-none";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="font-sans text-[12px] font-semibold text-[#203320]">
          {label}
        </label>
        {hint && <span className="font-sans text-[10.5px] text-[#9A9A9A]">{hint}</span>}
      </div>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p role="alert" className="mt-1 font-sans text-[11px] leading-[15px] text-[#B3261E]">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  invalid = false,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: "numeric" | "text";
  invalid?: boolean;
}) {
  return (
    <input
      id={id}
      type={type}
      inputMode={inputMode}
      value={value}
      placeholder={placeholder}
      aria-invalid={invalid || undefined}
      onChange={(e) => onChange(e.target.value)}
      className={`${fieldCls} ${invalid ? "border-[#E4A6A6] bg-[#FDF7F7]" : ""}`}
    />
  );
}

export function SelectInput({
  id,
  value,
  onChange,
  options,
  invalid = false,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  invalid?: boolean;
}) {
  return (
    <select
      id={id}
      value={value}
      aria-invalid={invalid || undefined}
      onChange={(e) => onChange(e.target.value)}
      className={`${fieldCls} cursor-pointer appearance-none ${invalid ? "border-[#E4A6A6] bg-[#FDF7F7]" : ""}`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function TextArea({
  id,
  value,
  onChange,
  placeholder,
  rows = 3,
  invalid = false,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  invalid?: boolean;
}) {
  return (
    <textarea
      id={id}
      rows={rows}
      value={value}
      placeholder={placeholder}
      aria-invalid={invalid || undefined}
      onChange={(e) => onChange(e.target.value)}
      className={`${fieldCls} resize-none ${invalid ? "border-[#E4A6A6] bg-[#FDF7F7]" : ""}`}
    />
  );
}

/**
 * Unggah foto bukti (PRD 7.7 ringkas): pratinjau, validasi tipe/ukuran, hapus.
 * Kontrol di halaman induk agar bisa mengunci tombol simpan.
 */
export function FotoUpload({
  id,
  label = "Ambil / pilih foto",
  hint = "JPG/PNG/WebP · maks 5 MB",
  fileName,
  error,
  onSelect,
  onRemove,
}: {
  id: string;
  label?: string;
  hint?: string;
  fileName: string | null;
  error?: string | null;
  onSelect: (file: File) => void;
  onRemove: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div>
      <input
        ref={ref}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelect(file);
          e.target.value = "";
        }}
      />
      <div className="flex items-center gap-3">
        <label
          htmlFor={id}
          className={`flex h-[84px] w-[118px] shrink-0 cursor-pointer flex-col items-center justify-center gap-[5px] rounded-[14px] text-center ${
            error
              ? "border-[1.5px] border-dashed border-[#E4A6A6] bg-[#FDF7F7] text-[#B3261E]"
              : fileName
                ? "border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563] shadow-[0_3px_8px_rgba(32,51,32,0.08)]"
                : "border-[1.5px] border-dashed border-[#D9D9D4] bg-white text-[#9A9A9A]"
          }`}
        >
          <Camera aria-hidden="true" className="h-[22px] w-[22px]" />
          <span className="text-center text-[10.5px] leading-tight font-semibold">
            {fileName ? "Ganti foto" : label}
          </span>
        </label>
        <div className="min-w-0 flex-1">
          {fileName ? (
            <>
              <p className="truncate font-sans text-[12px] font-semibold text-[#203320]">
                {fileName}
              </p>
              <p className="mt-0.5 font-sans text-[11px] text-[#696969]">{hint}</p>
              <button
                type="button"
                onClick={onRemove}
                className="mt-1 cursor-pointer font-sans text-[11px] font-semibold text-[#B3261E] hover:underline"
              >
                Hapus foto
              </button>
            </>
          ) : (
            <p className="font-sans text-[11px] leading-[16px] text-[#9A9A9A]">
              {error ?? "Foto bukti opsional — membantu Mitra Niaga menilai kualitas."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* --------------------------- Komponen khusus Prediksi AI --------------------------- */

export interface ToolRun {
  name: string;
  status: "sukses" | "gagal" | "melewati";
  durasi: string;
  mode: "AI" | "Fallback";
}

/** Jejak 4 tool sebagai bukti angka berasal dari data (PRD 7.2 / 7.9). */
export function ToolTrace({ tools }: { tools: ToolRun[] }) {
  return (
    <ul className="mt-3 flex flex-col gap-2">
      {tools.map((t) => (
        <li
          key={t.name}
          className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[12px] border border-[#EFEFEF] bg-[#FBFBFB] px-3.5 py-2.5"
        >
          <code className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-[#203320]">
            {t.name}
          </code>
          <Pill tone={t.status === "sukses" ? "lime" : t.status === "gagal" ? "red" : "grey"}>
            {t.status === "sukses" ? "Sukses" : t.status === "gagal" ? "Gagal" : "Dilewati"}
          </Pill>
          <span className="font-sans text-[11px] text-[#696969]">{t.durasi}</span>
          <Pill tone={t.mode === "AI" ? "forest" : "amber"}>
            {t.mode === "AI" ? "Mode AI" : "Fallback"}
          </Pill>
        </li>
      ))}
    </ul>
  );
}

/** Kartu hasil berlabel "Estimasi" dengan rentang (PRD 7.9). */
export function EstimationCard({
  title,
  range,
  unit,
  note,
  accent = false,
  footer,
}: {
  title: string;
  range: string;
  unit?: string;
  note: string;
  accent?: boolean;
  footer?: ReactNode;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col rounded-[16px] border p-4 ${
        accent
          ? "border-[#203320] bg-[#203320] text-white"
          : "border-[#E3E3E3] bg-white text-[#203320]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`font-sans text-[11px] leading-tight font-bold ${accent ? "text-white/85" : "text-[#696969]"}`}
        >
          {title}
        </span>
        <span
          className={`rounded-full px-2 py-0.5 font-sans text-[9.5px] font-bold ${
            accent ? "bg-[#D0EE7C] text-[#203320]" : "bg-[#F1FADF] text-[#3E7A2E]"
          }`}
        >
          Estimasi
        </span>
      </div>
      <p
        className={`mt-3 font-sans text-[22px] leading-tight font-extrabold ${accent ? "text-white" : "text-[#203320]"}`}
      >
        {range}
        {unit && (
          <span className={`ml-1 text-[13px] font-semibold ${accent ? "text-white/80" : "text-[#696969]"}`}>
            {unit}
          </span>
        )}
      </p>
      <p
        className={`mt-2 font-sans text-[11.5px] leading-[16px] ${accent ? "text-white/70" : "text-[#696969]"}`}
      >
        {note}
      </p>
      {footer && <div className="mt-auto pt-3">{footer}</div>}
    </div>
  );
}

/** Kartu Sumber Data: asal, waktu pembaruan, jumlah sampel (PRD 7.9). */
export function SumberDataCard({
  rows,
  badge = true,
}: {
  rows: { keluaran: string; sumber: string; pembaruan: string; sampel?: string }[];
  badge?: boolean;
}) {
  return (
    <Card className="min-w-0">
      <CardHead
        icon={Database}
        title="Sumber Data"
        sub="Dari mana angka prediksi ini berasal."
        right={badge ? <SimulasiBadge /> : undefined}
      />
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#EFEFEF] font-sans text-[10px] font-bold tracking-[0.6px] text-[#696969] uppercase">
              <th className="py-2 pr-3">Keluaran</th>
              <th className="py-2 pr-3">Sumber</th>
              <th className="py-2 pr-3">Diperbarui</th>
              <th className="py-2">Sampel</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.keluaran}
                className="border-b border-[#F5F5F5] font-sans text-[11.5px] text-[#203320] last:border-b-0"
              >
                <td className="py-2.5 pr-3 font-semibold">{r.keluaran}</td>
                <td className="py-2.5 pr-3 text-[#3A3A3A]">{r.sumber}</td>
                <td className="py-2.5 pr-3 whitespace-nowrap text-[#696969]">{r.pembaruan}</td>
                <td className="py-2.5 whitespace-nowrap text-[#696969]">{r.sampel ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 flex items-center gap-1.5 font-sans text-[11px] text-[#696969]">
        <Sparkles aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        Setiap angka bersumber dari data di atas; ringkasan teks disusun otomatis.
      </p>
    </Card>
  );
}
