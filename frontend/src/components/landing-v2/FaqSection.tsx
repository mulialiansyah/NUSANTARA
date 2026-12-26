"use client";

import { useState } from "react";
import { PillButton } from "./PillButton";
import { SectionEyebrow } from "./SectionEyebrow";

interface FaqItem {
  question: string;
  answer: string;
}

const faqItems: FaqItem[] = [
  {
    question: "Apakah AI langsung memproses transaksi sendiri?",
    answer:
      "Tidak. Agen AI membaca data faktual lewat tool backend, menghitung kekurangan pasokan, dan menyusun proposal pengadaan berstatus PENDING_APPROVAL. Semua eksekusi tetap menunggu persetujuan manusia dan validasi ulang stok.",
  },
  {
    question: "Komoditas apa saja yang sudah didukung?",
    answer:
      "Komoditas tidak dibatasi daftar tetap. Skenario utama MVP memakai tomat, tetapi Pembeli dan Petani dapat meminta atau mencatat komoditas baru (mis. kentang). Master komoditas bertambah otomatis, lalu agen Mitra Niaga mencocokkan pasokan petani dengan permintaan yang belum terpenuhi—tetap dengan persetujuan manusia.",
  },
  {
    question: "Apakah stok bisa terjual ganda ke pembeli lain?",
    answer:
      "Reservasi stok dilakukan secara atomik menggunakan penguncian baris di database serta dicatat dalam ledger append-only, sehingga stok yang sudah tereservasi tidak bisa dijual ganda.",
  },
  {
    question: "Bagaimana cara memastikan barang sudah sampai?",
    answer:
      "Status pengiriman dipantau bertahap dari PROCESSING hingga DELIVERED, lalu pembeli melakukan verifikasi penerimaan disertai foto bukti sebelum transaksi ditutup.",
  },
  {
    question: "Bagaimana jika layanan AI mengalami gangguan?",
    answer:
      "Sistem dilengkapi mekanisme graceful fallback. Apabila LLM lambat atau kuota habis, Mitra Niaga tetap dapat menjalankan analisis deterministik dan alur pengadaan manual tanpa hambatan.",
  },
  {
    question: "Apakah data harga beli petani bisa dilihat pembeli?",
    answer:
      "Tidak. Sistem menerapkan isolasi data per role (RBAC) dan DTO terpisah sehingga harga beli petani, identitas petani pemasok, dan margin Mitra Niaga tetap terlindungi dari pembeli.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="mx-auto flex w-full max-w-[1500px] flex-col gap-16 px-6 py-20 sm:px-10 lg:gap-[100px] lg:px-[112px] lg:py-[130px]"
    >
      <div className="flex w-full flex-col items-start justify-between gap-6 lg:flex-row lg:items-start">
        <div className="flex shrink-0 flex-col gap-[6px]">
          <SectionEyebrow label="TANYA JAWAB" />
          <h2 className="font-mono text-[30px] font-medium leading-[1.1] tracking-[0.04em] text-black sm:text-[38px] lg:leading-none lg:tracking-[0.07em]">
            Pertanyaan yang
            <br />
            sering diajukan
          </h2>
        </div>

        <p className="max-w-[758px] font-sans text-[18px] font-normal leading-[1.571] tracking-[0.04em] text-black sm:text-[20px] lg:text-right lg:text-[22px] lg:tracking-[0.07em]">
          Jawaban singkat seputar cara kerja panen, stok, dan transaksi di
          NUSANTARA
        </p>
      </div>

      <div className="flex w-full flex-col items-start justify-between gap-12 lg:flex-row lg:items-center lg:gap-[41px]">
        <div className="flex w-full shrink-0 flex-col items-start gap-6 lg:w-[415px]">
          <div className="flex h-[88px] w-[88px] items-center justify-center rounded-full bg-white p-[8px] shadow-[0_0_3px_rgba(0,0,0,0.15)] lg:h-[100px] lg:w-[100px]">
            <img
              src="/images/landing-v2/design/d34fc19e8dc1642d.png"
              alt=""
              width={85}
              height={82}
              className="h-full w-full object-cover"
            />
          </div>
          <h3 className="font-mono text-[26px] font-semibold leading-[1.1] tracking-[0.04em] text-black sm:text-[30px] lg:leading-none lg:tracking-[0.07em]">
            Alur jelas.
            <br />
            Hitungan transparan.
          </h3>
          <p className="font-sans text-[18px] font-normal leading-[1.571] tracking-[0.04em] text-black sm:text-[20px] lg:text-[22px] lg:tracking-[0.07em]">
            Semua rincian panen, kualitas barang, dan jadwal kirim tercatat di
            satu tempat sebelum transaksi jalan.
          </p>
          <PillButton label="Coba Sekarang" href="/login" variant="lime" />
        </div>

        <div className="flex w-full flex-1 flex-col gap-3">
          {faqItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="overflow-hidden rounded-[20px] bg-white shadow-[0_0_5px_rgba(0,0,0,0.1)]"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-[#fafafa]"
                >
                  <span className="font-sans text-[17px] font-semibold leading-[1.45] tracking-[0.02em] text-black sm:text-[20px] lg:text-[22px] lg:tracking-[0.04em]">
                    {item.question}
                  </span>
                  <span
                    className={`flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full border border-[#203320] transition-transform duration-200 ${isOpen ? "rotate-180 bg-[#d0ee7c]" : "bg-transparent"
                      }`}
                  >
                    <img
                      src="/images/icon-next-dark.svg"
                      alt=""
                      width={29}
                      height={31}
                      className="h-[26px] w-[24px] rotate-90"
                    />
                  </span>
                </button>
                {isOpen && (
                  <div className="border-t border-[#efefef] px-5 pb-5 pt-3 font-sans text-[16px] leading-[1.6] text-[#3a3a3a]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
