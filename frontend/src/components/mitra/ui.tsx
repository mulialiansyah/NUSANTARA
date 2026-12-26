import type { ReactNode } from "react";
import { Camera, Check, ChevronRight, Loader, Plus, X, type LucideIcon } from "lucide-react";
import { isBlocked, statusLabels, statusStyles, type Provenance } from "@/lib/provenance";

export type PillTone = "amber" | "lime" | "grey" | "forest" | "red";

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

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-[18px] border border-[#E3E3E3] bg-white/95 p-4 shadow-[0_8px_22px_rgba(32,51,32,0.06)] sm:p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export function Avatar({
  initials,
  size = "md",
}: {
  initials: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const dims =
    size === "sm"
      ? "h-7 w-7 rounded-[9px] text-[10px]"
      : "h-9 w-9 rounded-[12px] text-[11px]";
  return (
    <span
      className={`flex shrink-0 items-center justify-center border border-[#ECECE7] bg-[#F7F7F4] font-extrabold text-[#4B5563] shadow-[0_2px_6px_rgba(32,51,32,0.07)] ${dims}`}
    >
      {initials}
    </span>
  );
}

export function Kebab() {
  return (
    <span aria-hidden="true" className="flex shrink-0 flex-col items-center gap-[3px]">
      <span className="block h-[3px] w-[3px] rounded-full bg-[#696969]" />
      <span className="block h-[3px] w-[3px] rounded-full bg-[#696969]" />
      <span className="block h-[3px] w-[3px] rounded-full bg-[#696969]" />
    </span>
  );
}

export function StatCard({
  label,
  value,
  delta,
  deltaClass,
  icon: Icon,
  iconBg,
}: {
  label: string;
  value: string;
  delta: string;
  deltaClass: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
}) {
  return (
    <div
      className="min-w-0 flex-1 rounded-[18px] border border-[#E3E3E3] bg-white/92 p-4 shadow-[0_8px_22px_rgba(32,51,32,0.07)] backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[12px] font-semibold text-[#203320]">{label}</span>
        <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-[#696969]" />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span
          className={`flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-[#203320] ${iconBg}`}
        >
          <Icon className="h-[17px] w-[17px]" />
        </span>
        <span className="text-[20px] font-extrabold whitespace-nowrap text-[#203320]">{value}</span>
        <span className={`ml-auto text-[10.5px] font-bold whitespace-nowrap ${deltaClass}`}>
          {delta}
        </span>
      </div>
    </div>
  );
}

export function PageHead({
  sub,
  pill,
  pillClassName = "text-[#D0EE7C]",
}: {
  title?: string;
  sub: string;
  pill: string;
  pillClassName?: string;
}) {
  return (
    <section
      className="flex flex-wrap items-center gap-3 rounded-[18px] border border-[#E7E7E7] bg-white px-4 py-3"
    >
      <p className="min-w-0 flex-1 font-sans text-[12.5px] leading-[18px] text-[#696969]">{sub}</p>
      <span
        className={`inline-flex shrink-0 items-center rounded-full bg-[#203320] px-3.5 py-1.5 font-sans text-[11px] font-bold whitespace-nowrap ${pillClassName}`}
      >
        {pill}
      </span>
    </section>
  );
}

export function PriButton({
  children,
  variant = "lime",
  disabled = false,
  onClick,
  title,
  className = "",
}: {
  children: ReactNode;
  variant?: "lime" | "white";
  disabled?: boolean;
  onClick?: () => void;
  title?: string;
  className?: string;
}) {
  const cls =
    variant === "lime"
      ? "bg-[#D0EE7C] text-black hover:bg-[#C5E56A]"
      : "border border-[#E3E3E3] bg-white text-[#203320] hover:bg-[#F6F6F6]";
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-[14px] font-semibold whitespace-nowrap transition-colors ${
        disabled ? "cursor-not-allowed bg-[#EFEFEF] text-[#9A9A9A]" : `cursor-pointer ${cls}`
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function PhotoStrip({ children }: { children?: React.ReactNode }) {
  const slots = [
    { label: "Foto barang datang", sub: "Terlampir", empty: false },
    { label: "Foto hasil cek", sub: "Terlampir", empty: false },
    { label: "Tambah foto", sub: "Opsional", empty: true },
  ] as const;
  return (
    <div className="mt-3 flex flex-wrap gap-2.5">
      {slots.map((s) => (
        <div
          key={s.label}
          className={`flex h-[84px] w-[118px] flex-col items-center justify-center gap-[5px] rounded-[14px] ${
            s.empty
              ? "border-[1.5px] border-dashed border-[#D9D9D4] bg-[#FBFBF9] text-[#9A9A9A]"
              : "border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563] shadow-[0_3px_8px_rgba(32,51,32,0.08)]"
          }`}
        >
          {s.empty ? (
            <Plus aria-hidden="true" className="h-[22px] w-[22px]" />
          ) : (
            <Camera aria-hidden="true" className="h-[22px] w-[22px]" />
          )}
          <span className="text-center text-[10.5px] leading-tight font-semibold">{s.label}</span>
          <span
            className={`text-[9.5px] ${s.empty ? "text-[#9A9A9A]" : "text-[#696969]"}`}
          >{s.sub}</span>
        </div>
      ))}
    </div>
  );
}

/** Badge asal foto (PRD 7.11): selalu berisi teks, warna hanya pendukung. */
export function ProvenanceBadge({ provenance }: { provenance: Provenance }) {
  const blocked = isBlocked(provenance.status);
  const Icon =
    provenance.status === "checking"
      ? Loader
      : provenance.status === "camera"
        ? Check
        : blocked
          ? X
          : Plus;
  return (
    <div className="flex flex-col gap-1">
      <span
        className={`inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-1 text-center text-[10px] font-bold ${statusStyles[provenance.status]}`}
      >
        <Icon
          aria-hidden="true"
          className={`h-3 w-3 ${provenance.status === "checking" ? "animate-spin" : ""}`}
          strokeWidth={2.5}
        />
        {statusLabels[provenance.status]}
      </span>
      <span
        className="truncate text-[10px] leading-[14px] text-[#696969]"
        title={provenance.detail}
      >
        {provenance.detail}
      </span>
    </div>
  );
}

/**
 * Slot foto kamera untuk QC (PRD 7.11): kamera in-app, pratinjau, dan badge asal foto.
 * Kontrolnya di tangan halaman induk agar status verifikasi bisa mengunci tombol simpan.
 */
export function QcCaptureSlot({
  id,
  label,
  sub,
  preview,
  provenance,
  error,
  onSelect,
  onRemove,
}: {
  id: string;
  label: string;
  sub?: string;
  preview: string | null;
  provenance: Provenance | null;
  error?: string | null;
  onSelect: (file: File) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex w-[150px] flex-col gap-2">
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelect(file);
          e.target.value = "";
        }}
      />
      <div className="relative">
        <label
          htmlFor={id}
          className={`flex h-[84px] w-full cursor-pointer flex-col items-center justify-center gap-[5px] rounded-[14px] px-2 text-center ${
            preview
              ? "border border-[#ECECE7] bg-[#F7F7F4] p-0 shadow-[0_3px_8px_rgba(32,51,32,0.08)]"
              : "border-[1.5px] border-dashed border-[#D9D9D4] bg-[#FBFBF9] text-[#9A9A9A]"
          }`}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt={label} className="h-full w-full rounded-[13px] object-cover" />
          ) : (
            <>
              {error ? (
                <X aria-hidden="true" className="h-[22px] w-[22px] text-[#9B1C1C]" />
              ) : (
                <Camera aria-hidden="true" className="h-[22px] w-[22px]" />
              )}
              <span className="text-center text-[10.5px] leading-tight font-semibold">{label}</span>
              {sub && (
                <span className={`text-[9.5px] ${error ? "text-[#9B1C1C]" : "text-[#696969]"}`}>
                  {sub}
                </span>
              )}
            </>
          )}
        </label>
        {preview && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Hapus ${label}`}
            className="absolute -top-1.5 -right-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-[#ECECE7] bg-white text-[#4B5563] shadow-[0_2px_5px_rgba(32,51,32,0.15)]"
          >
            <X aria-hidden="true" className="h-3 w-3" strokeWidth={2.5} />
          </button>
        )}
      </div>
      {provenance && <ProvenanceBadge provenance={provenance} />}
      {error && !preview && <p className="text-[10px] leading-[14px] text-[#9B1C1C]">{error}</p>}
    </div>
  );
}

export function CardHead({
  icon: Icon,
  title,
  sub,
  right,
  iconClass = "border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563] shadow-[0_3px_8px_rgba(32,51,32,0.08)]",
}: {
  icon?: LucideIcon;
  title: string;
  sub?: string;
  right?: ReactNode;
  iconClass?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span
            aria-hidden="true"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[15px] ${iconClass}`}
          >
            <Icon className="h-[18px] w-[18px]" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="font-sans text-[15px] leading-tight font-extrabold text-[#203320]">{title}</h2>
          {sub && <p className="mt-1 font-sans text-[12px] leading-[17px] text-[#696969]">{sub}</p>}
        </div>
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function StatTile({
  icon: Icon,
  label,
  value,
  helper,
}: {
  icon?: LucideIcon;
  label: string;
  value: string;
  helper?: string;
  tone?: PillTone;
}) {
  return (
    <div className="min-w-0 rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] p-3.5">
      <div className="flex items-center gap-2">
        {Icon && (
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563] shadow-[0_2px_6px_rgba(32,51,32,0.07)]"
          >
            <Icon className="h-[15px] w-[15px]" />
          </span>
        )}
        <span className="truncate font-sans text-[10.5px] font-bold tracking-[0.6px] text-[#696969] uppercase">
          {label}
        </span>
      </div>
      <p className="mt-2 font-sans text-[22px] leading-none font-extrabold text-[#203320]">{value}</p>
      {helper && <p className="mt-1.5 font-sans text-[11px] leading-[15px] text-[#696969]">{helper}</p>}
    </div>
  );
}

export function StepRow({
  index,
  title,
  sub,
  state = "pending",
  last = false,
}: {
  index: number;
  title: string;
  sub?: string;
  state?: "done" | "active" | "pending";
  last?: boolean;
}) {
  const bubble =
    state === "done"
      ? "bg-[#203320] text-[#D0EE7C]"
      : state === "active"
        ? "bg-[#D0EE7C] text-[#203320] ring-4 ring-[#D0EE7C]/30"
        : "bg-[#EFEFEF] text-[#8A8A8A]";
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-sans text-[11px] font-extrabold ${bubble}`}
        >
          {index}
        </span>
        {!last && <span className="mt-1 w-px flex-1 bg-[#E7E7E7]" />}
      </div>
      <div className={`min-w-0 flex-1 ${last ? "" : "pb-4"}`}>
        <p
          className={`font-sans text-[13px] leading-tight ${
            state === "pending" ? "text-[#8A8A8A]" : "font-semibold text-[#203320]"
          }`}
        >
          {title}
        </p>
        {sub && <p className="mt-0.5 font-sans text-[11.5px] leading-[16px] text-[#696969]">{sub}</p>}
      </div>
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
      <span className="text-right font-sans text-[12.5px] font-semibold text-[#203320]">{value}</span>
    </div>
  );
}

export function MonoRow({ children, last = false }: { children: ReactNode; last?: boolean }) {
  return (
    <div
      className={`flex items-center gap-2.5 border-b border-[#EFEFEF] py-2 font-mono text-[12px] text-[#3A3A3A] ${last ? "border-b-0" : ""}`}
    >
      <span aria-hidden="true" className="block h-2 w-2 shrink-0 rounded-full bg-[#84B547]" />
      <span className="min-w-0">{children}</span>
    </div>
  );
}