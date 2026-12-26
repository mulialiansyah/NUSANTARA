"use client";

import { useRef } from "react";
import { PillButton } from "./PillButton";
import { SectionEyebrow } from "./SectionEyebrow";

interface EcosystemCard {
  title: string;
  description: string;
  image: string;
  alt: string;
  overlayClass: string;
  imageClass?: string;
}

const ecosystemCards: EcosystemCard[] = [
  {
    title: "Prediksi Panen & Harga",
    description:
      "Atur jadwal panen dengan bantuan AI Agent, prakiraan cuaca 7 hari, dan acuan harga pasar agregat.",
    image: "/images/eco-prediksi.png",
    alt: "Petani memanen hasil hortikultura",
    overlayClass:
      "bg-gradient-to-b from-black/5 via-black/15 to-[#0e6727]/55",
  },
  {
    title: "Konsolidasi & QC Stok",
    description:
      "Cocokkan pasokan multi-petani otomatis, catat hasil QC berfoto, dan pantau mutasi stok secara real-time.",
    image: "/images/eco-konsolidasi.png",
    alt: "Pengecekan kualitas dan panen di lahan",
    overlayClass:
      "bg-gradient-to-t from-black/65 via-black/20 to-transparent",
  },
  {
    title: "Pasokan Terukur",
    description:
      "Ajukan kebutuhan komoditas, bandingkan penawaran, dan verifikasi penerimaan dengan bukti foto.",
    image: "/images/eco-pasokan.png",
    alt: "Sortir sayuran segar hasil panen",
    overlayClass:
      "bg-gradient-to-t from-black/65 via-black/15 to-transparent",
  },
  {
    title: "Rekomendasi AI",
    description:
      "Menghitung peluang panen dan kecukupan stok dari sinyal data serta cuaca.",
    image: "/images/eco-rekomendasi.png",
    alt: "Mitra niaga memantau data stok di greenhouse",
    overlayClass:
      "bg-gradient-to-t from-black/65 via-black/15 to-transparent",
  },
];

export function EcosystemSection() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (direction: "prev" | "next") => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = 437; // card width (398) + gap (39)
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="ekosistem"
      className="w-full overflow-hidden py-14 lg:py-[80px]"
    >
      <div className="mx-auto flex w-full max-w-[1500px] flex-col items-start justify-between gap-8 px-6 sm:px-10 lg:flex-row lg:items-start lg:gap-[115px] lg:px-[112px]">
        <div className="flex shrink-0 flex-col gap-[6px]">
          <SectionEyebrow label="EKOSISTEM" />
          <h2 className="font-mono text-[30px] font-medium leading-[1.1] tracking-[0.04em] text-black sm:text-[38px] lg:leading-none lg:tracking-[0.07em]">
            Satu alur untuk
            <br />
            seluruh rantai
            <br />
            pasok
          </h2>
        </div>

        <div className="flex w-full max-w-[823px] flex-col items-start gap-6 lg:items-end">
          <p className="max-w-[758px] font-sans text-[18px] font-normal leading-[1.571] tracking-[0.04em] text-black sm:text-[20px] lg:text-right lg:text-[22px] lg:tracking-[0.07em]">
            Dari perencanaan panen hingga verifikasi terima barang—tanpa
            pencatatan manual yang rawan selisih
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollByCard("prev")}
              aria-label="Geser ekosistem ke kiri"
              className="flex h-[51px] w-[51px] cursor-pointer items-center justify-center rounded-full border border-[#203320] bg-transparent transition-colors hover:bg-[#203320]/10"
            >
              <img
                src="/images/icon-next-dark.svg"
                alt=""
                width={29}
                height={31}
                className="h-[31px] w-[29px] rotate-180"
              />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("next")}
              aria-label="Geser ekosistem ke kanan"
              className="flex h-[51px] w-[51px] cursor-pointer items-center justify-center rounded-full border border-[#203320] bg-[#203320] transition-colors hover:bg-[#2c462c]"
            >
              <img
                src="/images/icon-next-light.svg"
                alt=""
                width={29}
                height={31}
                className="h-[31px] w-[29px]"
              />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="no-scrollbar mx-auto mt-12 flex w-full max-w-[1500px] snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 sm:px-10 lg:mt-[64px] lg:gap-[39px] lg:px-[112px]"
      >
        {ecosystemCards.map((card) => (
          <article
            key={card.title}
            className="group relative flex h-[480px] w-[320px] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[40px] px-[26px] py-[33px] sm:h-[509px] sm:w-[398px] lg:rounded-[50px]"
          >
            <img
              src={card.image}
              alt={card.alt}
              className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                card.imageClass ?? ""
              }`}
            />
            <div
              aria-hidden="true"
              className={`absolute inset-0 backdrop-blur-[0.5px] ${card.overlayClass}`}
            />
            <div className="relative z-10 flex flex-col items-start gap-3">
              <div className="flex flex-col gap-[13px] text-white">
                <h3 className="font-sans text-[24px] font-bold leading-[1.2] sm:text-[28px]">
                  {card.title}
                </h3>
                <p className="font-sans text-[15px] font-normal leading-[1.571] text-white/95 sm:text-[16px]">
                  {card.description}
                </p>
              </div>
              <PillButton
                label="Lihat Selengkapnya"
                href="#cara-kerja"
                variant="white"
                className="mt-1"
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
