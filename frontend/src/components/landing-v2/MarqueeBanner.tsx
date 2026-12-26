const marqueeItems = [
  "Prediksi panen berbasis cuaca",
  "Harga transparan sesuai kualitas",
  "Stok langsung dipesan",
  "Setiap kiriman di cek dan dicatat",
];

function MarqueeTrack({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <div
      aria-hidden={ariaHidden}
      className="flex shrink-0 items-center gap-6 pr-6"
    >
      {marqueeItems.map((item) => (
        <div
          key={item}
          className="flex shrink-0 items-center justify-center gap-3"
        >
          <img
            src="/images/icon-check.svg"
            alt=""
            width={24}
            height={24}
            className="h-6 w-6 shrink-0"
          />
          <span className="whitespace-nowrap font-sans text-[16px] font-medium leading-[1.571] tracking-[0.07em] text-black sm:text-[18px]">
            {item}
          </span>
        </div>
      ))}
    </div>
  );
}

export function MarqueeBanner() {
  return (
    <div
      aria-label="Keunggulan utama NUSANTARA"
      className="w-full overflow-hidden py-5 sm:py-6"
    >
      <div className="animate-marquee items-center">
        <MarqueeTrack />
        <MarqueeTrack ariaHidden />
        <MarqueeTrack ariaHidden />
        <MarqueeTrack ariaHidden />
      </div>
    </div>
  );
}
