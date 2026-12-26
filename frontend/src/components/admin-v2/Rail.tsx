"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  HelpCircle,
  LayoutGrid,
  LogOut,
  RotateCcw,
  ScrollText,
  Settings,
  Sprout,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { NusantaraMark } from "@/components/brand/NusantaraLogo";
import { INISIAL_AKUN } from "@/lib/akun";
import { useAdminStore } from "@/lib/admin-store";

interface RailItem {
  label: string;
  href: string;
  icon: LucideIcon;
  matches: string[];
}

const railItems: RailItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutGrid, matches: ["/admin"] },
  { label: "Pengguna", href: "/admin/pengguna", icon: Users, matches: ["/admin/pengguna"] },
  { label: "Transaksi", href: "/admin/transaksi", icon: Wallet, matches: ["/admin/transaksi"] },
  { label: "Komoditas", href: "/admin/komoditas", icon: Sprout, matches: ["/admin/komoditas"] },
  { label: "Monitoring AI", href: "/admin/monitoring-ai", icon: Bot, matches: ["/admin/monitoring-ai"] },
  { label: "Audit Log", href: "/admin/audit-log", icon: ScrollText, matches: ["/admin/audit-log"] },
  { label: "Reset Demo", href: "/admin/reset-demo", icon: RotateCcw, matches: ["/admin/reset-demo"] },
];

export function Rail() {
  const pathname = usePathname() ?? "/admin";
  const router = useRouter();
  const { akun } = useAdminStore();
  const pending = akun.filter((a) => a.status === "PENDING_VERIFICATION").length;
  const isActive = (item: RailItem) =>
    item.matches.some(
      (m) => pathname === m || (m !== "/admin" && pathname.startsWith(`${m}/`)),
    );
  const isAkun = pathname === "/admin/akun";
  const bottomItems = [
    { label: "Pengaturan", href: "/admin/akun/pengaturan", icon: Settings },
    { label: "Bantuan", href: "/admin/akun/bantuan", icon: HelpCircle },
  ];

  return (
    <aside className="sticky top-4 flex h-[calc(100dvh-32px)] w-14 shrink-0 flex-col items-center self-start overflow-hidden sm:top-6 sm:h-[calc(100dvh-48px)] sm:w-[72px]">
      <Link href="/admin" aria-label="NUSANTARA Admin">
        <NusantaraMark className="h-[44px] w-[48px] sm:h-[52px] sm:w-[56px]" />
      </Link>

      <nav
        aria-label="Navigasi"
        className="mt-5 flex min-h-0 flex-1 flex-col items-center gap-1.5 overflow-hidden rounded-full bg-white px-1 py-2 shadow-[0_6px_18px_rgba(32,51,32,0.08)] sm:mt-7"
      >
        {railItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          const badge = item.label === "Pengguna" && pending > 0 ? String(pending) : undefined;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              title={item.label}
              className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                active
                  ? "bg-[#203320] text-[#D0EE7C] shadow-[0_6px_14px_rgba(32,51,32,0.25)]"
                  : "text-[#5A6B5A] hover:bg-[#F1F1EF]"
              }`}
            >
              <Icon aria-hidden="true" className="h-5 w-5" />
              {badge && (
                <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#E2A33D] px-1 font-sans text-[10px] font-bold text-white">
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
        <div className="mt-auto flex flex-col items-center gap-1.5">
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                title={item.label}
                className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                  active
                    ? "bg-[#203320] text-[#D0EE7C] shadow-[0_6px_14px_rgba(32,51,32,0.25)]"
                    : "text-[#5A6B5A] hover:bg-[#F1F1EF]"
                }`}
              >
                <Icon aria-hidden="true" className="h-5 w-5" />
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mt-2.5 flex flex-col items-center gap-2.5">
        <button
          type="button"
          aria-label="Keluar"
          onClick={() => router.push("/login")}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[#5A6B5A] transition-colors hover:bg-white"
        >
          <LogOut aria-hidden="true" className="h-5 w-5" />
        </button>
        <Link
          href="/admin/akun"
          aria-label="Akun: profil dan pengaturan"
          aria-current={isAkun ? "page" : undefined}
          title="Akun — profil, pengaturan, bantuan"
          className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#D0EE7C] font-sans text-[12px] font-extrabold text-[#203320] shadow-[0_6px_14px_rgba(32,51,32,0.12)] transition-shadow hover:shadow-[0_0_0_3px_rgba(208,238,124,0.5)] ${
            isAkun ? "ring-2 ring-[#203320] ring-offset-2 ring-offset-[#F1F1EF]" : ""
          }`}
        >
          {INISIAL_AKUN.admin}
        </Link>
      </div>
    </aside>
  );
}
