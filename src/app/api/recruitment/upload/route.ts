import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/recruitment/crypto";
import { scanAndValidateFile } from "@/lib/recruitment/file-security";
import { checkRateLimit } from "@/lib/recruitment/rate-limit";
import { saveAttachment, writeAuditLog } from "@/lib/recruitment/repository";
import type { UploadedAttachmentMeta } from "@/types/recruitment";

const ALLOWED_KINDS = new Set<UploadedAttachmentMeta["kind"]>([
  "resume",
  "cover_letter",
  "certificate",
  "supporting",
]);

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`upload:${ip}`, 25, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit exceeded. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const kindRaw = String(formData.get("kind") || "supporting");
    const kind = (
      ALLOWED_KINDS.has(kindRaw as UploadedAttachmentMeta["kind"])
        ? kindRaw
        : "supporting"
    ) as UploadedAttachmentMeta["kind"];

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided in upload payload." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const scan = scanAndValidateFile(buffer, file.name, file.type);

    if (!scan.allowed) {
      await writeAuditLog({
        actorEmail: "candidate",
        actorRole: "candidate",
        action: "attachment_rejected",
        targetType: "attachment",
        targetId: scan.sha256.slice(0, 16),
        details: `Rejected upload (${scan.sanitizedName}): ${scan.scanSummary}`,
        ipAddress: ip,
      });

      return NextResponse.json(
        {
          error: scan.scanSummary,
          scanStatus: scan.scanStatus,
        },
        { status: 422 }
      );
    }

    const saved = await saveAttachment({
      kind,
      originalName: scan.sanitizedName,
      mimeType: scan.detectedType,
      sizeBytes: buffer.length,
      sha256: scan.sha256,
      scanStatus: scan.scanStatus,
      scanSummary: scan.scanSummary,
      buffer,
    });

    await writeAuditLog({
      actorEmail: "candidate",
      actorRole: "candidate",
      action: "attachment_uploaded",
      targetType: "attachment",
      targetId: saved.id,
      details: `Uploaded ${saved.kind}: ${saved.originalName} (${saved.sizeBytes} bytes) - ${saved.scanSummary}`,
      ipAddress: ip,
    });

    return NextResponse.json({ attachment: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to process uploaded file.",
      },
      { status: 500 }
    );
  }
}
