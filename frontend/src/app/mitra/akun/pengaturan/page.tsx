"use client";

import { AkunPengaturan } from "@/components/layout/akun/AkunPengaturan";
import { resetSharedDemo } from "@/lib/shared-store";

export default function MitraAkunPengaturanPage() {
  return <AkunPengaturan role="mitra" onResetDemo={resetSharedDemo} />;
}
