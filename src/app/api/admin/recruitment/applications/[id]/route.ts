import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminAuth } from "@/lib/recruitment/admin-auth";
import { getClientIp } from "@/lib/recruitment/crypto";
import {
  dispatchInterviewInviteEmail,
  dispatchNewApplicationEmails,
  dispatchStatusUpdateEmail,
} from "@/lib/recruitment/email-service";
import {
  addInternalNoteToApplication,
  addInterviewToApplication,
  deleteApplicationPermanently,
  getApplicationById,
  listEmailLogs,
  updateApplicationStatus,
  writeAuditLog,
} from "@/lib/recruitment/repository";
import { APPLICATION_STATUSES } from "@/types/recruitment";

const patchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("status"),
    status: z.enum(APPLICATION_STATUSES),
    note: z.string().trim().max(1000).optional(),
    notifyCandidate: z.boolean().optional().default(true),
  }),
  z.object({
    action: z.literal("interview"),
    scheduledAt: z.string().trim().min(4),
    timezone: z.string().trim().min(2),
    format: z.enum(["Video", "Phone", "In-person"]),
    meetingLinkOrLocation: z.string().trim().min(2),
    interviewerName: z.string().trim().min(2),
    notes: z.string().trim().max(1000).optional(),
    notifyCandidate: z.boolean().optional().default(true),
  }),
  z.object({
    action: z.literal("note"),
    note: z.string().trim().min(2).max(2000),
  }),
  z.object({
    action: z.literal("resend_application_email"),
  }),
]);

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminAuth(["super_admin", "recruiter", "reviewer"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const app = await getApplicationById(id);
  if (!app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  const emailLogs = await listEmailLogs(app.id);
  return NextResponse.json(
    {
      application: app,
      emailLogs: emailLogs.map((l) => ({ ...l, htmlBody: undefined })),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminAuth(["super_admin", "recruiter"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ip = getClientIp(req);

  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const input = parsed.data;

    if (input.action === "status") {
      const updated = await updateApplicationStatus({
        id,
        status: input.status,
        changedBy: auth.admin.email,
        note: input.note,
      });
      if (!updated) {
        return NextResponse.json({ error: "Application not found" }, { status: 404 });
      }

      let emailLog = null;
      if (input.notifyCandidate) {
        emailLog = await dispatchStatusUpdateEmail({
          app: updated,
          status: input.status,
          note: input.note,
          req,
        });
      }

      await writeAuditLog({
        actorEmail: auth.admin.email,
        actorRole: auth.admin.role,
        action: "status_updated",
        targetType: "application",
        targetId: updated.id,
        details: `Updated status to ${input.status}${input.note ? ` (${input.note})` : ""}`,
        ipAddress: ip,
      });

      return NextResponse.json({ application: updated, emailLog });
    }

    if (input.action === "interview") {
      const res = await addInterviewToApplication({
        id,
        interview: {
          scheduledAt: input.scheduledAt,
          timezone: input.timezone,
          format: input.format,
          meetingLinkOrLocation: input.meetingLinkOrLocation,
          interviewerName: input.interviewerName,
          notes: input.notes,
          notifiedCandidate: input.notifyCandidate,
          createdBy: auth.admin.email,
        },
      });
      if (!res) {
        return NextResponse.json({ error: "Application not found" }, { status: 404 });
      }

      let emailLog = null;
      if (input.notifyCandidate) {
        emailLog = await dispatchInterviewInviteEmail({
          app: res.application,
          interview: res.interview,
          req,
        });
      }

      await writeAuditLog({
        actorEmail: auth.admin.email,
        actorRole: auth.admin.role,
        action: "interview_scheduled",
        targetType: "application",
        targetId: res.application.id,
        details: `Scheduled ${input.format} interview on ${input.scheduledAt} (${input.timezone})`,
        ipAddress: ip,
      });

      return NextResponse.json({
        application: res.application,
        interview: res.interview,
        emailLog,
      });
    }

    if (input.action === "note") {
      const updated = await addInternalNoteToApplication({
        id,
        author: auth.admin.email,
        note: input.note,
      });
      if (!updated) {
        return NextResponse.json({ error: "Application not found" }, { status: 404 });
      }

      await writeAuditLog({
        actorEmail: auth.admin.email,
        actorRole: auth.admin.role,
        action: "internal_note_added",
        targetType: "application",
        targetId: updated.id,
        details: "Added internal evaluation note",
        ipAddress: ip,
      });

      return NextResponse.json({ application: updated });
    }

    if (input.action === "resend_application_email") {
      const app = await getApplicationById(id);
      if (!app) {
        return NextResponse.json({ error: "Application not found" }, { status: 404 });
      }
      const { teamLog, candidateLog } = await dispatchNewApplicationEmails(app, req);
      await writeAuditLog({
        actorEmail: auth.admin.email,
        actorRole: auth.admin.role,
        action: "application_email_resent",
        targetType: "email",
        targetId: app.id,
        details: `Resent application emails (Team: ${teamLog.status}, Candidate: ${candidateLog.status})`,
        ipAddress: ip,
      });
      return NextResponse.json({ teamLog, candidateLog });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminAuth(["super_admin"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ip = getClientIp(req);
  const existing = await getApplicationById(id);
  if (!existing) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  const deleted = await deleteApplicationPermanently(id);
  if (!deleted) {
    return NextResponse.json({ error: "Failed to delete application" }, { status: 500 });
  }

  await writeAuditLog({
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "candidate_data_deleted",
    targetType: "application",
    targetId: existing.id,
    details: `Permanently deleted candidate application ${existing.trackingId} (${existing.data.email}) and attachments`,
    ipAddress: ip,
  });

  return NextResponse.json({ deleted: true, id: existing.id });
}
