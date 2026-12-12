import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/recruitment/admin-auth";
import { getClientIp } from "@/lib/recruitment/crypto";
import { retryEmailLogDelivery } from "@/lib/recruitment/email-service";
import {
  getApplicationById,
  getEmailLogById,
  listEmailLogs,
  writeAuditLog,
} from "@/lib/recruitment/repository";

export async function POST(req: Request) {
  const auth = await requireAdminAuth(["super_admin", "recruiter"]);
  if (!auth.ok) return auth.response;

  const ip = getClientIp(req);

  try {
    const body = await req.json();
    const logId = body.logId ? String(body.logId) : "";

    if (logId) {
      const existing = await getEmailLogById(logId);
      if (!existing) {
        return NextResponse.json({ error: "Email log not found" }, { status: 404 });
      }
      const app =
        existing.applicationId && existing.applicationId !== "draft"
          ? await getApplicationById(existing.applicationId)
          : null;
      const updated = await retryEmailLogDelivery(logId, app, req);

      await writeAuditLog({
        actorEmail: auth.admin.email,
        actorRole: auth.admin.role,
        action: "email_retry",
        targetType: "email",
        targetId: logId,
        details: `Retried email to ${existing.recipientEmail}: ${updated?.status || "unknown"}`,
        ipAddress: ip,
      });

      return NextResponse.json({
        log: updated ? { ...updated, htmlBody: undefined } : null,
      });
    }

    // Retry all failed logs
    const logs = await listEmailLogs();
    const failed = logs.filter((l) => l.status === "failed");
    const results = [];
    for (const l of failed) {
      const app =
        l.applicationId && l.applicationId !== "draft"
          ? await getApplicationById(l.applicationId)
          : null;
      const updated = await retryEmailLogDelivery(l.id, app, req);
      if (updated) results.push({ ...updated, htmlBody: undefined });
    }

    await writeAuditLog({
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "email_retry_batch",
      targetType: "email",
      targetId: "batch",
      details: `Retried ${results.length} failed email logs`,
      ipAddress: ip,
    });

    return NextResponse.json({ retriedCount: results.length, results });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Retry failed" },
      { status: 500 }
    );
  }
}
