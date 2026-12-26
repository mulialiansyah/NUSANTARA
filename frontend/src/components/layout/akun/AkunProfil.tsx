"use client";

import { useState } from "react";
import {
  PERAN_LABEL,
  simpanProfil,
  useAkunStore,
  type ProfilAkun,
  type RoleAkun,
} from "@/lib/akun";
import { cardCls, Field, fieldCls } from "./parts";

export function AkunProfil({ role }: { role: RoleAkun }) {
  const { profil } = useAkunStore();
  const data = profil[role];

  const [form, setForm] = useState<ProfilAkun>({ ...data });
  const [errors, setErrors] = useState<Partial<Record<keyof ProfilAkun, string>>>({});
  const [banner, setBanner] = useState<string | null>(null);

  function simpan() {
    const e: Partial<Record<keyof ProfilAkun, string>> = {};
    if (form.nama.trim().length < 2) e.nama = "Nama minimal 2 karakter.";
    if (!form.email.includes("@") || form.email.trim().length < 5)
      e.email = "Masukkan email yang valid.";
    if (form.telepon.trim().length < 6) e.telepon = "Nomor telepon minimal 6 digit.";
    if (form.alamat.trim().length < 4) e.alamat = "Alamat minimal 4 karakter.";
    setErrors(e);
    if (Object.keys(e).length > 0) {
      setBanner(null);
      return;
    }
    simpanProfil(role, {
      nama: form.nama.trim(),
      email: form.email.trim(),
      telepon: form.telepon.trim(),
      alamat: form.alamat.trim(),
    });
    setBanner("Profil tersimpan (simulasi — belum dikirim ke backend).");
  }

  return (
    <div className="flex flex-col gap-4">
      {banner && (
        <div
          role="status"
          className="rounded-[14px] border border-[#CBE79A] bg-[#F1FADF] px-4 py-3 font-sans text-[12.5px] leading-[18px] text-[#203320]"
        >
          {banner}
        </div>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
        <div className={cardCls}>
          <h3 className="font-sans text-[14px] font-extrabold text-[#203320]">Data Profil</h3>
          <p className="mt-1 font-sans text-[12px] text-[#696969]">
            Perubahan nama langsung ikut tampil di sapaan beranda.
          </p>
          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <Field label="Nama" htmlFor="akun-nama" error={errors.nama}>
              <input
                id="akun-nama"
                value={form.nama}
                onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))}
                className={fieldCls}
              />
            </Field>
            <Field label="Email" htmlFor="akun-email" error={errors.email}>
              <input
                id="akun-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className={fieldCls}
              />
            </Field>
            <Field label="Nomor WhatsApp" htmlFor="akun-telepon" error={errors.telepon}>
              <input
                id="akun-telepon"
                value={form.telepon}
                onChange={(e) => setForm((f) => ({ ...f, telepon: e.target.value }))}
                className={fieldCls}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Alamat" htmlFor="akun-alamat" error={errors.alamat}>
                <textarea
                  id="akun-alamat"
                  rows={2}
                  value={form.alamat}
                  onChange={(e) => setForm((f) => ({ ...f, alamat: e.target.value }))}
                  className={`${fieldCls} resize-none`}
                />
              </Field>
            </div>
          </div>
          <button
            type="button"
            onClick={simpan}
            className="mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D0EE7C] px-5 py-3 font-sans text-[13.5px] font-semibold text-black transition-colors hover:bg-[#C5E56A]"
          >
            Simpan Perubahan
          </button>
        </div>

        <div className={cardCls}>
          <h3 className="font-sans text-[14px] font-extrabold text-[#203320]">Informasi Akun</h3>
          <div className="mt-3 rounded-[14px] border border-[#EFEFEF] bg-[#FBFBFB] px-3.5">
            <div className="flex items-center justify-between gap-3 border-b border-[#EFEFEF] py-2.5">
              <span className="font-sans text-[12px] text-[#696969]">Peran</span>
              <span className="font-sans text-[12.5px] font-semibold text-[#203320]">
                {PERAN_LABEL[role]}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-[#EFEFEF] py-2.5">
              <span className="font-sans text-[12px] text-[#696969]">Status akun</span>
              <span className="font-sans text-[12.5px] font-semibold text-[#3E7A2E]">
                Terverifikasi
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <span className="font-sans text-[12px] text-[#696969]">Mode data</span>
              <span className="font-sans text-[12.5px] font-semibold text-[#92400E]">
                Data simulasi
              </span>
            </div>
          </div>
          <p className="mt-3 font-sans text-[11px] leading-[16px] text-[#9A9A9A]">
            Nama, email, dan kontak dipakai untuk keperluan notifikasi dan pencocokan
            transaksi di demo ini.
          </p>
        </div>
      </div>

      <p className="font-sans text-[10.5px] text-[#9A9A9A]">NUSANTARA v1.7 · Data simulasi</p>
    </div>
  );
}
