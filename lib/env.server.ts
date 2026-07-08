import "server-only";

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. Copy .env.local.example to .env.local and fill it in.`
    );
  }
  return value;
}

/**
 * Secrets that must never reach the browser. Importing this module from a
 * Client Component fails the build (enforced by the `server-only` package).
 */
export const serverEnv = {
  GOOGLE_PLACES_API_KEY: required(
    "GOOGLE_PLACES_API_KEY",
    process.env.GOOGLE_PLACES_API_KEY
  ),
};
