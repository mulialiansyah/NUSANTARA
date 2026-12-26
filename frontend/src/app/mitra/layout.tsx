import { Shell } from "@/components/mitra-v2/Shell";
import { AuthGuard } from "@/components/auth-v2/AuthGuard";

export default function MitraLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRole="mitra">
      <Shell>{children}</Shell>
    </AuthGuard>
  );
}
