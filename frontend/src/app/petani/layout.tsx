import { Shell } from "@/components/petani-v2/Shell";
import { AuthGuard } from "@/components/auth-v2/AuthGuard";

export default function PetaniLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRole="petani">
      <Shell>{children}</Shell>
    </AuthGuard>
  );
}
