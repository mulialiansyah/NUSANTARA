interface AuthBrandPanelProps {
  imageSrc?: string;
  headline?: string;
  description?: string;
}

export function AuthBrandPanel({
  imageSrc = "/images/auth-v2/design/069d4933e432e8ce.png",
  headline = "Satu alur untuk pasokan hortikultura.",
  description = "Asisten cerdas membantu menghitung kekurangan pasokan dan menyusun proposal pengadaan—Anda tetap memegang persetujuan akhir.",
}: AuthBrandPanelProps) {
  return (
    <aside className="relative h-[240px] w-full shrink-0 overflow-hidden rounded-[24px] bg-[#203320] lg:h-auto lg:min-h-0 lg:w-[540px]">
      <img
        src={imageSrc}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(23, 41, 27, 0.22) 0%, rgba(23, 41, 27, 0) 46%, rgba(20, 37, 24, 0.39) 100%), linear-gradient(90deg, rgba(23, 43, 26, 0.98) 0%, rgba(25, 46, 27, 0.92) 29%, rgba(22, 41, 26, 0.81) 67%, rgba(29, 50, 29, 0.73) 100%)",
        }}
      />
      <div className="absolute left-6 top-6 flex flex-col gap-[2px] lg:left-[37px] lg:top-[44px]">
        <span className="font-sans text-[20px] font-bold leading-none tracking-[0.4px] text-[#d0ee7c] lg:text-[24px]">
          NUSANTARA
        </span>
        <span className="font-mono text-[9px] font-medium tracking-[1.8px] text-white lg:text-[10px]">
          HORTIKULTURA
        </span>
      </div>
      <div className="absolute inset-x-6 bottom-6 flex flex-col gap-4 lg:inset-x-auto lg:bottom-[45px] lg:left-[37px] lg:w-[452px]">
        <h2 className="font-sans text-[24px] font-semibold leading-[1.2] text-white lg:text-[36px] lg:leading-[43px]">
          {headline}
        </h2>
        <p className="hidden w-[440px] font-sans text-[15px] font-normal leading-[24px] text-white/85 sm:block">
          {description}
        </p>
      </div>
    </aside>
  );
}
