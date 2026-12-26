"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export const cardCls =
  "rounded-[18px] border border-[#E3E3E3] bg-white p-4 shadow-[0_8px_22px_rgba(32,51,32,0.06)] sm:p-5";

export const fieldCls =
  "w-full rounded-xl border border-[#E3E3E3] bg-[#FBFBFB] px-3.5 py-3 font-sans text-[13px] text-[#203320] placeholder:text-[#9A9A9A] focus:border-[#203320] focus:bg-white focus:outline-none";

export function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="font-sans text-[12px] font-semibold text-[#203320]"
      >
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p role="alert" className="mt-1 font-sans text-[11px] leading-[15px] text-[#B3261E]">
          {error}
        </p>
      )}
    </div>
  );
}

export function SectionTitle({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <h3 className="flex items-center gap-2 font-sans text-[14px] font-extrabold text-[#203320]">
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#ECECE7] bg-[#F7F7F4] text-[#4B5563]"
      >
        <Icon className="h-4 w-4" />
      </span>
      {title}
    </h3>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`inline-flex h-6 w-11 shrink-0 items-center overflow-hidden rounded-full p-0.5 transition-colors ${
        checked ? "bg-[#203320]" : "bg-[#D9D9D4]"
      } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
    >
      <span
        aria-hidden="true"
        className={`block h-5 w-5 shrink-0 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25)] transition-transform duration-200 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}
