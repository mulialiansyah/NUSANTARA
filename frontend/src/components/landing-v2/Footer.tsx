import Link from "next/link";

const footerLinks = [
  { label: "Tentang", href: "#tentang" },
  { label: "Ekosistem", href: "#ekosistem" },
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "FAQ", href: "#faq" },
  { label: "Kontak", href: "#contact" },
];

const topicRows = [
  ["Petani", "Mitra Niaga", "Pembeli"],
  ["Prediksi Panen", "Harga Pasar"],
  ["Konsolidasi Stok", "QC Berfoto"],
  ["Pasokan", "Pengiriman"],
  ["Verifikasi Terima"],
];

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-[1500px] px-[14px] pb-[14px]">
      <div className="relative flex min-h-[600px] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-[#203320] px-7 pb-8 pt-12 sm:px-12 lg:h-[650px] lg:px-[62px] lg:pb-[38px] lg:pt-[62px]">
        <img
          src="/images/footer-bg.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(23,41,27,0.22) 0%, rgba(23,41,27,0) 46%, rgba(20,37,24,0.39) 100%), linear-gradient(90deg, rgba(23,43,26,0.98) 0%, rgba(25,46,27,0.92) 29%, rgba(22,41,26,0.81) 67%, rgba(29,50,29,0.73) 100%)",
          }}
        />

        <div className="relative z-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:flex lg:items-start lg:justify-between">
          {/* Brand intro */}
          <div className="flex max-w-[242px] flex-col gap-[30px]">
            <div className="flex flex-col gap-[3px]">
              <span className="font-sans text-[23px] font-bold leading-[25px] text-[#d0ee7c]">
                NUSANTARA
              </span>
              <span className="font-mono text-[10px] font-medium leading-[13px] tracking-[1.7px] text-white">
                HORTIKULTURA
              </span>
            </div>
            <p className="font-sans text-[15px] font-medium leading-[21px] text-white">
              Platform berbasis AI yang menghubungkan petani, mitra niaga, dan
              pembeli dalam satu ekosistem rantai pasok hortikultura.
            </p>
          </div>

          {/* Navigation */}
          <div className="flex flex-col gap-[15px]">
            <h3 className="font-mono text-[21px] font-medium leading-[25px] text-white">
              Beranda
            </h3>
            <ul className="flex flex-col gap-[11px] font-sans text-[13px] text-[#e5edd9]">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-[#d0ee7c]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="flex flex-col gap-[15px]">
            <h3 className="font-mono text-[21px] font-medium leading-[23px] text-white">
              Hubungi
              <br />
              NUSANTARA
            </h3>
            <div className="flex flex-col gap-[10px] font-sans text-[12px] text-[#e5edd9]">
              <div className="flex items-center gap-2">
                <img
                  src="/images/icon-email.svg"
                  alt=""
                  width={12}
                  height={12}
                  className="h-3 w-3 shrink-0"
                />
                <span>nusantaraholtikultura@gmail.com</span>
              </div>
              <div className="flex items-center gap-2">
                <img
                  src="/images/icon-clock.png"
                  alt=""
                  width={12}
                  height={12}
                  className="h-3 w-3 shrink-0 object-cover"
                />
                <span>Jam operasional 08:00-17:00</span>
              </div>
              <div className="flex items-center gap-2">
                <img
                  src="/images/icon-instagram.svg"
                  alt=""
                  width={12}
                  height={12}
                  className="h-3 w-3 shrink-0"
                />
                <span>@Nusantaraholtikultura</span>
              </div>
            </div>

            <div className="mt-1 flex items-center gap-[13px]">
              <img
                src="/images/icon-role-petani.svg"
                alt="Petani"
                width={17}
                height={17}
                className="h-[17px] w-[17px]"
              />
              <img
                src="/images/icon-role-mitra.svg"
                alt="Mitra Niaga"
                width={17}
                height={17}
                className="h-[17px] w-[17px]"
              />
              <img
                src="/images/icon-role-pembeli.svg"
                alt="Pembeli"
                width={17}
                height={17}
                className="h-[17px] w-[17px]"
              />
            </div>
          </div>

          {/* Cakupan platform */}
          <div className="flex w-full max-w-[242px] flex-col gap-[14px]">
            <h3 className="font-mono text-[21px] font-medium leading-[25px] text-white">
              Cakupan platform
            </h3>
            <div className="flex flex-col gap-[6px]">
              {topicRows.map((row, rowIdx) => (
                <div key={rowIdx} className="flex flex-wrap gap-[6px]">
                  {row.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#d0ee7c]/20 bg-[#d0ee7c]/15 px-[10px] py-[4px] font-sans text-[11px] font-medium leading-[16px] text-white"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ))}
            </div>

            <Link
              href="#ekosistem"
              className="group mt-1 block rounded-[14px] border border-[#dcebcb]/24 bg-white/8 p-[7px] transition-colors hover:bg-white/14"
            >
              <div className="relative flex h-[83px] w-full items-start overflow-hidden rounded-[9px] p-[7px]">
                <img
                  src="/images/footer-preview.png"
                  alt="Pratinjau ekosistem NUSANTARA"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#203320]/20"
                />
                <span className="relative z-10 inline-flex items-center gap-[5px] rounded-[5px] bg-white px-[7px] py-[4px] font-sans text-[10px] font-semibold leading-[13px] text-[#203320]">
                  <span>Lihat ekosistem</span>
                  <img
                    src="/images/icon-arrow-next-footer.svg"
                    alt=""
                    width={13}
                    height={13}
                    className="h-[13px] w-[13px] transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </div>
            </Link>
          </div>
        </div>

        {/* Display wordmark */}
        <div className="relative z-10 mt-10 flex w-full items-center justify-center overflow-hidden lg:mt-0 lg:h-[180px]">
          <p
            className="select-none bg-clip-text font-sans text-[clamp(3.2rem,14.2vw,13.4rem)] font-black leading-none tracking-[-0.026em] text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgb(255,255,255) 0%, rgb(255,255,255) 16%, rgba(240,250,229,0.4) 57%, rgba(222,237,207,0) 91%)",
            }}
          >
            NUSANTARA
          </p>
        </div>

        {/* Bottom legal bar */}
        <div className="relative z-10 mt-4 flex flex-col items-start justify-between gap-2 font-sans text-[13px] text-white sm:flex-row sm:items-center sm:text-[14px] lg:mt-0">
          <p>© NUSANTARA 2026. Hak cipta dilindungi. | Kebijakan Privasi</p>
          <p className="whitespace-nowrap">
            made By <span className="text-[#d0ee7c]">•</span> Aldo, Andro,
            Akhtar, Aliansyah
          </p>
        </div>
      </div>
    </footer>
  );
}
