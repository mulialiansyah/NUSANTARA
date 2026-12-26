"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type Role = "admin" | "petani" | "mitra" | "buyer";

export function AuthGuard({
  allowedRole,
  children,
}: {
  allowedRole: Role;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const response = await fetch(`${apiBase}/api/v1/auth/me`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
        if (!response.ok) {
          router.replace("/login");
          return;
        }
        const result = await response.json();
        const role = String(result.user?.role || "").toLowerCase();
        if (role !== allowedRole) {
          const destinations: Record<string, string> = {
            admin: "/admin",
            petani: "/petani",
            mitra: "/mitra",
            buyer: "/pembeli",
          };
          router.replace(destinations[role] || "/login");
          return;
        }
        if (active) setReady(true);
      } catch {
        if (active) setProblem("Tidak dapat menghubungi backend. Pastikan Flask berjalan dan NEXT_PUBLIC_API_URL sudah benar.");
      }
    };
    checkSession();
    return () => { active = false; };
  }, [allowedRole, pathname, router]);

  if (problem) {
    return <main className="flex min-h-screen items-center justify-center p-8 text-center text-sm text-gray-600">{problem}</main>;
  }
  if (!ready) {
    return <main className="flex min-h-screen items-center justify-center text-sm text-gray-500">Memeriksa sesi akun...</main>;
  }
  return <>{children}</>;
}
