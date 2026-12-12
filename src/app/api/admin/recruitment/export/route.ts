import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/recruitment/admin-auth";
import { getClientIp } from "@/lib/recruitment/crypto";
import { getEffectivePosition } from "@/lib/recruitment/email-templates";
import { listApplications, writeAuditLog } from "@/lib/recruitment/repository";

function csvCell(val: unknown): string {
  const s = String(val ?? "").replace(/\r?\n/g, " ");
  // Prevent CSV formula injection in spreadsheet tools
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const auth = await requireAdminAuth(["super_admin", "recruiter"]);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(req.url);
  const apps = await listApplications({
    status: searchParams.get("status") || undefined,
    position: searchParams.get("position") || undefined,
    employmentType: searchParams.get("employmentType") || undefined,
    workMode: searchParams.get("workMode") || undefined,
    experienceLevel: searchParams.get("experienceLevel") || undefined,
    skill: searchParams.get("skill") || undefined,
    search: searchParams.get("search") || undefined,
  });

  const headers = [
    "Tracking ID",
    "Submitted At",
    "Status",
    "Full Name",
    "Email",
    "Mobile",
    "Position",
    "Employment Type",
    "Work Mode",
    "Location",
    "Preferred Location",
    "Experience Level",
    "Total Experience",
    "Primary Skills",
    "Strongest Skill",
    "Earliest Joining",
    "Notice Period",
    "Expected Compensation",
    "LinkedIn",
    "Portfolio",
  ];

  const rows = apps.map((app) => {
    const d = app.data;
    return [
      app.trackingId,
      app.createdAt,
      app.status,
      d.fullName,
      d.email,
      `${d.countryCode} ${d.mobileNumber}`,
      getEffectivePosition(d),
      d.employmentType,
      d.workMode,
      `${d.city}, ${d.state}, ${d.country}`,
      d.preferredWorkLocation,
      d.experienceLevel,
      d.totalExperience || "Fresher",
      d.primarySkills.join("; "),
      d.strongestSkill,
      d.earliestJoiningDate,
      d.noticePeriod,
      d.expectedCompensationAmount
        ? `${d.expectedCompensationCurrency || ""} ${d.expectedCompensationAmount} (${d.expectedCompensationPeriod || "Annual"})`
        : "Not disclosed",
      d.linkedinUrl || "",
      d.portfolioUrl || "",
    ]
      .map(csvCell)
      .join(",");
  });

  const csvContent = [headers.map(csvCell).join(","), ...rows].join("\r\n");

  await writeAuditLog({
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "csv_exported",
    targetType: "application",
    targetId: "export",
    details: `Exported ${apps.length} applications to CSV`,
    ipAddress: getClientIp(req),
  });

  const today = new Date().toISOString().slice(0, 10);
  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="recruitment-applications-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
