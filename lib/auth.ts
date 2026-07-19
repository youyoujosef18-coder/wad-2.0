import crypto from "crypto";
import { cookies } from "next/headers";

/**
 * Minimal signed-cookie session for the admin dashboard.
 * Credentials + secret come from environment variables (see .env.example);
 * defaults exist only so the demo runs out of the box.
 * Swap for NextAuth in production without touching the admin UI.
 */

const SECRET = process.env.ADMIN_SECRET || "change-me-in-production-9f2c";
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

export const SESSION_COOKIE = "admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

function sign(payload: string): string {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

export function verifyCredentials(username: string, password: string): boolean {
  const u = Buffer.from(username);
  const p = Buffer.from(password);
  const eu = Buffer.from(ADMIN_USER);
  const ep = Buffer.from(ADMIN_PASSWORD);
  const userOk = u.length === eu.length && crypto.timingSafeEqual(u, eu);
  const passOk = p.length === ep.length && crypto.timingSafeEqual(p, ep);
  return userOk && passOk;
}

export function createSessionToken(): string {
  const expires = Date.now() + SESSION_TTL_MS;
  const payload = `${ADMIN_USER}.${expires}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [user, expires, signature] = parts;
  const payload = `${user}.${expires}`;
  const expected = sign(payload);
  if (signature.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;
  return Number(expires) > Date.now();
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}
