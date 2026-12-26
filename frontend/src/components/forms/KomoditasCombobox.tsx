"use client";

import { useState } from "react";
import { Check, Plus, Search } from "lucide-react";
import {
  normalizeKomoditasCode,
  rapikanNamaKomoditas,
  useSharedStore,
} from "@/lib/shared-store";

/**
 * Input komoditas dengan autocomplete dari master (PRD v1.7).
 * Pembeli/Petani boleh mengetik komoditas baru; master bertambah otomatis
 * saat data disimpan.
 */
export function KomoditasCombobox({
  id,
  value,
  onChange,
  invalid = false,
  placeholder = "Ketik komoditas, mis. Kentang",
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  invalid?: boolean;
  placeholder?: string;
}) {
  const { komoditas } = useSharedStore();
  const [open, setOpen] = useState(false);

  const trimmed = value.trim();
  const q = trimmed.toLowerCase();
  const kode = normalizeKomoditasCode(value);
  const exact = komoditas.find((k) => k.kode === kode);
  const filtered = komoditas.filter(
    (k) =>
      !q ||
      k.nama.toLowerCase().includes(q) ||
      k.kode.toLowerCase().includes(q),
  );
  const isNew = trimmed.length >= 2 && !exact;

  return (
    <div className="relative">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9A9A9A]"
        />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-autocomplete="list"
          aria-invalid={invalid || undefined}
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          className={`w-full rounded-xl border border-[#E3E3E3] bg-[#FBFBFB] py-3 pr-3.5 pl-10 font-sans text-[13px] text-[#203320] placeholder:text-[#9A9A9A] focus:border-[#203320] focus:bg-white focus:outline-none ${
            invalid ? "border-[#E4A6A6] bg-[#FDF7F7]" : ""
          }`}
        />
      </div>

      {open && (
        <div
          id={`${id}-listbox`}
          role="listbox"
          className="absolute z-30 mt-1 max-h-[210px] w-full overflow-y-auto rounded-xl border border-[#E3E3E3] bg-white p-1 shadow-[0_16px_40px_rgba(22,33,26,0.16)]"
        >
          {filtered.map((k) => {
            const selected = exact?.kode === k.kode;
            return (
              <button
                key={k.kode}
                type="button"
                role="option"
                aria-selected={selected}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(k.nama);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-left font-sans text-[12.5px] transition-colors hover:bg-[#F4F4F4] ${
                  selected ? "font-semibold text-[#203320]" : "text-[#3A3A3A]"
                }`}
              >
                <span className="min-w-0 truncate">
                  {k.nama}
                  <span className="ml-1.5 font-mono text-[10.5px] text-[#9A9A9A]">
                    {k.kode}
                  </span>
                </span>
                {selected && <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}

          {isNew && (
            <button
              type="button"
              role="option"
              aria-selected={false}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange(rapikanNamaKomoditas(trimmed));
                setOpen(false);
              }}
              className="mt-0.5 flex w-full cursor-pointer items-center gap-2 rounded-lg bg-[#F1FADF] px-3 py-2 text-left font-sans text-[12.5px] font-semibold text-[#203320] transition-colors hover:bg-[#EAF7C8]"
            >
              <Plus aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0 truncate">
                Tambah komoditas baru: {rapikanNamaKomoditas(trimmed)}
              </span>
            </button>
          )}

          {filtered.length === 0 && !isNew && (
            <p className="px-3 py-2 font-sans text-[12px] text-[#696969]">
              Ketik minimal 2 huruf untuk menambah komoditas baru.
            </p>
          )}
        </div>
      )}

      {isNew ? (
        <p className="mt-1 font-sans text-[11px] leading-[15px] text-[#3E7A2E]">
          Komoditas baru — &ldquo;{rapikanNamaKomoditas(trimmed)}&rdquo; akan
          ditambahkan ke master saat disimpan.
        </p>
      ) : (
        <p className="mt-1 font-sans text-[11px] leading-[15px] text-[#9A9A9A]">
          Pilih dari master atau ketik komoditas baru.
        </p>
      )}
    </div>
  );
}
