"use client";

import { AkunHeader } from "@/components/layout/akun/AkunHeader";
import { AkunProfil } from "@/components/layout/akun/AkunProfil";

export default function PetaniAkunProfilPage() {
  return (
    <div className="flex flex-col gap-4">
      <AkunHeader role="petani" />
      <AkunProfil role="petani" />
    </div>
  );
}
