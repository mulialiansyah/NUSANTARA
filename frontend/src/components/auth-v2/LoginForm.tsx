"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

const demoAccounts = [
  { role: "Mitra Niaga", email: "mitra@demo.nusantara", featured: true },
  { role: "Petani A", email: "petani@demo.nusantara", featured: false },
  { role: "Buyer / Pembeli", email: "buyer@demo.nusantara", featured: false },
  { role: "Admin", email: "admin@demo.nusantara", featured: false },
];

const inputClass =
  "h-[46px] w-full rounded-[14px] border border-[#e2e6e0] bg-[#f6f6f6] px-4 font-sans text-[14px] text-black placeholder:text-[#696969] focus:border-[#203320] focus:outline-none";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password || submitting) return;
    setSubmitting(true);
    setNotice(null);
    try {
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
      const response = await fetch(`${apiBase}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Login gagal. Periksa email dan kata sandi.");
      }
      const role = String(result.user?.role || "").toLowerCase();
      const destinations: Record<string, string> = {
        admin: "/admin",
        petani: "/petani",
        mitra: "/mitra",
        buyer: "/pembeli",
      };
      const destination = destinations[role];
      if (!destination) throw new Error("Role akun tidak dikenali. Hubungi administrator.");
      window.location.assign(destination);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex w-full max-w-[480px] flex-col gap-5">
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
            MASUK AKUN
          </span>
        </div>
        <h1 className="font-mono text-[30px] font-semibold leading-[36px] text-black">
          Selamat datang kembali
        </h1>
        <p className="font-sans text-[14px] font-normal leading-[21px] text-[#696969]">
          Masuk untuk mengelola panen, stok, QC, atau pesanan sesuai peran
          Anda.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col">
        <div className="flex flex-col gap-[14px]">
          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="login-email"
              className="font-sans text-[13px] font-semibold text-[#3a3a3a]"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setNotice(null);
              }}
              placeholder="nama@nusantara.id"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="login-password"
              className="font-sans text-[13px] font-semibold text-[#3a3a3a]"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setNotice(null);
                }}
                placeholder="Masukkan kata sandi"
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                aria-pressed={showPassword}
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
          </div>

          <div className="flex h-[22px] items-center justify-between">
            <button
              type="button"
              onClick={() => setRemember((prev) => !prev)}
              aria-pressed={remember}
              className="flex items-center gap-2"
            >
              <span
                className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] ${remember
                    ? "bg-[#203320]"
                    : "border border-[#c9d2c4] bg-white"
                  }`}
              >
                {remember && (
                  <img
                    src="/images/auth-v2/design/3160499a6fb51fb2.svg"
                    alt=""
                    width={12}
                    height={12}
                  />
                )}
              </span>
              <span className="font-sans text-[13px] font-normal text-[#3a3a3a]">
                Ingat sesi saya
              </span>
            </button>
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="font-sans text-[13px] font-semibold text-[#203320] hover:underline"
            >
              Lupa kata sandi?
            </a>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-5 flex h-[54px] w-full cursor-pointer disabled:cursor-wait disabled:opacity-70 items-center justify-between rounded-full bg-[#d0ee7c] pl-[22px] pr-[6px] font-sans text-[16px] font-semibold text-black transition-colors hover:bg-[#c5e56a]"
        >
          <span>{submitting ? "Memproses..." : "Masuk ke Dashboard"}</span>
          <span className="flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#203320]">
            <img
              src="/images/auth-v2/design/25087bc8d0acce0e.svg"
              alt=""
              width={20}
              height={20}
              className="h-5 w-5"
            />
          </span>
        </button>

        {notice && (
          <p
            role="status"
            className="mt-3 text-center font-sans text-[13px] text-[#696969]"
          >
            {notice}
          </p>
        )}
      </form>

      <div className="flex items-center gap-4">
        <span className="h-px flex-1 bg-[#e5e5e5]" />
        <span className="font-mono text-[10px] font-medium tracking-[1.8px] text-[#696969]">
          LOGIN DEMO CEPAT
        </span>
        <span className="h-px flex-1 bg-[#e5e5e5]" />
      </div>

      <div className="rounded-2xl border border-[#e2e6e0] p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="font-sans text-[13px] font-semibold text-black">
            Akun Demo (Hasil Seeding)
          </span>
          <span className="rounded-full bg-[#d0ee7c] px-2 py-1 font-sans text-[9px] font-bold tracking-[0.6px] text-[#203320]">
            DATA SINTETIS
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-[10px]">
          {demoAccounts.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setEmail(account.email);
                setNotice(null);
              }}
              className={`cursor-pointer rounded-[10px] p-3 text-left transition-colors hover:bg-[#f6f6f6] ${account.featured
                  ? "border-[1.5px] border-[#203320]"
                  : "border border-[#e2e6e0]"
                }`}
            >
              <span className="block font-sans text-[13px] font-semibold leading-[18px] text-black">
                {account.role}
              </span>
              <span className="mt-1 block break-all font-mono text-[10.5px] leading-[14px] text-[#696969]">
                {account.email}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="text-center font-sans text-[13px] text-[#696969]">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#203320] hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}
