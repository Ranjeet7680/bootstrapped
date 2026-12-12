import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/recruitment/admin-auth";
import { getClientIp } from "@/lib/recruitment/crypto";
import {
  purgeExpiredApplications,
  writeAuditLog,
} from "@/lib/recruitment/repository";

export async function POST(req: Request) {
  const auth = await requireAdminAuth(["super_admin"]);
  if (!auth.ok) return auth.response;

  const ip = getClientIp(req);
  const purgedCount = await purgeExpiredApplications();

  await writeAuditLog({
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "retention_purge",
    targetType: "retention",
    targetId: "expired",
    details: `Purged ${purgedCount} retention-expired candidate applications`,
    ipAddress: ip,
  });

  return NextResponse.json({ purgedCount });
}
