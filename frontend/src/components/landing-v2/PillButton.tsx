import Link from "next/link";

type PillButtonVariant = "lime" | "dark" | "white";

interface PillButtonProps {
  label: string;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: PillButtonVariant;
  className?: string;
}

const containerStyles: Record<PillButtonVariant, string> = {
  lime: "bg-[#d0ee7c] text-black hover:bg-[#c5e56a]",
  dark: "bg-[#203320] text-white hover:bg-[#2a432a]",
  white: "bg-white text-black hover:bg-[#f4f7ec]",
};

const iconBgStyles: Record<PillButtonVariant, string> = {
  lime: "bg-[#203320]",
  dark: "bg-[#d0ee7c]",
  white: "bg-[#203320]",
};

const iconSrcMap: Record<PillButtonVariant, string> = {
  lime: "/images/icon-arrow-next-light.svg",
  dark: "/images/icon-arrow-next-dark.svg",
  white: "/images/icon-arrow-next-light.svg",
};

export function PillButton({
  label,
  href,
  onClick,
  type = "button",
  variant = "lime",
  className = "",
}: PillButtonProps) {
  const classes = `group inline-flex h-16 items-center justify-center gap-3 rounded-full py-2 pl-4 pr-4 font-sans text-[16px] leading-[19px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${containerStyles[variant]} ${className}`;

  const content = (
    <>
      <span>{label}</span>
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:translate-x-0.5 ${iconBgStyles[variant]}`}
      >
        <img
          src={iconSrcMap[variant]}
          alt=""
          width={24}
          height={24}
          className="h-6 w-6"
        />
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes}>
      {content}
    </button>
  );
}
