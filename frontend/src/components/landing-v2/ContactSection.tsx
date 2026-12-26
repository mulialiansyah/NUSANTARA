"use client";

import { FormEvent, useState } from "react";
import { PillButton } from "./PillButton";
import { SectionEyebrow } from "./SectionEyebrow";

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !role) return;
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className="mx-auto w-full max-w-[1500px] px-6 py-20 sm:px-10 lg:px-[112px] lg:py-[130px]"
    >
      <div className="flex flex-col items-start gap-12 lg:flex-row lg:items-center lg:gap-[54px]">
        <div className="flex w-full shrink-0 flex-col items-start gap-8 lg:w-[390px]">
          <div className="flex flex-col gap-[6px]">
            <SectionEyebrow label="HUBUNGI KAMI" />
            <h2 className="font-mono text-[30px] font-medium leading-[1.1] tracking-[0.03em] text-black sm:text-[38px] lg:leading-none">
              Mulai ajukan
              <br />
              kemitraan
            </h2>
          </div>

          <p className="font-sans text-[18px] font-normal leading-[1.571] tracking-[0.04em] text-black sm:text-[20px] lg:text-[22px] lg:tracking-[0.07em]">
            Ceritakan kebutuhan panen, pasokan, atau rencana uji coba Anda. Tim
            kami akan membalas secepatnya di jam operasional.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-1 flex-col gap-10"
        >
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-x-[28px] sm:gap-y-[40px]">
            <div className="flex flex-col">
              <label htmlFor="contact-name" className="sr-only">
                Nama Lengkap
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSubmitted(false);
                }}
                placeholder="Nama Lengkap"
                className="w-full border-b-2 border-[#3a3a3a]/40 bg-transparent pb-4 font-sans text-[18px] text-black placeholder:text-[#3a3a3a] focus:border-[#203320] focus:outline-none sm:text-[20px]"
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="contact-email" className="sr-only">
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubmitted(false);
                }}
                placeholder="Email"
                className="w-full border-b-2 border-[#3a3a3a]/40 bg-transparent pb-4 font-sans text-[18px] text-black placeholder:text-[#3a3a3a] focus:border-[#203320] focus:outline-none sm:text-[20px]"
              />
            </div>

            <div className="relative flex flex-col sm:col-span-2">
              <label htmlFor="contact-role" className="sr-only">
                Peran/Kebutuhan
              </label>
              <select
                id="contact-role"
                required
                value={role}
                onChange={(e) => {
                  setRole(e.target.value);
                  setSubmitted(false);
                }}
                className={`w-full appearance-none border-b-2 border-[#3a3a3a]/40 bg-transparent pb-4 pr-10 font-sans text-[18px] focus:border-[#203320] focus:outline-none sm:text-[20px] ${
                  role ? "text-black" : "text-[#3a3a3a]"
                }`}
              >
                <option value="" disabled>
                  Peran/Kebutuhan
                </option>
                <option value="mitra-niaga">Mitra Niaga (Pengadaan &amp; Stok)</option>
                <option value="petani">Petani (Pasokan Panen)</option>
                <option value="pembeli">Pembeli / Buyer (Permintaan Komoditas)</option>
                <option value="demo">Uji Coba Demo NUSANTARA</option>
              </select>
              <img
                src="/images/icon-chevron-dark.svg"
                alt=""
                width={29}
                height={29}
                className="pointer-events-none absolute right-2 top-1 h-6 w-6 rotate-90"
              />
            </div>
          </div>

          <div className="flex flex-col items-start gap-3">
            <PillButton
              type="submit"
              label="Kirim Pengajuan"
              variant="lime"
            />
            {submitted ? (
              <p
                role="status"
                className="font-sans text-[14px] font-medium text-[#203320]"
              >
                Terima kasih, {name}! Pengajuan Anda (mode preview) telah
                dicatat untuk tim NUSANTARA.
              </p>
            ) : (
              <p className="font-sans text-[14px] leading-[1.571] tracking-[0.04em] text-[#3a3a3a]">
                Lebih cepat lewat tim kami? Hubungi kontak resmi NUSANTARA saat
                jam kerja
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
