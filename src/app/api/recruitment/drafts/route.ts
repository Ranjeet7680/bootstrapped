import { NextResponse } from "next/server";
import { z } from "zod";
import { getClientIp } from "@/lib/recruitment/crypto";
import { dispatchDraftResumeEmail } from "@/lib/recruitment/email-service";
import { checkRateLimit } from "@/lib/recruitment/rate-limit";
import {
  loadApplicationDraft,
  saveApplicationDraft,
  writeAuditLog,
} from "@/lib/recruitment/repository";
import type { CareerApplicationPayload } from "@/types/recruitment";

const saveDraftSchema = z.object({
  email: z.string().trim().email("Enter a valid email address to save your progress"),
  currentStep: z.number().int().min(1).max(10),
  data: z.record(z.string(), z.unknown()),
  sendEmail: z.boolean().optional().default(true),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`draft_save:${ip}`, 15, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many draft save requests. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = saveDraftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid draft payload" },
        { status: 400 }
      );
    }

    const { draftId, resumeToken, expiresAt } = await saveApplicationDraft({
      email: parsed.data.email,
      currentStep: parsed.data.currentStep,
      data: parsed.data.data as Partial<CareerApplicationPayload>,
    });

    let emailDispatched = false;
    if (parsed.data.sendEmail) {
      const log = await dispatchDraftResumeEmail({
        email: parsed.data.email,
        resumeToken,
        expiresAt,
        req,
      });
      emailDispatched = log.status === "sent";
    }

    await writeAuditLog({
      actorEmail: parsed.data.email,
      actorRole: "candidate",
      action: "draft_saved",
      targetType: "draft",
      targetId: draftId,
      details: `Saved draft at step ${parsed.data.currentStep} (email sent: ${emailDispatched})`,
      ipAddress: ip,
    });

    return NextResponse.json({
      draftId,
      resumeToken,
      expiresAt,
      emailDispatched,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save application draft." },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`draft_load:${ip}`, 25, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many resume attempts. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || undefined;

  if (!token.trim()) {
    return NextResponse.json(
      { error: "Resume token is required." },
      { status: 400 }
    );
  }

  const draft = await loadApplicationDraft({ resumeToken: token, email });
  if (!draft) {
    return NextResponse.json(
      { error: "Draft not found, expired, or email does not match." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      draftId: draft.draftId,
      email: draft.email,
      currentStep: draft.currentStep,
      data: draft.data,
      expiresAt: draft.expiresAt,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
