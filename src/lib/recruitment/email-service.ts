import nodemailer from "nodemailer";
import { signAttachmentToken } from "@/lib/recruitment/crypto";
import {
  buildCandidateConfirmationEmailHtml,
  buildDraftResumeEmailHtml,
  buildInterviewInviteEmailHtml,
  buildRecruitmentTeamEmailHtml,
  buildStatusUpdateEmailHtml,
  getEffectivePosition,
} from "@/lib/recruitment/email-templates";
import {
  createEmailLog,
  getAttachmentWithBuffer,
  getEmailLogById,
  updateEmailLog,
} from "@/lib/recruitment/repository";
import type {
  ApplicationStatus,
  EmailDeliveryLogRecord,
  InterviewScheduleRecord,
  StoredApplicationRecord,
} from "@/types/recruitment";

export interface EmailAttachmentPayload {
  filename: string;
  content: Buffer;
  contentType: string;
}

function getRecruitmentEmailAddress(): string {
  return (process.env.RECRUITMENT_EMAIL || "rajranjeet7680@gmail.com").trim();
}

function getPublicBaseUrl(req?: Request): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  }
  if (process.env.NEXTAUTH_URL) {
    return process.env.NEXTAUTH_URL.replace(/\/+$/, "");
  }
  if (req) {
    const host = req.headers.get("host");
    const proto = req.headers.get("x-forwarded-proto") || "https";
    if (host) return `${proto}://${host}`;
  }
  return "http://localhost:3000";
}

function detectEmailProvider(): "resend" | "smtp" | "none" {
  if (process.env.RESEND_API_KEY) return "resend";
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return "smtp";
  }
  return "none";
}

async function dispatchSingleAttempt(params: {
  to: string;
  subject: string;
  html: string;
  attachments?: EmailAttachmentPayload[];
}): Promise<{ provider: "resend" | "smtp" | "none"; messageId?: string }> {
  const provider = detectEmailProvider();
  const fromAddress =
    process.env.EMAIL_FROM ||
    process.env.SMTP_FROM ||
    process.env.SMTP_USER ||
    "Recruitment Portal <onboarding@resend.dev>";

  if (provider === "resend") {
    const apiKey = process.env.RESEND_API_KEY!;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        attachments: (params.attachments || []).map((a) => ({
          filename: a.filename,
          content: a.content.toString("base64"),
        })),
      }),
    });

    const data = (await res.json()) as { id?: string; message?: string };
    if (!res.ok) {
      throw new Error(data.message || `Resend HTTP ${res.status}`);
    }
    return { provider: "resend", messageId: data.id };
  }

  if (provider === "smtp") {
    const port = Number(process.env.SMTP_PORT || 587);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: fromAddress,
      to: params.to,
      subject: params.subject,
      html: params.html,
      attachments: (params.attachments || []).map((a) => ({
        filename: a.filename,
        content: a.content,
        contentType: a.contentType,
      })),
    });

    return { provider: "smtp", messageId: info.messageId };
  }

  throw new Error(
    "No email provider configured. Set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS in server environment variables."
  );
}

async function sendWithRetryAndLog(params: {
  applicationId: string;
  trackingId: string;
  recipientType: EmailDeliveryLogRecord["recipientType"];
  recipientEmail: string;
  subject: string;
  html: string;
  attachments?: EmailAttachmentPayload[];
  maxAttempts?: number;
}): Promise<EmailDeliveryLogRecord> {
  const provider = detectEmailProvider();
  const maxAttempts = provider === "none" ? 1 : params.maxAttempts ?? 3;

  const log = await createEmailLog({
    applicationId: params.applicationId,
    trackingId: params.trackingId,
    recipientType: params.recipientType,
    recipientEmail: params.recipientEmail,
    subject: params.subject,
    provider,
    status: "pending",
    attempts: 0,
    htmlBody: params.html,
  });

  let lastError = "";
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const result = await dispatchSingleAttempt({
        to: params.recipientEmail,
        subject: params.subject,
        html: params.html,
        attachments: params.attachments,
      });

      const updated = await updateEmailLog(log.id, {
        status: "sent",
        attempts: attempt,
        provider: result.provider,
        providerMessageId: result.messageId || "",
        lastError: "",
        sentAt: new Date().toISOString(),
      });
      return updated || { ...log, status: "sent", attempts: attempt };
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Email dispatch failed";
      const isLast = attempt === maxAttempts;
      await updateEmailLog(log.id, {
        status: isLast ? "failed" : "retrying",
        attempts: attempt,
        lastError,
      });
      if (!isLast) {
        await new Promise((r) => setTimeout(r, 350 * attempt));
      }
    }
  }

  return (
    (await getEmailLogById(log.id)) || {
      ...log,
      status: "failed",
      attempts: maxAttempts,
      lastError,
    }
  );
}

async function collectApplicationAttachmentsForEmail(
  app: StoredApplicationRecord,
  baseUrl: string
) {
  const specs: Array<{ id: string; label: string }> = [
    { id: app.data.resumeAttachmentId, label: "Resume / CV" },
  ];
  if (app.data.coverLetterAttachmentId) {
    specs.push({ id: app.data.coverLetterAttachmentId, label: "Cover Letter" });
  }
  app.data.supportingAttachmentIds.forEach((id, idx) => {
    specs.push({ id, label: `Supporting Document #${idx + 1}` });
  });
  app.data.certifications.forEach((c, idx) => {
    if (c.attachmentId) {
      specs.push({ id: c.attachmentId, label: `Certificate #${idx + 1}` });
    }
  });

  const emailAttachments: EmailAttachmentPayload[] = [];
  const attachmentLinks: Array<{
    label: string;
    name: string;
    url: string;
    scanSummary: string;
  }> = [];

  let totalAttachedBytes = 0;
  const MAX_EMAIL_TOTAL_BYTES = 10 * 1024 * 1024; // 10 MB email safe cap

  for (const spec of specs) {
    const found = await getAttachmentWithBuffer(spec.id);
    if (!found) continue;
    const token = signAttachmentToken(spec.id);
    const url = `${baseUrl}/api/recruitment/attachments/${encodeURIComponent(spec.id)}?token=${encodeURIComponent(token)}`;

    attachmentLinks.push({
      label: spec.label,
      name: found.meta.originalName,
      url,
      scanSummary: found.meta.scanSummary,
    });

    if (totalAttachedBytes + found.buffer.length <= MAX_EMAIL_TOTAL_BYTES) {
      emailAttachments.push({
        filename: found.meta.originalName,
        content: found.buffer,
        contentType: found.meta.mimeType,
      });
      totalAttachedBytes += found.buffer.length;
    }
  }

  return { emailAttachments, attachmentLinks };
}

export async function dispatchNewApplicationEmails(
  app: StoredApplicationRecord,
  req?: Request
): Promise<{
  teamLog: EmailDeliveryLogRecord;
  candidateLog: EmailDeliveryLogRecord;
}> {
  const baseUrl = getPublicBaseUrl(req);
  const recruitmentEmail = getRecruitmentEmailAddress();
  const effectiveRole = getEffectivePosition(app.data);

  const { emailAttachments, attachmentLinks } =
    await collectApplicationAttachmentsForEmail(app, baseUrl);

  const teamSubject = `New Job Application | ${app.data.fullName} | ${effectiveRole} | ${app.trackingId}`;
  const teamHtml = buildRecruitmentTeamEmailHtml({
    trackingId: app.trackingId,
    applicationId: app.id,
    submittedAt: app.createdAt,
    data: app.data,
    attachmentLinks,
    adminPortalUrl: `${baseUrl}/admin/recruitment?app=${encodeURIComponent(app.id)}`,
  });

  const candidateSubject = `Application Received | ${effectiveRole} | ${app.trackingId}`;
  const candidateHtml = buildCandidateConfirmationEmailHtml({
    trackingId: app.trackingId,
    data: app.data,
    trackUrl: `${baseUrl}/careers/track?id=${encodeURIComponent(app.trackingId)}&email=${encodeURIComponent(app.data.email)}`,
  });

  const [teamLog, candidateLog] = await Promise.all([
    sendWithRetryAndLog({
      applicationId: app.id,
      trackingId: app.trackingId,
      recipientType: "recruitment_team",
      recipientEmail: recruitmentEmail,
      subject: teamSubject,
      html: teamHtml,
      attachments: emailAttachments,
    }),
    sendWithRetryAndLog({
      applicationId: app.id,
      trackingId: app.trackingId,
      recipientType: "candidate_confirmation",
      recipientEmail: app.data.email,
      subject: candidateSubject,
      html: candidateHtml,
    }),
  ]);

  return { teamLog, candidateLog };
}

export async function dispatchStatusUpdateEmail(params: {
  app: StoredApplicationRecord;
  status: ApplicationStatus;
  note?: string;
  req?: Request;
}): Promise<EmailDeliveryLogRecord> {
  const baseUrl = getPublicBaseUrl(params.req);
  const effectiveRole = getEffectivePosition(params.app.data);
  const html = buildStatusUpdateEmailHtml({
    candidateName: params.app.data.fullName,
    position: effectiveRole,
    trackingId: params.app.trackingId,
    status: params.status,
    note: params.note,
    trackUrl: `${baseUrl}/careers/track?id=${encodeURIComponent(params.app.trackingId)}&email=${encodeURIComponent(params.app.data.email)}`,
  });

  return sendWithRetryAndLog({
    applicationId: params.app.id,
    trackingId: params.app.trackingId,
    recipientType: "status_update",
    recipientEmail: params.app.data.email,
    subject: `Application Status Update | ${effectiveRole} | ${params.app.trackingId}`,
    html,
  });
}

export async function dispatchInterviewInviteEmail(params: {
  app: StoredApplicationRecord;
  interview: InterviewScheduleRecord;
  req?: Request;
}): Promise<EmailDeliveryLogRecord> {
  const baseUrl = getPublicBaseUrl(params.req);
  const effectiveRole = getEffectivePosition(params.app.data);
  const html = buildInterviewInviteEmailHtml({
    candidateName: params.app.data.fullName,
    position: effectiveRole,
    trackingId: params.app.trackingId,
    interview: params.interview,
    trackUrl: `${baseUrl}/careers/track?id=${encodeURIComponent(params.app.trackingId)}&email=${encodeURIComponent(params.app.data.email)}`,
  });

  return sendWithRetryAndLog({
    applicationId: params.app.id,
    trackingId: params.app.trackingId,
    recipientType: "interview_invite",
    recipientEmail: params.app.data.email,
    subject: `Interview Invitation | ${effectiveRole} | ${params.app.trackingId}`,
    html,
  });
}

export async function dispatchDraftResumeEmail(params: {
  email: string;
  resumeToken: string;
  expiresAt: string;
  req?: Request;
}): Promise<EmailDeliveryLogRecord> {
  const baseUrl = getPublicBaseUrl(params.req);
  const resumeUrl = `${baseUrl}/careers/apply?resume=${encodeURIComponent(params.resumeToken)}`;
  const html = buildDraftResumeEmailHtml({
    email: params.email,
    resumeUrl,
    resumeToken: params.resumeToken,
    expiresAt: params.expiresAt,
  });

  return sendWithRetryAndLog({
    applicationId: "draft",
    trackingId: "DRAFT",
    recipientType: "draft_resume",
    recipientEmail: params.email,
    subject: "Resume Your Saved Career Application",
    html,
    maxAttempts: 2,
  });
}

export async function retryEmailLogDelivery(
  logId: string,
  app: StoredApplicationRecord | null,
  req?: Request
): Promise<EmailDeliveryLogRecord | null> {
  const existing = await getEmailLogById(logId);
  if (!existing) return null;

  let attachments: EmailAttachmentPayload[] = [];
  if (existing.recipientType === "recruitment_team" && app) {
    const baseUrl = getPublicBaseUrl(req);
    const collected = await collectApplicationAttachmentsForEmail(app, baseUrl);
    attachments = collected.emailAttachments;
  }

  const nextAttempt = existing.attempts + 1;
  try {
    const result = await dispatchSingleAttempt({
      to: existing.recipientEmail,
      subject: existing.subject,
      html: existing.htmlBody || "<p>Recruitment notification</p>",
      attachments,
    });
    return await updateEmailLog(existing.id, {
      status: "sent",
      attempts: nextAttempt,
      provider: result.provider,
      providerMessageId: result.messageId || "",
      lastError: "",
      sentAt: new Date().toISOString(),
    });
  } catch (err) {
    const lastError = err instanceof Error ? err.message : "Retry failed";
    return await updateEmailLog(existing.id, {
      status: "failed",
      attempts: nextAttempt,
      provider: detectEmailProvider(),
      lastError,
    });
  }
}
