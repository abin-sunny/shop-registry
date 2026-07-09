"use client";

import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react";
import { PASSWORD_RULES } from "@/lib/validation/password";
import { cn } from "@/lib/utils";

export function PasswordRequirements({
  password,
  className,
}: {
  password: string;
  className?: string;
}) {
  return (
    <ul className={cn("space-y-1", className)} aria-label="Password requirements">
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(password);
        return (
          <li
            key={rule.label}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors",
              met ? "text-emerald-600 dark:text-emerald-500" : "text-muted-foreground"
            )}
          >
            {met ? (
              <CheckCircleIcon size={14} weight="fill" className="shrink-0" />
            ) : (
              <CircleIcon size={14} className="shrink-0" />
            )}
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}
