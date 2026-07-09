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
    <header className="px-4 py-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full bg-card px-6 py-3 shadow-lg ring-1 ring-border">
        <Link href="/shops" className="font-heading text-xl font-black tracking-tight text-foreground">
          Shop Registry
        </Link>
        <nav className="flex items-center gap-1">
          <SiteNavLinks isAuthed={!!user} />
          {user ? (
            <LogoutButton />
          ) : (
            <>
              <Link
                href="/auth/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
              >
                Log in
              </Link>
              <Button
                size="sm"
                nativeButton={false}
                className="h-9 rounded-full bg-amber-500 px-5 text-white hover:bg-amber-500/90"
                render={<Link href="/auth/sign-up">Sign up</Link>}
              />
            </>
          )}
          <ThemeSwitcher />
        </nav>
      </div>
    </header>
  );
}
