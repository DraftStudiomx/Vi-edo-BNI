import "server-only";

/** Reads a server env var; returns undefined when unset so callers can report "not configured". */
const env = (k: string) => process.env[k]?.trim() || undefined;

export const config = {
  siteUrl: env("NEXT_PUBLIC_SITE_URL") ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3100"),
  supabaseUrl: env("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseServiceKey: env("SUPABASE_SERVICE_ROLE_KEY"),
  /** Conekta private key: key_… (test keys while the account is in sandbox) */
  conektaKey: env("CONEKTA_PRIVATE_KEY"),
  /** RSA public key Conekta shows for the webhook, used to verify the DIGEST header */
  conektaWebhookKey: env("CONEKTA_WEBHOOK_PUBLIC_KEY"),
  resendKey: env("RESEND_API_KEY"),
  emailFrom: env("EMAIL_FROM") ?? "Noche en el Viñedo <boletos@nexo.draftstudio.mx>",
  ticketSecret: env("TICKET_SIGNING_SECRET"),
};

/**
 * Sample mode: with no database or payment keys the site still runs end to end. Orders
 * travel inside a signed link instead of a table, and payment is a test screen that
 * stands in for Conekta's checkout. Nothing is charged and nothing is stored.
 */
export const demoMode = () => !config.supabaseUrl || !config.conektaKey;

export class NotConfiguredError extends Error {
  constructor(what: string) {
    super(`${what} no está configurado todavía.`);
  }
}

export function need<T>(value: T | undefined, what: string): T {
  if (!value) throw new NotConfiguredError(what);
  return value;
}
