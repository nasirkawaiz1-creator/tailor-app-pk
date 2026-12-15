import { Pool } from "pg";
import crypto from "crypto";

const globalForPg = globalThis as unknown as { pgPool?: Pool; pgReady?: Promise<void> };

export function pool(): Pool {
  if (!globalForPg.pgPool) {
    globalForPg.pgPool = new Pool({ connectionString: process.env.DATABASE_URL });
  }
  return globalForPg.pgPool;
}

export function ensureSchema(): Promise<void> {
  if (!globalForPg.pgReady) {
    globalForPg.pgReady = pool()
      .query(
        `CREATE TABLE IF NOT EXISTS records (
           id TEXT PRIMARY KEY,
           data JSONB NOT NULL,
           created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
           updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
         )`
      )
      .then(() => undefined)
      .catch((e) => {
        globalForPg.pgReady = undefined;
        throw e;
      });
  }
  return globalForPg.pgReady;
}

const passcode = () => process.env.APP_PASSCODE || "1234";
const secret = () => process.env.SESSION_SECRET || "dev-only-secret";

export const SESSION_COOKIE = "zafar_session";

export function sessionToken(): string {
  return crypto.createHmac("sha256", secret()).update(`unlocked:${passcode()}`).digest("hex");
}

export function passcodeMatches(input: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(passcode());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function isAuthed(req: Request): boolean {
  const cookie = req.headers.get("cookie") || "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
  if (!m) return false;
  const a = Buffer.from(m[1]);
  const b = Buffer.from(sessionToken());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
