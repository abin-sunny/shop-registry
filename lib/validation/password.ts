export const PASSWORD_MIN_LENGTH = 8;

export type PasswordRule = {
  label: string;
  test: (password: string) => boolean;
};

// Client-side password policy. Keep this aligned with the password strength
// requirements configured for the Supabase project so users don't pass here
// and then get rejected by the server.
export const PASSWORD_RULES: PasswordRule[] = [
  {
    label: `At least ${PASSWORD_MIN_LENGTH} characters`,
    test: (p) => p.length >= PASSWORD_MIN_LENGTH,
  },
  {
    label: "Uppercase and lowercase letters",
    test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p),
  },
  {
    label: "At least one number",
    test: (p) => /\d/.test(p),
  },
];

export function isPasswordValid(password: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(password));
}
