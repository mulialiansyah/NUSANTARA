import { Shell } from "@/components/admin-v2/Shell";
import { AuthGuard } from "@/components/auth-v2/AuthGuard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRole="admin">
      <Shell>{children}</Shell>
    </AuthGuard>
  );
}
