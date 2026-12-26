import { Shell } from "@/components/pembeli-v2/Shell";
import { AuthGuard } from "@/components/auth-v2/AuthGuard";

export default function PembeliLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRole="buyer">
      <Shell>{children}</Shell>
    </AuthGuard>
  );
}
