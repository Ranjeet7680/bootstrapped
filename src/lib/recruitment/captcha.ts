import crypto from "crypto";
import { signPayload, verifySignedPayload } from "@/lib/recruitment/crypto";

declare global {
  // eslint-disable-next-line no-var
  var __usedCaptchaNonces: Map<string, number> | undefined;
}

const usedNonces =
  globalThis.__usedCaptchaNonces || new Map<string, number>();
if (!globalThis.__usedCaptchaNonces) {
  globalThis.__usedCaptchaNonces = usedNonces;
}

interface CaptchaChallengePayload {
  nonce: string;
  answer: string;
  exp: number;
}

export interface CaptchaChallengeResponse {
  token: string;
  question: string;
  expiresAt: string;
  turnstileSiteKey?: string;
}

export function createCaptchaChallenge(): CaptchaChallengeResponse {
  const opIndex = crypto.randomInt(0, 3);
  let a = crypto.randomInt(4, 24);
  let b = crypto.randomInt(2, 16);
  let question = "";
  let answer = 0;

  if (opIndex === 0) {
    question = `What is ${a} + ${b}?`;
    answer = a + b;
  } else if (opIndex === 1) {
    if (a < b) [a, b] = [b, a];
    question = `What is ${a} − ${b}?`;
    answer = a - b;
  } else {
    a = crypto.randomInt(2, 9);
    b = crypto.randomInt(2, 9);
    question = `What is ${a} × ${b}?`;
    answer = a * b;
  }

  const exp = Math.floor(Date.now() / 1000) + 60 * 15; // 15 minutes
  const nonce = crypto.randomBytes(10).toString("hex");
  const token = signPayload({
    nonce,
    answer: String(answer),
    exp,
  } satisfies CaptchaChallengePayload);

  return {
    token,
    question,
    expiresAt: new Date(exp * 1000).toISOString(),
    turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined,
  };
}

export async function verifyCaptchaAnswer(params: {
  token?: string;
  answer?: string;
  turnstileToken?: string;
  remoteIp?: string;
}): Promise<{ ok: boolean; error?: string }> {
  // Optional Cloudflare Turnstile verification if configured
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSecret && params.turnstileToken) {
    try {
      const form = new URLSearchParams();
      form.append("secret", turnstileSecret);
      form.append("response", params.turnstileToken);
      if (params.remoteIp) form.append("remoteip", params.remoteIp);

      const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: form,
      });
      const json = (await res.json()) as { success?: boolean };
      if (json.success) return { ok: true };
      return { ok: false, error: "Turnstile verification failed." };
    } catch {
      return { ok: false, error: "Unable to verify Turnstile challenge." };
    }
  }

  if (!params.token || !params.answer) {
    return { ok: false, error: "Please complete the human verification challenge." };
  }

  const payload = verifySignedPayload<CaptchaChallengePayload>(params.token);
  if (!payload) {
    return { ok: false, error: "Verification challenge is invalid. Please refresh it." };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.exp < nowSec) {
    return { ok: false, error: "Verification challenge expired. Please refresh it." };
  }

  // Cleanup expired nonces
  for (const [k, exp] of usedNonces.entries()) {
    if (exp < nowSec) usedNonces.delete(k);
  }

  if (usedNonces.has(payload.nonce)) {
    return { ok: false, error: "Verification challenge was already used. Please refresh it." };
  }

  if (params.answer.trim() !== payload.answer) {
    return { ok: false, error: "Incorrect verification answer. Please try again." };
  }

  usedNonces.set(payload.nonce, payload.exp);
  return { ok: true };
}
