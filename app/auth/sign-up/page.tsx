import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/sign-up-form";
import { redirectIfAuthenticated } from "@/lib/auth";

export default async function Page() {
  await redirectIfAuthenticated();

  return (
    <AuthShell>
      <SignUpForm />
    </AuthShell>
  );
}
