import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/login-form";
import { redirectIfAuthenticated } from "@/lib/auth";

export default async function Page() {
  await redirectIfAuthenticated();

  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}
