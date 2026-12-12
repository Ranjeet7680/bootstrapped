import { NextResponse } from "next/server";
import { verifyCaptchaAnswer } from "@/lib/recruitment/captcha";
import { getClientIp } from "@/lib/recruitment/crypto";
import { dispatchNewApplicationEmails } from "@/lib/recruitment/email-service";
import { checkRateLimit } from "@/lib/recruitment/rate-limit";
import {
  createApplicationRecord,
  getAttachmentsMetaByIds,
  writeAuditLog,
} from "@/lib/recruitment/repository";
import { careerApplicationSchema } from "@/lib/recruitment/validation";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`submit:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions from this IP. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await req.json();

    // 1. Verify CAPTCHA challenge
    const captchaRes = await verifyCaptchaAnswer({
      token: body.captchaToken,
      answer: body.captchaAnswer,
      turnstileToken: body.turnstileToken,
      remoteIp: ip,
    });

    if (!captchaRes.ok) {
      return NextResponse.json(
        { error: captchaRes.error || "Human verification failed." },
        { status: 400 }
      );
    }

    // 2. Strict server-side schema validation
    const parsed = careerApplicationSchema.safeParse(body.application);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "application";
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Application validation failed",
          fieldErrors,
        },
        { status: 422 }
      );
    }

    const payload = parsed.data;

    // 3. Verify referenced attachments exist and passed malware scan
    const requiredIds = [
      payload.resumeAttachmentId,
      payload.coverLetterAttachmentId,
      ...payload.supportingAttachmentIds,
      ...payload.certifications.map((c) => c.attachmentId),
    ].filter((v): v is string => Boolean(v));

    const metas = await getAttachmentsMetaByIds(requiredIds);
    const metaById = new Map(metas.map((m) => [m.id, m]));
    const resumeMeta = metaById.get(payload.resumeAttachmentId);
    if (!resumeMeta || resumeMeta.scanStatus !== "clean") {
      return NextResponse.json(
        { error: "Uploaded resume could not be verified or failed security scan. Please re-upload." },
        { status: 422 }
      );
    }

    for (const id of requiredIds) {
      const m = metaById.get(id);
      if (!m || m.scanStatus !== "clean") {
        return NextResponse.json(
          { error: `Attachment ${id} failed verification. Please re-upload.` },
          { status: 422 }
        );
      }
    }

    // 4. Persist normalized candidate + application + education + certs + projects + experience + status
    const record = await createApplicationRecord({
      payload: {
        ...payload,
        resumeFileName: resumeMeta.originalName,
      },
      ipAddress: ip,
    });

    // 5. Generate HTML emails, attach documents, send to RECRUITMENT_EMAIL & candidate, and log delivery
    const { teamLog, candidateLog } = await dispatchNewApplicationEmails(
      record,
      req
    );

    await writeAuditLog({
      actorEmail: record.data.email,
      actorRole: "candidate",
      action: "application_submitted",
      targetType: "application",
      targetId: record.id,
      details: `Submitted ${record.trackingId} for ${record.data.position} (Team email: ${teamLog.status}, Candidate email: ${candidateLog.status})`,
      ipAddress: ip,
    });

    return NextResponse.json(
      {
        success: true,
        trackingId: record.trackingId,
        applicationId: record.id,
        submittedAt: record.createdAt,
        emailDelivery: {
          recruitmentTeam: {
            status: teamLog.status,
            provider: teamLog.provider,
            error: teamLog.status === "failed" ? teamLog.lastError : undefined,
          },
          candidateConfirmation: {
            status: candidateLog.status,
            provider: candidateLog.provider,
            error: candidateLog.status === "failed" ? candidateLog.lastError : undefined,
          },
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unexpected error submitting application.",
      },
      { status: 500 }
    );
  }
}
