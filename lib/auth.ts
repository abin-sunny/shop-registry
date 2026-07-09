import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Sends already-authenticated visitors away from the auth pages (login,
// sign-up). Kept in one place so both pages stay in sync. A getClaims() error
// leaves `data` undefined, so an errored request safely renders the form
// rather than redirecting.
export async function redirectIfAuthenticated(to = "/shops") {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) {
    redirect(to);
  }
}
