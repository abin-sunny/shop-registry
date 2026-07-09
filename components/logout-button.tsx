"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <Button
      onClick={logout}
      size="sm"
      variant="ghost"
      className="rounded-full px-4 text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
    >
      Log out
    </Button>
  );
}
