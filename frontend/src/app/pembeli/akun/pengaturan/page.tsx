"use client";

import { AkunPengaturan } from "@/components/layout/akun/AkunPengaturan";
import { resetSharedDemo } from "@/lib/shared-store";

export default function PembeliAkunPengaturanPage() {
  return <AkunPengaturan role="pembeli" onResetDemo={resetSharedDemo} />;
}
