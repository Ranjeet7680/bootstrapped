import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/recruitment/admin-auth";
import { getEffectivePosition } from "@/lib/recruitment/email-templates";
import {
  listApplications,
  listAuditLogs,
  listEmailLogs,
} from "@/lib/recruitment/repository";

export async function GET(req: Request) {
  const auth = await requireAdminAuth(["super_admin", "recruiter", "reviewer"]);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(req.url);
  const filters = {
    status: searchParams.get("status") || undefined,
    position: searchParams.get("position") || undefined,
    employmentType: searchParams.get("employmentType") || undefined,
    workMode: searchParams.get("workMode") || undefined,
    experienceLevel: searchParams.get("experienceLevel") || undefined,
    skill: searchParams.get("skill") || undefined,
    search: searchParams.get("search") || undefined,
    dateFrom: searchParams.get("dateFrom") || undefined,
    dateTo: searchParams.get("dateTo") || undefined,
  };

  const [allApps, filteredApps, emailLogs, auditLogs] = await Promise.all([
    listApplications(),
    listApplications(filters),
    listEmailLogs(),
    listAuditLogs(80),
  ]);

  const counts = {
    total: allApps.length,
    new: allApps.filter((a) => a.status === "new").length,
    under_review: allApps.filter((a) => a.status === "under_review").length,
    shortlisted: allApps.filter((a) => a.status === "shortlisted").length,
    interview_scheduled: allApps.filter((a) => a.status === "interview_scheduled").length,
    selected: allApps.filter((a) => a.status === "selected").length,
    rejected: allApps.filter((a) => a.status === "rejected").length,
    withdrawn: allApps.filter((a) => a.status === "withdrawn").length,
  };

  // Analytics calculations
  const byPositionMap = new Map<string, number>();
  const byWorkModeMap = new Map<string, number>();
  const byExpMap = new Map<string, number>();
  const skillFreqMap = new Map<string, number>();
  const dailyMap = new Map<string, number>();

  for (const app of allApps) {
    const pos = getEffectivePosition(app.data);
    byPositionMap.set(pos, (byPositionMap.get(pos) || 0) + 1);
    byWorkModeMap.set(
      app.data.workMode,
      (byWorkModeMap.get(app.data.workMode) || 0) + 1
    );
    byExpMap.set(
      app.data.experienceLevel,
      (byExpMap.get(app.data.experienceLevel) || 0) + 1
    );

    const uniqueSkills = new Set([
      ...app.data.primarySkills,
      ...app.data.programmingLanguages,
      ...app.data.frameworksAndTech,
      ...app.data.databases,
      ...app.data.aiAndCloudTools,
    ]);
    for (const sk of uniqueSkills) {
      skillFreqMap.set(sk, (skillFreqMap.get(sk) || 0) + 1);
    }

    const day = app.createdAt.slice(0, 10);
    dailyMap.set(day, (dailyMap.get(day) || 0) + 1);
  }

  const analytics = {
    byPosition: Array.from(byPositionMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    byWorkMode: Array.from(byWorkModeMap.entries()).map(([name, count]) => ({
      name,
      count,
    })),
    byExperience: Array.from(byExpMap.entries()).map(([name, count]) => ({
      name,
      count,
    })),
    topSkills: Array.from(skillFreqMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12),
    dailyTrend: Array.from(dailyMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14),
    expiringCount: allApps.filter(
      (a) => new Date(a.retentionExpiresAt).getTime() <= Date.now()
    ).length,
  };

  return NextResponse.json(
    {
      admin: auth.admin,
      counts,
      analytics,
      applications: filteredApps,
      emailLogs: emailLogs.map((l) => ({ ...l, htmlBody: undefined })),
      auditLogs,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
