import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/recruitment/crypto";
import { getEffectivePosition } from "@/lib/recruitment/email-templates";
import { checkRateLimit } from "@/lib/recruitment/rate-limit";
import { getApplicationById } from "@/lib/recruitment/repository";

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`track:${ip}`, 20, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many tracking requests. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  const { searchParams } = new URL(req.url);
  const trackingId = (searchParams.get("trackingId") || "").trim();
  const email = (searchParams.get("email") || "").trim().toLowerCase();

  if (!trackingId || !email) {
    return NextResponse.json(
      { error: "Both Tracking ID and Email Address are required to view application status." },
      { status: 400 }
    );
  }

  const app = await getApplicationById(trackingId);
  if (!app || app.data.email.toLowerCase() !== email) {
    return NextResponse.json(
      { error: "No matching application found for that Tracking ID and Email." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      trackingId: app.trackingId,
      status: app.status,
      position: getEffectivePosition(app.data),
      employmentType: app.data.employmentType,
      submittedAt: app.createdAt,
      updatedAt: app.updatedAt,
      statusHistory: app.statusHistory.map((s) => ({
        status: s.status,
        changedAt: s.changedAt,
        note: s.note,
      })),
      interviews: app.interviews.map((i) => ({
        scheduledAt: i.scheduledAt,
        timezone: i.timezone,
        format: i.format,
        meetingLinkOrLocation: i.meetingLinkOrLocation,
        interviewerName: i.interviewerName,
      })),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
