import { AuthBrandPanel } from "@/components/auth-v2/AuthBrandPanel";
import { LoginForm } from "@/components/auth-v2/LoginForm";

export default function LoginPage() {
  return (
    <main className="h-dvh w-full overflow-hidden bg-white">
      <div className="flex h-full flex-col gap-4 px-4 py-4 lg:flex-row">
        <AuthBrandPanel />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center px-2 py-4 lg:px-20">
            <LoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}
