import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { AdminRole } from "@/types/recruitment";
import { signPayload, verifySignedPayload } from "@/lib/recruitment/crypto";

export const ADMIN_SESSION_COOKIE = "recruitment_admin_session";

export interface AdminSessionPayload {
  email: string;
  role: AdminRole;
  name: string;
  provider: "password" | "firebase";
  exp: number;
}

const DEFAULT_RECRUITMENT_EMAIL = "rajranjeet7680@gmail.com";

export function getAllowedAdminEmails(): string[] {
  const list = [
    process.env.RECRUITMENT_ADMIN_EMAIL,
    process.env.RECRUITMENT_EMAIL,
    ...(process.env.RECRUITMENT_ADMIN_EMAILS || "").split(","),
    DEFAULT_RECRUITMENT_EMAIL,
  ]
    .map((v) => (v || "").trim().toLowerCase())
    .filter(Boolean);

  return Array.from(new Set(list));
}

export function getRoleForEmail(email: string): AdminRole {
  const normalized = email.trim().toLowerCase();
  const reviewers = (process.env.RECRUITMENT_REVIEWER_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const recruiters = (process.env.RECRUITMENT_RECRUITER_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (reviewers.includes(normalized)) return "reviewer";
  if (recruiters.includes(normalized)) return "recruiter";
  return "super_admin";
}

export function verifyAdminPasswordCredentials(
  email: string,
  password: string
): { ok: boolean; role?: AdminRole; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const allowedEmails = getAllowedAdminEmails();
  if (!allowedEmails.includes(normalizedEmail)) {
    return { ok: false, error: "Unauthorized administrator email." };
  }

  const configuredHash = process.env.RECRUITMENT_ADMIN_PASSWORD_HASH;
  const configuredPlain = process.env.RECRUITMENT_ADMIN_PASSWORD;

  if (!configuredHash && !configuredPlain) {
    return {
      ok: false,
      error:
        "Password login is not configured on the server (set RECRUITMENT_ADMIN_PASSWORD or use Firebase Google Sign-In).",
    };
  }

  if (configuredHash) {
    const incomingHash = crypto
      .createHash("sha256")
      .update(password)
      .digest("hex");
    const a = Buffer.from(incomingHash, "utf8");
    const b = Buffer.from(configuredHash.trim().toLowerCase(), "utf8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return { ok: true, role: getRoleForEmail(normalizedEmail) };
    }
    return { ok: false, error: "Invalid credentials." };
  }

  const a = Buffer.from(password, "utf8");
  const b = Buffer.from(configuredPlain || "", "utf8");
  if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
    return { ok: true, role: getRoleForEmail(normalizedEmail) };
  }
  return { ok: false, error: "Invalid credentials." };
}

interface GoogleCertsCache {
  certs: Record<string, string>;
  expiresAt: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __firebaseCertsCache: GoogleCertsCache | undefined;
}

async function fetchFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (
    globalThis.__firebaseCertsCache &&
    globalThis.__firebaseCertsCache.expiresAt > now
  ) {
    return globalThis.__firebaseCertsCache.certs;
  }

  const res = await fetch(
    "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com"
  );
  if (!res.ok) {
    throw new Error("Failed to fetch Google public certificates");
  }
  const certs = (await res.json()) as Record<string, string>;
  globalThis.__firebaseCertsCache = {
    certs,
    expiresAt: now + 60 * 60 * 1000,
  };
  return certs;
}

export async function verifyFirebaseAdminIdToken(idToken: string): Promise<{
  ok: boolean;
  email?: string;
  name?: string;
  role?: AdminRole;
  error?: string;
}> {
  try {
    const parts = idToken.split(".");
    if (parts.length !== 3) {
      return { ok: false, error: "Malformed Firebase ID token." };
    }
    const [headerB64, payloadB64, sigB64] = parts;
    const header = JSON.parse(
      Buffer.from(headerB64, "base64url").toString("utf8")
    ) as { alg?: string; kid?: string };
    const payload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as {
      aud?: string;
      iss?: string;
      exp?: number;
      iat?: number;
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };

    if (header.alg !== "RS256" || !header.kid) {
      return { ok: false, error: "Invalid Firebase token header." };
    }

    const projectId =
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "true-carrer-ai";
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      payload.aud !== projectId ||
      payload.iss !== `https://securetoken.google.com/${projectId}` ||
      !payload.exp ||
      payload.exp < nowSec ||
      !payload.sub
    ) {
      return { ok: false, error: "Firebase token audience or expiry invalid." };
    }

    const certs = await fetchFirebasePublicCerts();
    const cert = certs[header.kid];
    if (!cert) {
      return { ok: false, error: "Unknown Firebase signing key." };
    }

    const verifier = crypto.createVerify("RSA-SHA256");
    verifier.update(`${headerB64}.${payloadB64}`);
    verifier.end();
    const verified = verifier.verify(cert, Buffer.from(sigB64, "base64url"));
    if (!verified) {
      return { ok: false, error: "Firebase token signature invalid." };
    }

    const email = (payload.email || "").trim().toLowerCase();
    if (!email || !payload.email_verified) {
      return { ok: false, error: "Verified email is required for admin access." };
    }

    const allowed = getAllowedAdminEmails();
    if (!allowed.includes(email)) {
      return {
        ok: false,
        error: `Account ${email} is not in the authorized recruitment administrator allowlist.`,
      };
    }

    return {
      ok: true,
      email,
      name: payload.name || email.split("@")[0],
      role: getRoleForEmail(email),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Token verification failed.",
    };
  }
}

export function createAdminSessionToken(
  session: Omit<AdminSessionPayload, "exp">,
  ttlSeconds = 60 * 60 * 12
): string {
  return signPayload({
    ...session,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  } satisfies AdminSessionPayload);
}

export async function getCurrentAdminSession(): Promise<AdminSessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!token) return null;
    const decoded = verifySignedPayload<AdminSessionPayload>(token);
    if (!decoded) return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function requireAdminAuth(
  allowedRoles: AdminRole[] = ["super_admin", "recruiter", "reviewer"]
): Promise<
  | { ok: true; admin: AdminSessionPayload }
  | { ok: false; response: NextResponse }
> {
  const admin = await getCurrentAdminSession();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }

  if (!allowedRoles.includes(admin.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: `Forbidden: requires role ${allowedRoles.join(" or ")}` },
        { status: 403 }
      ),
    };
  }

  return { ok: true, admin };
}
