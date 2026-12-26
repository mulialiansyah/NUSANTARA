"use client";

import { AkunPengaturan } from "@/components/layout/akun/AkunPengaturan";
import { resetSharedDemo } from "@/lib/shared-store";

export default function PetaniAkunPengaturanPage() {
  return <AkunPengaturan role="petani" onResetDemo={resetSharedDemo} />;
}
