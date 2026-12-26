import { PillButton } from "./PillButton";
import { SectionEyebrow } from "./SectionEyebrow";

export function WhyNusantaraSection() {
  return (
    <section className="w-full bg-[#f6f6f6] py-16 lg:py-[72px]">
      <div className="mx-auto flex w-full max-w-[1500px] flex-col items-start gap-10 px-6 sm:px-10 lg:flex-row lg:items-center lg:gap-[70px] lg:px-[104px]">
        <div className="flex w-full shrink-0 flex-col gap-[17px] lg:w-[400px]">
          <SectionEyebrow label="KEUNTUNGAN" />
          <h2 className="font-mono text-[30px] font-medium leading-[1.1] tracking-[0.04em] text-black sm:text-[38px] lg:leading-none lg:tracking-[0.07em]">
            Kenapa Pilih
            <br />
            NUSANTARA?
          </h2>
          <div className="relative aspect-[736/539] w-full overflow-hidden rounded-[32px] lg:rounded-[40px]">
            <img
              src="/images/why-nusantara.png"
              alt="Mitra niaga memantau pasokan hortikultura"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-1 flex-col items-start gap-8 lg:gap-[40px]">
          <div className="max-w-[822px] space-y-6 font-sans text-[19px] font-medium leading-[1.571] tracking-[0.04em] text-black sm:text-[23px] lg:text-[26px] lg:tracking-[0.07em]">
            <p>
              Di <strong className="font-bold">NUSANTARA</strong>, alur
              hortikultura disusun biar petani, mitra niaga, dan pembeli
              sama-sama pegang kendali yang jelas. Dari jadwal panen, pencocokan
              stok, cek mutu berfoto, sampai konfirmasi barang datang—semuanya
              tercatat runtut di satu tempat.
            </p>
            <p>
              Asisten pintar kami bantu hitung peluang panen dan susun rencana
              pasokan, sementara keputusan akhir dan mutasi stok tetap terjaga
              rapi agar tidak ada selisih maupun salah kirim.
            </p>
          </div>
          <PillButton label="Coba Sekarang" href="/login" variant="lime" />
        </div>
      </div>
    </section>
  );
}
