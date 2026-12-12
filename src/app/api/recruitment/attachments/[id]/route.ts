import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/recruitment/admin-auth";
import { verifyAttachmentToken } from "@/lib/recruitment/crypto";
import { getAttachmentWithBuffer, writeAuditLog } from "@/lib/recruitment/repository";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  const disposition = searchParams.get("download") === "1" ? "attachment" : "inline";

  const admin = await getCurrentAdminSession();
  const hasValidToken = token ? verifyAttachmentToken(token, id) : false;

  if (!admin && !hasValidToken) {
    return NextResponse.json(
      { error: "Unauthorized access to candidate document." },
      { status: 401 }
    );
  }

  const found = await getAttachmentWithBuffer(id);
  if (!found) {
    return NextResponse.json(
      { error: "Attachment not found." },
      { status: 404 }
    );
  }

  if (admin) {
    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "attachment_viewed",
      targetType: "attachment",
      targetId: id,
      details: `${disposition === "attachment" ? "Downloaded" : "Viewed"} ${found.meta.originalName}`,
    });
  }

  return new NextResponse(new Uint8Array(found.buffer), {
    status: 200,
    headers: {
      "Content-Type": found.meta.mimeType,
      "Content-Disposition": `${disposition}; filename="${found.meta.originalName}"`,
      "Content-Length": String(found.buffer.length),
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
      "Cache-Control": "private, no-store",
    },
  });
}
