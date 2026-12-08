import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { AUTH_COOKIE, SESSION_TTL_SECONDS } from "@/lib/constants";
import { HttpError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { signSession, verifySession, type SessionPayload } from "@/lib/session";

const BCRYPT_ROUNDS = 12;

export const hashPassword = (password: string) => bcrypt.hash(password, BCRYPT_ROUNDS);
export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash);

export async function createSession(payload: SessionPayload) {
  const token = await signSession(payload);
  (await cookies()).set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(AUTH_COOKIE);
}

export type AdminIdentity = { id: string; name: string; email: string };

/**
 * Reads and verifies the session cookie AND confirms the admin still exists and is active.
 * The DB check means deactivating an admin revokes access immediately.
 */
export async function getCurrentAdmin(): Promise<AdminIdentity | null> {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  const session = await verifySession(token);
  if (!session) return null;

  const admin = await prisma.adminUser.findUnique({
    where: { id: session.sub },
    select: { id: true, name: true, email: true, isActive: true },
  });
  if (!admin?.isActive) return null;
  return { id: admin.id, name: admin.name, email: admin.email };
}

/** Use at the top of every admin route handler. */
export async function requireAdmin(request?: Request): Promise<AdminIdentity> {
  if (request) assertSameOrigin(request);
  const admin = await getCurrentAdmin();
  if (!admin) throw new HttpError(401, "UNAUTHORIZED", "Please sign in to continue");
  return admin;
}

/**
 * CSRF defence-in-depth for cookie-authenticated mutations:
 * state-changing requests must come from our own origin.
 */
export function assertSameOrigin(request: Request) {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return;
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    throw new HttpError(403, "FORBIDDEN", "Cross-origin request blocked");
  }
}
