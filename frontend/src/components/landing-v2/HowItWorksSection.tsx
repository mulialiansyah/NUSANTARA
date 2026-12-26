import { SectionEyebrow } from "./SectionEyebrow";

export function HowItWorksSection() {
  return (
    <section
      id="cara-kerja"
      className="w-full bg-[#f6f6f6] py-16 lg:py-[91px]"
    >
      <div className="mx-auto flex w-full max-w-[1500px] flex-col items-center gap-[31px] px-6 sm:px-10 lg:px-[112px]">
        <div className="flex w-full flex-col items-start justify-between gap-6 lg:flex-row lg:items-start">
          <div className="flex shrink-0 flex-col gap-[6px]">
            <SectionEyebrow label="CARA KERJA" />
            <h2 className="font-mono text-[30px] font-medium leading-[1.1] tracking-[0.04em] text-black sm:text-[38px] lg:leading-none lg:tracking-[0.07em]">
              Alur jelas, dari
              <br />
              panen sampai
              <br />
              terima
            </h2>
          </div>

          <div className="flex w-full max-w-[823px] flex-col items-start gap-6 lg:items-end">
            <p className="max-w-[758px] font-sans text-[18px] font-normal leading-[1.571] tracking-[0.04em] text-black sm:text-[20px] lg:text-right lg:text-[22px] lg:tracking-[0.07em]">
              Setiap langkah tercatat rapi agar tidak ada selisih stok maupun
              salah kirim
            </p>
            <a
              href="#alur-steps"
              aria-label="Lihat langkah-langkah"
              className="flex h-[62px] w-[50px] items-center justify-center rounded-full border border-[#203320] bg-[#203320] transition-transform hover:translate-y-0.5"
            >
              <img
                src="/images/icon-arrow-down-light.svg"
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 rotate-90"
              />
            </a>
          </div>
        </div>

        <div
          id="alur-steps"
          className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:h-[878px] lg:grid-cols-3 lg:grid-rows-2 lg:gap-[40px]"
        >
          {/* Step 01 - Tall card spanning 2 rows on desktop */}
          <article className="relative flex min-h-[500px] flex-col overflow-hidden rounded-[40px] bg-white px-[38px] py-[40px] shadow-[0_0_12.5px_rgba(0,0,0,0.1)] lg:col-span-1 lg:row-span-2 lg:rounded-[50px]">
            <img
              src="/images/step-01-panen.png"
              alt="Petani sedang memanen padi dan hasil pertanian"
              className="absolute bottom-0 left-0 h-[87%] w-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[43%] bg-gradient-to-b from-white from-50% to-transparent"
            />
            <div className="relative z-10 flex max-w-[322px] flex-col gap-[13px]">
              <span className="font-sans text-[18px] font-bold leading-[1.571] text-[#3a3a3a]">
                Step 01
              </span>
              <h3 className="font-sans text-[26px] font-bold leading-[1.2] text-black sm:text-[28px]">
                Panen &amp; Kebutuhan
              </h3>
              <p className="font-sans text-[16px] font-normal leading-[1.571] text-[#3a3a3a]">
                Petani memasukkan stok panen dan jadwal siap kirim, sementara
                pembeli mengajukan kebutuhan komoditas.
              </p>
            </div>
          </article>

          {/* Step 02 */}
          <article className="relative flex min-h-[280px] flex-col rounded-[40px] bg-white px-[38px] py-[40px] shadow-[0_0_12.5px_rgba(0,0,0,0.1)] lg:col-start-2 lg:row-start-1 lg:rounded-[50px]">
            <div className="flex max-w-[322px] flex-col gap-[13px]">
              <span className="font-sans text-[18px] font-bold leading-[1.571] text-[#3a3a3a]">
                Step 02
              </span>
              <h3 className="font-sans text-[26px] font-bold leading-[1.2] text-black sm:text-[28px]">
                Atur Pasokan
              </h3>
              <p className="font-sans text-[16px] font-normal leading-[1.571] text-[#3a3a3a]">
                Asisten cerdas membantu mencocokkan stok dan menyusun rencana
                pengadaan dari beberapa petani sesuai kebutuhan.
              </p>
            </div>
          </article>

          {/* Step 03 */}
          <article className="relative flex min-h-[380px] flex-col overflow-hidden rounded-[40px] bg-white px-[38px] py-[40px] shadow-[0_0_12.5px_rgba(0,0,0,0.1)] lg:col-start-3 lg:row-start-1 lg:rounded-[50px]">
            <img
              src="/images/step-03-qc.png"
              alt="Pemeriksaan mutu dan penyortiran hasil panen"
              className="absolute bottom-0 left-0 h-[48%] w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[72%] bg-gradient-to-b from-white from-50% to-transparent"
            />
            <div className="relative z-10 flex max-w-[322px] flex-col gap-[13px]">
              <span className="font-sans text-[18px] font-bold leading-[1.571] text-[#3a3a3a]">
                Step 03
              </span>
              <h3 className="font-sans text-[26px] font-bold leading-[1.2] text-black sm:text-[28px]">
                QC &amp; Catat Stok
              </h3>
              <p className="font-sans text-[16px] font-normal leading-[1.571] text-[#3a3a3a]">
                Barang masuk diperiksa mutunya dengan foto lalu dicatat ke buku
                stok agar jumlahnya tetap aman dan tidak ganda.
              </p>
            </div>
          </article>

          {/* Step 04 - Wide card spanning 2 cols on desktop */}
          <article className="relative flex min-h-[340px] flex-col justify-center overflow-hidden rounded-[40px] px-[38px] py-[48px] md:col-span-2 lg:col-span-2 lg:col-start-2 lg:row-start-2 lg:rounded-[50px]">
            <img
              src="/images/step-04-kirim.png"
              alt="Proses pengiriman dan penerimaan komoditas"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(ellipse at 73% 89%, rgba(202,227,140,0.45) 0%, rgba(102,102,102,0.4) 100%), linear-gradient(90deg, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0.22) 100%)",
              }}
            />
            <div className="relative z-10 flex max-w-[360px] flex-col gap-[13px] text-white">
              <span className="font-sans text-[18px] font-bold leading-[1.571]">
                Step 04
              </span>
              <h3 className="font-sans text-[26px] font-bold leading-[1.2] sm:text-[28px]">
                Kirim &amp; Terima
              </h3>
              <p className="font-sans text-[16px] font-normal leading-[1.571] text-white/95">
                Pengiriman dipantau hingga barang sampai dan pembeli
                mengonfirmasi penerimaan disertai foto bukti.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
