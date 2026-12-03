
import FirstLoginSetupForm from "@/src/components/admin/login/FirstLoginSetupForm";
import LoginBackground from "@/src/components/admin/login/LoginBackground";

export default function FirstLoginSetupPage() {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-slate-50">
      <LoginBackground />

      <FirstLoginSetupForm />
    </main>
  );
}
