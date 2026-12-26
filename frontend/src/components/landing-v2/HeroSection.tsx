import Link from "next/link";
import { Navbar } from "./Navbar";
import { PillButton } from "./PillButton";

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative mx-auto w-full max-w-[1500px] px-[14px] pt-[17px]"
    >
      <div className="relative min-h-[680px] w-full overflow-hidden rounded-[36px] sm:min-h-[760px] lg:h-[826px] lg:rounded-[50px]">
        <img
          src="/images/hero-bg.png"
          alt="Petani dan mitra niaga berdiskusi di lahan pertanian"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#000000]/30 backdrop-blur-[2px]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/25 to-transparent"
        />

        <Navbar />

        <div className="relative z-10 flex h-full min-h-[680px] flex-col justify-center px-6 pb-16 pt-32 sm:min-h-[760px] sm:px-14 lg:min-h-[826px] lg:px-[108px] lg:pt-28">
          <div className="max-w-[863px] text-white">
            <h1 className="font-sans text-[36px] font-semibold leading-[1.12] tracking-[-0.01em] sm:text-[52px] lg:text-[70px] lg:leading-[1.12]">
              Hubungkan Petani, Mitra Niaga, dan Pembeli dalam satu alur.
            </h1>
            <p className="mt-4 max-w-[660px] font-sans text-[17px] font-light leading-[1.5] text-white/95 sm:text-[20px] lg:text-[22px]">
              Pantau jadwal panen, cuaca, hingga pengiriman tanpa catatan
              berantakan. Asisten pintar kami membantu menghitung pasokan, Anda
              yang menentukan langkahnya.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3 lg:mt-14">
            <PillButton
              label="Coba Sekarang"
              href="/login"
              variant="lime" />
            <Link
              href="#contact"
              className="group inline-flex items-center gap-2 rounded-full px-4 py-2 font-sans text-[16px] font-semibold text-white transition-opacity hover:opacity-85"
            >
              <span>Hubungi Kami</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-200 group-hover:translate-x-0.5">
                <img
                  src="/images/icon-arrow-next-light.svg"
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
