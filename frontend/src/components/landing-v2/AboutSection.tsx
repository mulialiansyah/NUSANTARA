import Link from "next/link";
import { PillButton } from "./PillButton";
import { SectionEyebrow } from "./SectionEyebrow";

export function AboutSection() {
  return (
    <section
      id="tentang"
      className="mx-auto w-full max-w-[1500px] px-6 py-20 sm:px-10 lg:px-[78px] lg:py-[140px]"
    >
      <div className="flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:gap-[70px]">
        <div className="flex w-full shrink-0 flex-col gap-[17px] lg:w-[400px]">
          <SectionEyebrow label="TENTANG NUSANTARA" />
          <div className="relative aspect-[736/539] w-full overflow-hidden rounded-[32px] lg:rounded-[40px]">
            <img
              src="/images/about-farmer.png"
              alt="Kolaborasi petani dan mitra niaga di kebun"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-1 flex-col items-start justify-center gap-10 lg:gap-[70px]">
          <p className="max-w-[874px] font-sans text-[20px] font-medium leading-[1.571] tracking-[0.04em] text-black sm:text-[24px] lg:text-[26px] lg:tracking-[0.07em]">
            <strong className="font-bold">NUSANTARA</strong> adalah platform
            berbasis AI yang menghubungkan petani, mitra niaga, dan pembeli
            dalam satu ekosistem rantai pasok hortikultura untuk menyelaraskan
            stok panen dengan kebutuhan pasar secara transparan dan efisien.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <PillButton label="Coba Sekarang" href="/login" variant="lime" />
            <Link
              href="#contact"
              className="group inline-flex items-center gap-1 px-3.5 py-2 font-sans text-[16px] font-semibold text-black underline underline-offset-4 transition-opacity hover:opacity-75"
            >
              <span>Hubungi Kami</span>
              <span className="flex h-10 w-10 items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
                <img
                  src="/images/icon-arrow-next-black.svg"
                  alt=""
                  width={24}
                  height={24}
                  className="h-5 w-5"
                />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
