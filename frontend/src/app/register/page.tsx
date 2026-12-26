import { AuthBrandPanel } from "@/components/auth-v2/AuthBrandPanel";
import { RegisterForm } from "@/components/auth-v2/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="h-dvh w-full overflow-hidden bg-white">
      <div className="flex h-full flex-col gap-4 px-4 py-4 lg:flex-row">
        <AuthBrandPanel
          imageSrc="/images/auth-v2/design/register-panel.jpg"
          headline="Bergabung ke ekosistem rantai pasok."
          description="Daftar sebagai Mitra Niaga, Petani, atau Pembeli untuk terhubung dalam alur pengadaan dan pencatatan stok yang transparan."
        />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center px-2 py-4 lg:px-20">
            <RegisterForm />
          </div>
        </div>
      </div>
    </main>
  );
}
