"use client";

import { useState } from "react";
import Link from "next/link";
import { PillButton } from "./PillButton";
import { NusantaraLogo } from "@/components/brand/NusantaraLogo";

const navItems = [
  { label: "Beranda", href: "#home" },
  { label: "Tentang", href: "#tentang" },
  { label: "Ekosistem", href: "#ekosistem" },
  { label: "Cara kerja", href: "#cara-kerja" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const [activeHref, setActiveHref] = useState("#home");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="absolute left-0 right-0 top-[30px] z-30 flex justify-center px-4 sm:top-[46px] sm:px-6">
      <nav
        aria-label="Navigasi utama"
        className="flex w-full max-w-[1256px] items-center justify-between gap-4 rounded-full bg-white px-5 py-2 shadow-sm lg:h-20 lg:gap-0 lg:px-[45px] lg:py-0"
      >
        <div className="flex items-center lg:hidden">
          <Link
            href="#home"
            aria-label="NUSANTARA - Beranda"
            className="flex items-center"
          >
            <NusantaraLogo compact />
          </Link>
        </div>

        <div className="hidden shrink-0 items-center lg:flex">
          <NusantaraLogo />
        </div>

        <ul className="hidden items-center gap-[8px] lg:flex">
          {navItems.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setActiveHref(item.href)}
                  className={`inline-flex items-center justify-center rounded-full px-4 py-[6px] font-sans text-[16px] leading-[19px] font-semibold transition-colors whitespace-nowrap ${isActive
                    ? "bg-[#d0ee7c] text-black"
                    : "text-[#696969] hover:text-black"
                    }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden lg:block">
          <PillButton
            label="Masuk/Daftar"
            href="/login"
            variant="dark"
          />
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e5e5] text-[#203320] lg:hidden"
        >
          <span className="flex flex-col gap-1.5">
            <span
              className={`block h-0.5 w-5 bg-current transition-transform ${mobileOpen ? "translate-y-2 rotate-45" : ""
                }`}
            />
            <span
              className={`block h-0.5 w-5 bg-current transition-opacity ${mobileOpen ? "opacity-0" : ""
                }`}
            />
            <span
              className={`block h-0.5 w-5 bg-current transition-transform ${mobileOpen ? "-translate-y-2 -rotate-45" : ""
                }`}
            />
          </span>
        </button>
      </nav>

      {mobileOpen && (
        <div className="absolute left-4 right-4 top-16 rounded-3xl bg-white p-5 shadow-xl lg:hidden">
          <ul className="flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => {
                      setActiveHref(item.href);
                      setMobileOpen(false);
                    }}
                    className={`block rounded-full px-4 py-2.5 font-sans text-[15px] font-semibold ${isActive
                      ? "bg-[#d0ee7c] text-black"
                      : "text-[#696969] hover:bg-[#f6f6f6] hover:text-black"
                      }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 pt-4 border-t border-[#ececec]">
            <PillButton
              label="Masuk/Daftar"
              href="/login"
              variant="dark"
              className="w-full justify-between"
            />
          </div>
        </div>
      )}
    </header>
  );
}
