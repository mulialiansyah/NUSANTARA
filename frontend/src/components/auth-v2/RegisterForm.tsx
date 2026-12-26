"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

const roles = [
  { id: "mitra", title: "Mitra Niaga", desc: "Pengadaan & QC" },
  { id: "petani", title: "Petani", desc: "Pasokan panen" },
  { id: "buyer", title: "Buyer", desc: "Permintaan stok" },
] as const;

type RoleId = (typeof roles)[number]["id"];

const inputClass =
  "h-[46px] w-full rounded-[14px] border border-[#e2e6e0] bg-[#f6f6f6] px-4 font-sans text-[14px] text-black placeholder:text-[#696969] focus:border-[#203320] focus:outline-none";

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-[6px]">
      <label
        htmlFor={htmlFor}
        className="font-sans text-[13px] font-semibold text-[#3a3a3a]"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  autoComplete: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputClass} pr-12`}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        aria-pressed={visible}
        className="absolute right-4 top-1/2 flex h-[18px] w-[18px] -translate-y-1/2 items-center justify-center"
      >
        <img
          src="/images/auth-v2/design/cd56a23862c37bfe.svg"
          alt=""
          width={18}
          height={18}
        />
      </button>
    </div>
  );
}

export function RegisterForm() {
  const [role, setRole] = useState<RoleId>("mitra");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [business, setBusiness] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const clearNotice = () => setNotice(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password.length < 8) {
      setNotice("Kata sandi minimal 8 karakter.");
      return;
    }
    if (password !== confirm) {
      setNotice("Konfirmasi sandi belum sama.");
      return;
    }
    setNotice(
      "Mode pratinjau — pendaftaran belum terhubung ke API backend. Akun akan berstatus menunggu verifikasi admin.",
    );
  };

  return (
    <div className="flex w-full max-w-[520px] flex-col gap-[14px]">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-[10px]">
          <img
            src="/images/auth-v2/design/887004c944d4b3ba.svg"
            alt=""
            width={10}
            height={10}
            className="h-[10px] w-[10px]"
          />
          <span className="font-sans text-[12px] font-bold tracking-[1.2px] text-black">
            PENDAFTARAN AKUN
          </span>
        </div>
        <h1 className="font-mono text-[30px] font-semibold leading-[36px] text-black">
          Buat akun NUSANTARA
        </h1>
        <p className="font-sans text-[13px] font-normal leading-[19px] text-[#696969]">
          Pilih peran Anda. Akun Admin hanya dibuat oleh pengelola melalui
          CLI/seeding.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-[14px]">
        <div className="flex flex-col gap-[6px]">
          <span className="font-sans text-[13px] font-semibold text-[#3a3a3a]">
            Pilih Peran
          </span>
          <div className="grid grid-cols-1 gap-[10px] min-[480px]:grid-cols-3" role="radiogroup" aria-label="Pilih Peran">
            {roles.map((r) => {
              const selected = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setRole(r.id);
                    clearNotice();
                  }}
                  className={`relative h-[72px] cursor-pointer rounded-[14px] p-3 text-left transition-colors ${
                    selected
                      ? "border-[1.8px] border-[#203320] bg-[#F3FADE]"
                      : "border border-[#E2E6E0] bg-[#F6F6F6] hover:border-[#c9d2c4]"
                  }`}
                >
                  <span className="block pr-6 font-sans text-[13.5px] font-semibold leading-[18px] text-black">
                    {r.title}
                  </span>
                  <span className="mt-1 block font-sans text-[11.5px] leading-[15px] text-[#696969]">
                    {r.desc}
                  </span>
                  {selected && (
                    <span className="absolute right-2 top-2 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#203320]">
                      <img
                        src="/images/auth-v2/design/3160499a6fb51fb2.svg"
                        alt=""
                        width={12}
                        height={12}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-[14px] min-[480px]:grid-cols-2">
          <Field label="Nama Lengkap" htmlFor="register-name">
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => { setName(e.target.value); clearNotice(); }}
              placeholder="Budi Santoso"
              className={inputClass}
            />
          </Field>
          <Field label="Nomor WhatsApp" htmlFor="register-phone">
            <input
              id="register-phone"
              type="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => { setPhone(e.target.value); clearNotice(); }}
              placeholder="0812-xxxx-xxxx"
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="Email" htmlFor="register-email">
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => { setEmail(e.target.value); clearNotice(); }}
            placeholder="budi@koperasi-segar.id"
            className={inputClass}
          />
        </Field>

        <Field label="Nama Usaha / Kelompok Tani" htmlFor="register-business">
          <input
            id="register-business"
            type="text"
            autoComplete="organization"
            required
            value={business}
            onChange={(e) => { setBusiness(e.target.value); clearNotice(); }}
            placeholder="UD Tani Makmur Sejahtera"
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-1 gap-[14px] min-[480px]:grid-cols-2">
          <Field label="Kata Sandi" htmlFor="register-password">
            <PasswordInput
              id="register-password"
              value={password}
              onChange={(v) => { setPassword(v); clearNotice(); }}
              placeholder="Min. 8 karakter"
              autoComplete="new-password"
            />
          </Field>
          <Field label="Konfirmasi Sandi" htmlFor="register-confirm">
            <PasswordInput
              id="register-confirm"
              value={confirm}
              onChange={(v) => { setConfirm(v); clearNotice(); }}
              placeholder="Ulangi sandi"
              autoComplete="new-password"
            />
          </Field>
        </div>

        <div className="rounded-[12px] bg-[#FEF3C7] px-[14px] py-[10px]">
          <p className="font-sans text-[12px] font-medium leading-[15px] text-[#92400E]">
            Akun anda menunggu verifikasi admin
          </p>
        </div>

        <button
          type="submit"
          className="flex h-[54px] w-full cursor-pointer items-center justify-between rounded-full bg-[#d0ee7c] pl-6 pr-[9px] font-sans text-[15px] font-semibold text-black transition-colors hover:bg-[#c5e56a]"
        >
          <span>Ajukan Pendaftaran</span>
          <span className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#203320]">
            <img
              src="/images/auth-v2/design/25087bc8d0acce0e.svg"
              alt=""
              width={18}
              height={18}
              className="h-[18px] w-[18px]"
            />
          </span>
        </button>

        {notice && (
          <p
            role="status"
            className="text-center font-sans text-[13px] text-[#696969]"
          >
            {notice}
          </p>
        )}
      </form>

      <p className="text-center font-sans text-[13px] text-[#696969]">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#203320] hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
