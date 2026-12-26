"use client";

import { AkunPengaturan } from "@/components/layout/akun/AkunPengaturan";
import { resetDemo } from "@/lib/admin-store";

export default function AdminAkunPengaturanPage() {
  return <AkunPengaturan role="admin" onResetDemo={resetDemo} />;
}
