export function SectionEyebrow({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-[11px]">
      <img
        src="/images/dot-accent.svg"
        alt=""
        width={12}
        height={12}
        className="h-[12px] w-[12px] shrink-0"
      />
      <span className="font-sans text-[16px] font-bold uppercase leading-[1.571] tracking-[0.07em] text-black sm:text-[18px]">
        {label}
      </span>
    </div>
  );
}
