import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/logout-button";
import { SiteNavLinks } from "@/components/nav/site-nav-links";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b-2 border-foreground">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <Link href="/" className="font-heading text-xl font-black tracking-tight text-foreground">
          Shop Registry
        </Link>
        <nav className="flex items-center gap-6">
          <SiteNavLinks isAuthed={!!user} />
          {user ? (
            <LogoutButton />
          ) : (
            <>
              <Link href="/auth/login" className="text-sm font-semibold text-foreground hover:text-foreground/70">
                Log in
              </Link>
              <Button size="sm" render={<Link href="/auth/sign-up">Sign up</Link>} />
            </>
          )}
          <ThemeSwitcher />
        </nav>
      </div>
    </header>
  );
}
