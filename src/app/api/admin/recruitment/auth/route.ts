import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  getCurrentAdminSession,
  getRoleForEmail,
  verifyAdminPasswordCredentials,
  verifyFirebaseAdminIdToken,
} from "@/lib/recruitment/admin-auth";
import { getClientIp } from "@/lib/recruitment/crypto";
import { checkRateLimit } from "@/lib/recruitment/rate-limit";
import { writeAuditLog } from "@/lib/recruitment/repository";

export async function GET() {
  const admin = await getCurrentAdminSession();
  if (!admin) {
    return NextResponse.json({ authenticated: false, admin: null });
  }
  return NextResponse.json(
    { authenticated: true, admin },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`admin_login:${ip}`, 15, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    const body = await req.json();
    const mode = body.mode === "firebase" ? "firebase" : "password";

    let email = "";
    let name = "";
    let role = getRoleForEmail("reviewer");

    if (mode === "firebase") {
      const verified = await verifyFirebaseAdminIdToken(String(body.idToken || ""));
      if (!verified.ok || !verified.email || !verified.role) {
        await writeAuditLog({
          actorEmail: "unknown",
          actorRole: "system",
          action: "admin_login_failed",
          targetType: "auth",
          targetId: "firebase",
          details: verified.error || "Firebase admin login rejected",
          ipAddress: ip,
        });
        return NextResponse.json(
          { error: verified.error || "Unauthorized Firebase account." },
          { status: 401 }
        );
      }
      email = verified.email;
      name = verified.name || email;
      role = verified.role;
    } else {
      const rawEmail = String(body.email || "");
      const rawPassword = String(body.password || "");
      const verified = verifyAdminPasswordCredentials(rawEmail, rawPassword);
      if (!verified.ok || !verified.role) {
        await writeAuditLog({
          actorEmail: rawEmail || "unknown",
          actorRole: "system",
          action: "admin_login_failed",
          targetType: "auth",
          targetId: "password",
          details: verified.error || "Invalid password credentials",
          ipAddress: ip,
        });
        return NextResponse.json(
          { error: verified.error || "Invalid credentials." },
          { status: 401 }
        );
      }
      email = rawEmail.trim().toLowerCase();
      name = email.split("@")[0];
      role = verified.role;
    }

    const token = createAdminSessionToken({
      email,
      name,
      role,
      provider: mode,
    });

    await writeAuditLog({
      actorEmail: email,
      actorRole: role,
      action: "admin_login_success",
      targetType: "auth",
      targetId: mode,
      details: `Signed in via ${mode} with role ${role}`,
      ipAddress: ip,
    });

    const res = NextResponse.json({
      authenticated: true,
      admin: { email, name, role, provider: mode },
    });

    res.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Authentication request failed." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  const admin = await getCurrentAdminSession();
  const ip = getClientIp(req);
  if (admin) {
    await writeAuditLog({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "admin_logout",
      targetType: "auth",
      targetId: admin.provider,
      details: "Administrator signed out",
      ipAddress: ip,
    });
  }

  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
