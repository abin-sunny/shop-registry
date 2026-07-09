import { AuthShowcase } from "@/components/auth/auth-showcase";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    // Fixed overlay so the split screen fills the viewport for a full-bleed
    // login experience while still respecting the active light/dark theme.
    <div className="fixed inset-0 z-40 overflow-y-auto bg-background">
      <div className="grid min-h-full lg:grid-cols-2">
        <div className="flex min-h-full flex-col px-6 py-10 sm:px-10 lg:px-16">
          <div className="flex flex-1 items-center justify-center">
            <div className="w-full max-w-sm">{children}</div>
          </div>
          <p className="pt-8 text-center text-xs text-muted-foreground lg:text-left">
            © {new Date().getFullYear()} Shop Registry. All rights reserved.
          </p>
        </div>

        <div className="hidden p-3 lg:block">
          <AuthShowcase />
        </div>
      </div>
    </div>
  );
}
