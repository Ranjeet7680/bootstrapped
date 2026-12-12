import crypto from "crypto";

declare global {
  // eslint-disable-next-line no-var
  var __recruitmentRuntimeSecret: string | undefined;
}

export function getRecruitmentSecret(): string {
  const envSecret =
    process.env.RECRUITMENT_AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    process.env.VERCEL_OIDC_TOKEN;
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (!globalThis.__recruitmentRuntimeSecret) {
    globalThis.__recruitmentRuntimeSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalThis.__recruitmentRuntimeSecret;
}

export function sha256Hex(value: string | Buffer): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function signPayload(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getRecruitmentSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySignedPayload<T>(token: string): T | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", getRecruitmentSecret())
      .update(encoded)
      .digest("base64url");

    const sigBuf = Buffer.from(sig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const json = Buffer.from(encoded, "base64url").toString("utf8");
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export function signAttachmentToken(attachmentId: string, ttlSeconds = 60 * 60 * 24 * 7): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  return signPayload({ aid: attachmentId, exp, purpose: "attachment_download" });
}

export function verifyAttachmentToken(token: string, attachmentId: string): boolean {
  const data = verifySignedPayload<{ aid: string; exp: number; purpose: string }>(token);
  if (!data) return false;
  if (data.purpose !== "attachment_download") return false;
  if (data.aid !== attachmentId) return false;
  if (typeof data.exp !== "number" || data.exp < Math.floor(Date.now() / 1000)) return false;
  return true;
}

export function generateTrackingId(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `APP-${datePart}-${randPart}`;
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "127.0.0.1";
}
