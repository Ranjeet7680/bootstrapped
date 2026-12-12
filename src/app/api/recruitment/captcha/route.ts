import { NextResponse } from "next/server";
import { createCaptchaChallenge } from "@/lib/recruitment/captcha";
import { getClientIp } from "@/lib/recruitment/crypto";
import { checkRateLimit } from "@/lib/recruitment/rate-limit";

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`captcha:${ip}`, 30, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification requests. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  const challenge = createCaptchaChallenge();
  return NextResponse.json(challenge, {
    headers: { "Cache-Control": "no-store" },
  });
}
