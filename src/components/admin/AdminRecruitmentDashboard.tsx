"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button3D } from "@/components/ui/Button3D";
import {
  STATUS_META,
} from "@/lib/recruitment/constants";
import type {
  AdminRole,
  ApplicationStatus,
  AuditLogRecord,
  EmailDeliveryLogRecord,
  StoredApplicationRecord,
} from "@/types/recruitment";
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  RECRUITMENT_POSITIONS,
  WORK_MODES,
} from "@/types/recruitment";

interface AdminInfo {
  email: string;
  name: string;
  role: AdminRole;
  provider: string;
}

interface DashboardResponse {
  admin: AdminInfo;
  counts: Record<string, number>;
  analytics: {
    byPosition: Array<{ name: string; count: number }>;
    byWorkMode: Array<{ name: string; count: number }>;
    byExperience: Array<{ name: string; count: number }>;
    topSkills: Array<{ name: string; count: number }>;
    dailyTrend: Array<{ date: string; count: number }>;
    expiringCount: number;
  };
  applications: StoredApplicationRecord[];
  emailLogs: EmailDeliveryLogRecord[];
  auditLogs: AuditLogRecord[];
}

export function AdminRecruitmentDashboard() {
  const [authLoading, setAuthLoading] = useState(true);
  const [admin, setAdmin] = useState<AdminInfo | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  const [tab, setTab] = useState<"candidates" | "analytics" | "emails" | "audit">(
    "candidates"
  );
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [positionFilter, setPositionFilter] = useState("all");
  const [employmentFilter, setEmploymentFilter] = useState("all");
  const [workModeFilter, setWorkModeFilter] = useState("all");
  const [expFilter, setExpFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Selected candidate drawer & Resume viewer
  const [selectedApp, setSelectedApp] = useState<StoredApplicationRecord | null>(
    null
  );
  const [resumePreviewDoc, setResumePreviewDoc] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Status update & interview form state
  const [newStatus, setNewStatus] = useState<ApplicationStatus>("under_review");
  const [statusNote, setStatusNote] = useState("");
  const [notifyCandidate, setNotifyCandidate] = useState(true);
  const [intDateTime, setIntDateTime] = useState("");
  const [intTimezone, setIntTimezone] = useState("IST (UTC+05:30)");
  const [intFormat, setIntFormat] = useState<"Video" | "Phone" | "In-person">(
    "Video"
  );
  const [intLocation, setIntLocation] = useState("");
  const [intInterviewer, setIntInterviewer] = useState("");
  const [intNotes, setIntNotes] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [savingAction, setSavingAction] = useState(false);

  const checkSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/recruitment/auth", {
        cache: "no-store",
      });
      const json = await res.json();
      setAdmin(json.authenticated ? json.admin : null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const fetchDashboard = useCallback(async () => {
    if (!admin) return;
    setLoadingData(true);
    try {
      const url = new URL(
        "/api/admin/recruitment/applications",
        window.location.origin
      );
      if (statusFilter !== "all") url.searchParams.set("status", statusFilter);
      if (positionFilter !== "all")
        url.searchParams.set("position", positionFilter);
      if (employmentFilter !== "all")
        url.searchParams.set("employmentType", employmentFilter);
      if (workModeFilter !== "all")
        url.searchParams.set("workMode", workModeFilter);
      if (expFilter !== "all")
        url.searchParams.set("experienceLevel", expFilter);
      if (skillFilter.trim()) url.searchParams.set("skill", skillFilter.trim());
      if (search.trim()) url.searchParams.set("search", search.trim());
      if (dateFrom) url.searchParams.set("dateFrom", dateFrom);
      if (dateTo) url.searchParams.set("dateTo", dateTo);

      const res = await fetch(url.toString(), { cache: "no-store" });
      if (res.status === 401) {
        setAdmin(null);
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as DashboardResponse;
        setData(json);
        if (selectedApp) {
          const refreshed = json.applications.find((a) => a.id === selectedApp.id);
          if (refreshed) setSelectedApp(refreshed);
        }
      }
    } finally {
      setLoadingData(false);
    }
  }, [
    admin,
    dateFrom,
    dateTo,
    employmentFilter,
    expFilter,
    positionFilter,
    search,
    selectedApp,
    skillFilter,
    statusFilter,
    workModeFilter,
  ]);

  useEffect(() => {
    if (admin) {
      fetchDashboard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [admin]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    try {
      const res = await fetch("/api/admin/recruitment/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "password",
          email: loginEmail,
          password: loginPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "Sign-in failed.");
        return;
      }
      setAdmin(json.admin);
      setLoginPassword("");
    } catch {
      setLoginError("Network error during login.");
    } finally {
      setLoginBusy(false);
    }
  };

  const handleFirebaseGoogleLogin = async () => {
    setLoginError(null);
    setLoginBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const idToken = await cred.user.getIdToken();
      const res = await fetch("/api/admin/recruitment/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "firebase", idToken }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "Google account is not authorized.");
        return;
      }
      setAdmin(json.admin);
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Google Sign-In cancelled or failed."
      );
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/recruitment/auth", { method: "DELETE" });
    setAdmin(null);
    setData(null);
    setSelectedApp(null);
  };

  const handleStatusUpdate = async () => {
    if (!selectedApp) return;
    setSavingAction(true);
    try {
      const res = await fetch(
        `/api/admin/recruitment/applications/${selectedApp.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "status",
            status: newStatus,
            note: statusNote,
            notifyCandidate,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        setActionBanner(json.error || "Failed to update status.");
        return;
      }
      setSelectedApp(json.application);
      setStatusNote("");
      setActionBanner(
        `Status updated to ${STATUS_META[newStatus]?.label || newStatus}.`
      );
      fetchDashboard();
    } finally {
      setSavingAction(false);
    }
  };

  const handleScheduleInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;
    setSavingAction(true);
    try {
      const res = await fetch(
        `/api/admin/recruitment/applications/${selectedApp.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "interview",
            scheduledAt: intDateTime,
            timezone: intTimezone,
            format: intFormat,
            meetingLinkOrLocation: intLocation,
            interviewerName: intInterviewer,
            notes: intNotes,
            notifyCandidate: true,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) {
        setActionBanner(json.error || "Failed to schedule interview.");
        return;
      }
      setSelectedApp(json.application);
      setIntDateTime("");
      setIntLocation("");
      setIntNotes("");
      setActionBanner("Interview scheduled and candidate notification processed.");
      fetchDashboard();
    } finally {
      setSavingAction(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !internalNote.trim()) return;
    setSavingAction(true);
    try {
      const res = await fetch(
        `/api/admin/recruitment/applications/${selectedApp.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "note", note: internalNote }),
        }
      );
      const json = await res.json();
      if (res.ok) {
        setSelectedApp(json.application);
        setInternalNote("");
        fetchDashboard();
      }
    } finally {
      setSavingAction(false);
    }
  };

  const handleResendAppEmail = async (appId: string) => {
    setSavingAction(true);
    try {
      const res = await fetch(`/api/admin/recruitment/applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend_application_email" }),
      });
      const json = await res.json();
      if (res.ok) {
        setActionBanner(
          `Resend triggered (Team: ${json.teamLog?.status}, Candidate: ${json.candidateLog?.status})`
        );
        fetchDashboard();
      }
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteCandidate = async (app: StoredApplicationRecord) => {
    if (
      !window.confirm(
        `Permanently delete ${app.data.fullName} (${app.trackingId}) and all uploaded documents? This cannot be undone.`
      )
    ) {
      return;
    }
    setSavingAction(true);
    try {
      const res = await fetch(`/api/admin/recruitment/applications/${app.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        setActionBanner(json.error || "Delete failed.");
        return;
      }
      setSelectedApp(null);
      setActionBanner(`Permanently deleted ${app.trackingId}.`);
      fetchDashboard();
    } finally {
      setSavingAction(false);
    }
  };

  const handleRetryEmail = async (logId?: string) => {
    setSavingAction(true);
    try {
      const res = await fetch("/api/admin/recruitment/emails/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logId ? { logId } : {}),
      });
      const json = await res.json();
      if (res.ok) {
        setActionBanner(
          logId
            ? `Email retry status: ${json.log?.status}`
            : `Retried ${json.retriedCount} failed emails.`
        );
        fetchDashboard();
      }
    } finally {
      setSavingAction(false);
    }
  };

  const handleRetentionPurge = async () => {
    if (
      !window.confirm(
        "Purge all candidate applications whose data retention window has expired?"
      )
    ) {
      return;
    }
    setSavingAction(true);
    try {
      const res = await fetch("/api/admin/recruitment/retention", {
        method: "POST",
      });
      const json = await res.json();
      if (res.ok) {
        setActionBanner(`Purged ${json.purgedCount} expired applications.`);
        fetchDashboard();
      }
    } finally {
      setSavingAction(false);
    }
  };

  const exportCsvUrl = () => {
    const url = new URL(
      "/api/admin/recruitment/export",
      window.location.origin
    );
    if (statusFilter !== "all") url.searchParams.set("status", statusFilter);
    if (positionFilter !== "all") url.searchParams.set("position", positionFilter);
    if (employmentFilter !== "all")
      url.searchParams.set("employmentType", employmentFilter);
    if (workModeFilter !== "all") url.searchParams.set("workMode", workModeFilter);
    if (expFilter !== "all") url.searchParams.set("experienceLevel", expFilter);
    if (skillFilter.trim()) url.searchParams.set("skill", skillFilter.trim());
    if (search.trim()) url.searchParams.set("search", search.trim());
    return url.toString();
  };

  if (authLoading) {
    return (
      <main className="min-h-screen pt-28 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary-start animate-spin" />
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="min-h-screen pt-28 pb-16 px-4 flex items-center justify-center relative z-10">
        <GlassCard enableTilt={false} className="w-full max-w-md p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-primary-start/15 text-primary-start dark:text-accent flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">
              Recruitment Admin Portal
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Protected by Role-Based Access Control (RBAC). Sign in with authorized
              administrator credentials.
            </p>
          </div>

          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@company.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 text-sm text-slate-900 dark:text-white outline-none focus:border-primary-start"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 text-sm text-slate-900 dark:text-white outline-none focus:border-primary-start"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <Button3D
              type="submit"
              variant="primary"
              disabled={loginBusy}
              className="w-full"
            >
              {loginBusy ? "Authenticating..." : "Sign In with Credentials"}
            </Button3D>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="px-2 bg-white dark:bg-slate-900 text-slate-500">
                Or verified SSO
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={loginBusy}
            onClick={handleFirebaseGoogleLogin}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors"
          >
            <Shield className="w-4 h-4 text-primary-start dark:text-accent" />
            Sign In with Authorized Google Account
          </button>
        </GlassCard>
      </main>
    );
  }

  const counts = data?.counts || {};
  const canEdit = admin.role === "super_admin" || admin.role === "recruiter";
  const canDelete = admin.role === "super_admin";

  return (
    <main className="min-h-screen pt-24 pb-20 px-4 sm:px-6 relative z-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary-start/10 text-primary-start dark:text-accent border border-primary-start/25 mb-2">
              <Shield className="w-3.5 h-3.5" /> Role: {admin.role} • {admin.email}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold font-heading text-slate-900 dark:text-white">
              Recruitment Command Center
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={fetchDashboard}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 hover:border-primary-start transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`}
              />
              Refresh
            </button>

            {canEdit && (
              <a
                href={exportCsvUrl()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </a>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 hover:bg-rose-500/20 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {actionBanner && (
          <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-700 dark:text-indigo-200 text-xs sm:text-sm flex items-center justify-between gap-2">
            <span>{actionBanner}</span>
            <button type="button" onClick={() => setActionBanner(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 6 KPI Stat Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            { label: "Total Applications", val: counts.total ?? 0, tone: "text-slate-900 dark:text-white" },
            { label: "New Applications", val: counts.new ?? 0, tone: "text-blue-600 dark:text-blue-400" },
            { label: "Shortlisted", val: counts.shortlisted ?? 0, tone: "text-amber-600 dark:text-amber-400" },
            { label: "Interview Scheduled", val: counts.interview_scheduled ?? 0, tone: "text-purple-600 dark:text-purple-400" },
            { label: "Selected", val: counts.selected ?? 0, tone: "text-emerald-600 dark:text-emerald-400" },
            { label: "Rejected", val: counts.rejected ?? 0, tone: "text-rose-600 dark:text-rose-400" },
          ].map((card) => (
            <GlassCard key={card.label} enableTilt={false} className="p-4">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {card.label}
              </div>
              <div className={`text-2xl sm:text-3xl font-extrabold mt-1 ${card.tone}`}>
                {card.val}
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
          {[
            { id: "candidates", label: "Candidates & Profiles", icon: Users },
            { id: "analytics", label: "Application Analytics", icon: BarChart3 },
            { id: "emails", label: "Email Delivery Logs", icon: Mail },
            { id: "audit", label: "Audit & Data Retention", icon: ShieldAlert },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  tab === t.id
                    ? "bg-primary-start text-white shadow-md"
                    : "bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-primary-start/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: CANDIDATES */}
        {tab === "candidates" && (
          <div className="space-y-5">
            {/* Search & Advanced Filters */}
            <GlassCard enableTilt={false} className="p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5" /> Search & Advanced Filters
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSkillFilter("");
                    setStatusFilter("all");
                    setPositionFilter("all");
                    setEmploymentFilter("all");
                    setWorkModeFilter("all");
                    setExpFilter("all");
                    setDateFrom("");
                    setDateTo("");
                  }}
                  className="text-xs font-semibold text-primary-start dark:text-accent hover:underline"
                >
                  Reset Filters
                </button>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, email, ID, city..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm outline-none"
                  />
                </div>

                <input
                  type="text"
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  placeholder="Skills filter (e.g., Python, React)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm outline-none"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm outline-none"
                >
                  <option value="all">All Statuses</option>
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_META[s]?.label || s}
                    </option>
                  ))}
                </select>

                <select
                  value={positionFilter}
                  onChange={(e) => setPositionFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm outline-none"
                >
                  <option value="all">All Positions</option>
                  {RECRUITMENT_POSITIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>

                <select
                  value={employmentFilter}
                  onChange={(e) => setEmploymentFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm outline-none"
                >
                  <option value="all">All Employment Types</option>
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>

                <select
                  value={workModeFilter}
                  onChange={(e) => setWorkModeFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm outline-none"
                >
                  <option value="all">All Work Modes</option>
                  {WORK_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <select
                  value={expFilter}
                  onChange={(e) => setExpFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm outline-none"
                >
                  <option value="all">All Experience Levels</option>
                  <option value="Fresher">Fresher</option>
                  <option value="Experienced">Experienced</option>
                </select>

                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    aria-label="From date"
                    className="w-1/2 px-2 py-2 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white dark:bg-slate-900 text-xs outline-none"
                  />
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    aria-label="To date"
                    className="w-1/2 px-2 py-2 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white dark:bg-slate-900 text-xs outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button3D type="button" variant="primary" onClick={fetchDashboard}>
                  Apply Filters
                </Button3D>
              </div>
            </GlassCard>

            {/* Candidate Table */}
            <GlassCard enableTilt={false} className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-slate-950/60 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-4">Candidate</th>
                      <th className="py-3.5 px-4">Role & Type</th>
                      <th className="py-3.5 px-4">Location / Mode</th>
                      <th className="py-3.5 px-4">Top Skills</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Applied</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/10 text-xs sm:text-sm">
                    {!data?.applications.length ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-10 text-center text-slate-500 dark:text-slate-400"
                        >
                          No applications match the active filters yet.
                        </td>
                      </tr>
                    ) : (
                      data.applications.map((app) => {
                        const d = app.data;
                        const roleName =
                          d.position === "Other" && d.otherPositionTitle
                            ? d.otherPositionTitle
                            : d.position;
                        return (
                          <tr
                            key={app.id}
                            className="hover:bg-slate-50/70 dark:hover:bg-white/5 transition-colors"
                          >
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-slate-900 dark:text-white">
                                {d.fullName}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {d.email}
                              </div>
                              <div className="text-[11px] font-mono text-primary-start dark:text-accent">
                                {app.trackingId}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-slate-800 dark:text-slate-100">
                                {roleName}
                              </div>
                              <div className="text-xs text-slate-500">
                                {d.employmentType} • {d.experienceLevel}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div>
                                {d.city}, {d.country}
                              </div>
                              <div className="text-xs text-slate-500">{d.workMode}</div>
                            </td>
                            <td className="py-3.5 px-4 max-w-[220px]">
                              <div className="flex flex-wrap gap-1">
                                {[...d.primarySkills, ...d.programmingLanguages]
                                  .slice(0, 4)
                                  .map((sk) => (
                                    <span
                                      key={sk}
                                      className="px-2 py-0.5 rounded-md text-[11px] bg-primary-start/10 text-primary-start dark:text-accent"
                                    >
                                      {sk}
                                    </span>
                                  ))}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                                  STATUS_META[app.status]?.badgeClass || ""
                                }`}
                              >
                                {STATUS_META[app.status]?.label || app.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                              {new Date(app.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedApp(app);
                                  setNewStatus(app.status);
                                  setResumePreviewDoc(null);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-primary-start text-white hover:opacity-90"
                              >
                                <Eye className="w-3.5 h-3.5" /> View
                              </button>
                              {d.resumeAttachmentId && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setResumePreviewDoc({
                                      id: d.resumeAttachmentId,
                                      name: d.resumeFileName || "Resume",
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 dark:border-white/15 hover:border-primary-start"
                                >
                                  <FileText className="w-3.5 h-3.5" /> Resume
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </div>
        )}

        {/* TAB 2: ANALYTICS */}
        {tab === "analytics" && data && (
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: "Applications by Position", items: data.analytics.byPosition },
              { title: "Top Candidate Skills", items: data.analytics.topSkills },
              { title: "Work Mode Preferences", items: data.analytics.byWorkMode },
              { title: "Experience Breakdown", items: data.analytics.byExperience },
            ].map((panel) => {
              const max = Math.max(1, ...panel.items.map((i) => i.count));
              return (
                <GlassCard key={panel.title} enableTilt={false} className="p-5 space-y-4">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {panel.title}
                  </h3>
                  {panel.items.length === 0 ? (
                    <p className="text-xs text-slate-500">No data recorded yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {panel.items.map((item) => (
                        <div key={item.name} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-700 dark:text-slate-200 truncate">
                              {item.name}
                            </span>
                            <span className="text-primary-start dark:text-accent">
                              {item.count}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-500"
                              style={{ width: `${Math.round((item.count / max) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </GlassCard>
              );
            })}

            <GlassCard enableTilt={false} className="md:col-span-2 p-5 space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Daily Submission Trend (Last 14 Active Days)
              </h3>
              {data.analytics.dailyTrend.length === 0 ? (
                <p className="text-xs text-slate-500">No submissions yet.</p>
              ) : (
                <div className="flex items-end gap-3 h-40 pt-4 overflow-x-auto">
                  {data.analytics.dailyTrend.map((d) => {
                    const max = Math.max(
                      1,
                      ...data.analytics.dailyTrend.map((x) => x.count)
                    );
                    const pct = Math.max(12, Math.round((d.count / max) * 100));
                    return (
                      <div
                        key={d.date}
                        className="flex flex-col items-center justify-end gap-1.5 min-w-[54px] h-full"
                      >
                        <span className="text-xs font-bold text-primary-start dark:text-accent">
                          {d.count}
                        </span>
                        <div
                          className="w-8 rounded-t-lg bg-gradient-to-t from-blue-600 to-cyan-400"
                          style={{ height: `${pct}%` }}
                        />
                        <span className="text-[10px] text-slate-500">
                          {d.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </GlassCard>
          </div>
        )}

        {/* TAB 3: EMAIL LOGS */}
        {tab === "emails" && data && (
          <GlassCard enableTilt={false} className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Automated Email Delivery Logs
                </h3>
                <p className="text-xs text-slate-500">
                  Tracks recruitment team notifications, candidate confirmations,
                  interview invites, and retries.
                </p>
              </div>
              {canEdit && (
                <Button3D
                  type="button"
                  variant="primary"
                  disabled={savingAction}
                  onClick={() => handleRetryEmail()}
                >
                  <RefreshCw className="w-4 h-4" /> Retry All Failed
                </Button3D>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 text-xs uppercase text-slate-500">
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Recipient</th>
                    <th className="py-3 px-3">Subject</th>
                    <th className="py-3 px-3">Provider</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Attempts</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                  {data.emailLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        No email delivery logs yet.
                      </td>
                    </tr>
                  ) : (
                    data.emailLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 px-3 font-semibold">{log.recipientType}</td>
                        <td className="py-3 px-3">{log.recipientEmail}</td>
                        <td className="py-3 px-3 max-w-xs truncate">{log.subject}</td>
                        <td className="py-3 px-3">{log.provider}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              log.status === "sent"
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                                : "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                            }`}
                          >
                            {log.status}
                          </span>
                          {log.lastError && (
                            <div className="text-[11px] text-rose-500 mt-0.5 max-w-xs truncate">
                              {log.lastError}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3">{log.attempts}</td>
                        <td className="py-3 px-3 text-right">
                          {canEdit && log.status !== "sent" && (
                            <button
                              type="button"
                              disabled={savingAction}
                              onClick={() => handleRetryEmail(log.id)}
                              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-primary-start text-white"
                            >
                              Retry
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </GlassCard>
        )}

        {/* TAB 4: AUDIT & RETENTION */}
        {tab === "audit" && data && (
          <div className="space-y-5">
            <GlassCard enableTilt={false} className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Candidate Data Retention Control
                </h3>
                <p className="text-xs text-slate-500">
                  Applications past their retention expiry ({data.analytics.expiringCount}{" "}
                  currently expired) can be purged permanently by a Super Admin.
                </p>
              </div>
              {canDelete && (
                <Button3D
                  type="button"
                  variant="outline"
                  disabled={savingAction}
                  onClick={handleRetentionPurge}
                  className="border-rose-500/40 text-rose-600 dark:text-rose-400"
                >
                  <Trash2 className="w-4 h-4" /> Purge Expired Records
                </Button3D>
              )}
            </GlassCard>

            <GlassCard enableTilt={false} className="p-5 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary-start dark:text-accent" />
                Security & Administrative Audit Log
              </h3>
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {data.auditLogs.map((aud) => (
                  <div
                    key={aud.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-bold text-primary-start dark:text-accent">
                        {aud.action}
                      </span>{" "}
                      • <span className="font-semibold">{aud.actorEmail}</span> (
                      {aud.actorRole})
                      <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                        {aud.details}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(aud.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        )}
      </div>

      {/* Candidate Profile & Actions Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-[80] flex items-center justify-end bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-3xl h-full bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-white/15 overflow-y-auto p-5 sm:p-7 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
              <div>
                <div className="text-xs font-mono text-primary-start dark:text-accent">
                  {selectedApp.trackingId}
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {selectedApp.data.fullName}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {selectedApp.data.headline}
                </p>
                <div className="flex flex-wrap gap-2 mt-2 text-xs text-slate-500">
                  <span>{selectedApp.data.email}</span>•
                  <span>
                    {selectedApp.data.countryCode} {selectedApp.data.mobileNumber}
                  </span>
                  •
                  <span>
                    {selectedApp.data.city}, {selectedApp.data.country}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Actions: Resume, Status, Resend Email, Delete */}
            <div className="flex flex-wrap gap-2.5">
              {selectedApp.data.resumeAttachmentId && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setResumePreviewDoc({
                        id: selectedApp.data.resumeAttachmentId,
                        name: selectedApp.data.resumeFileName || "Resume",
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-primary-start text-white"
                  >
                    <FileText className="w-3.5 h-3.5" /> Open Resume Viewer
                  </button>
                  <a
                    href={`/api/recruitment/attachments/${selectedApp.data.resumeAttachmentId}?download=1`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-white/15"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Resume
                  </a>
                </>
              )}
              {canEdit && (
                <button
                  type="button"
                  disabled={savingAction}
                  onClick={() => handleResendAppEmail(selectedApp.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-white/15"
                >
                  <Mail className="w-3.5 h-3.5" /> Resend Application Email
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  disabled={savingAction}
                  onClick={() => handleDeleteCandidate(selectedApp)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Candidate Data
                </button>
              )}
            </div>

            {/* Status Management */}
            {canEdit && (
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-slate-900/60 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-primary-start dark:text-accent" />
                  Candidate Status Management
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  <select
                    value={newStatus}
                    onChange={(e) =>
                      setNewStatus(e.target.value as ApplicationStatus)
                    }
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-sm"
                  >
                    {APPLICATION_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_META[s]?.label || s}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Optional note for candidate / audit..."
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={notifyCandidate}
                      onChange={(e) => setNotifyCandidate(e.target.checked)}
                    />
                    Send automated email notification to candidate
                  </label>
                  <Button3D
                    type="button"
                    variant="primary"
                    disabled={savingAction}
                    onClick={handleStatusUpdate}
                  >
                    Update Status
                  </Button3D>
                </div>
              </div>
            )}

            {/* Interview Scheduling */}
            {canEdit && (
              <form
                onSubmit={handleScheduleInterview}
                className="p-4 rounded-2xl border border-purple-500/25 bg-purple-500/5 dark:bg-slate-900/60 space-y-3"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-purple-500" />
                  Schedule Interview & Send Invite
                </h3>
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    type="datetime-local"
                    required
                    value={intDateTime}
                    onChange={(e) => setIntDateTime(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={intTimezone}
                    onChange={(e) => setIntTimezone(e.target.value)}
                    placeholder="Timezone"
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                  />
                  <select
                    value={intFormat}
                    onChange={(e) =>
                      setIntFormat(e.target.value as "Video" | "Phone" | "In-person")
                    }
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                  >
                    <option value="Video">Video Call</option>
                    <option value="Phone">Phone</option>
                    <option value="In-person">In-person</option>
                  </select>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={intLocation}
                    onChange={(e) => setIntLocation(e.target.value)}
                    placeholder="Meeting link (Google Meet/Zoom) or address"
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={intInterviewer}
                    onChange={(e) => setIntInterviewer(e.target.value)}
                    placeholder="Interviewer Name"
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                  />
                </div>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={intNotes}
                    onChange={(e) => setIntNotes(e.target.value)}
                    placeholder="Preparation notes (optional)"
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                  />
                  <Button3D type="submit" variant="primary" disabled={savingAction}>
                    Schedule & Email
                  </Button3D>
                </div>
              </form>
            )}

            {/* Complete Candidate Profile Breakdown */}
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white">
                  Introduction & Motivation
                </h4>
                <p>
                  <strong>About:</strong> {selectedApp.data.aboutYourself}
                </p>
                <p>
                  <strong>Why Join Us:</strong> {selectedApp.data.whyJoinCompany}
                </p>
                <div className="flex flex-wrap gap-4 pt-1">
                  {selectedApp.data.linkedinUrl && (
                    <a
                      href={selectedApp.data.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary-start dark:text-accent inline-flex items-center gap-1 hover:underline"
                    >
                      LinkedIn <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {selectedApp.data.portfolioUrl && (
                    <a
                      href={selectedApp.data.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary-start dark:text-accent inline-flex items-center gap-1 hover:underline"
                    >
                      Portfolio <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white">
                  Skills & Proficiency
                </h4>
                <p>
                  <strong>Strongest:</strong> {selectedApp.data.strongestSkill} •{" "}
                  <strong>Learning:</strong> {selectedApp.data.currentlyLearning}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(selectedApp.data.skillProficiencies || {}).map(
                    ([sk, lvl]) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-xs"
                      >
                        {sk}: <strong>{lvl}</strong>
                      </span>
                    )
                  )}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white">
                  Projects ({selectedApp.data.projects.length})
                </h4>
                {selectedApp.data.projects.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 space-y-1"
                  >
                    <div className="font-bold">
                      {p.name} ({p.projectType})
                    </div>
                    <div className="text-xs text-slate-500">
                      {p.techStack.join(", ")}
                    </div>
                    <p>{p.description}</p>
                    <p className="text-xs">
                      <strong>Outcome:</strong> {p.outcome}
                    </p>
                  </div>
                ))}
                <p>
                  <strong>Proudest Project:</strong>{" "}
                  {selectedApp.data.proudestProject}
                </p>
                <p>
                  <strong>Biggest Challenge:</strong>{" "}
                  {selectedApp.data.biggestTechnicalChallenge}
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white">
                  Education, Experience & Availability
                </h4>
                {selectedApp.data.education.map((e) => (
                  <div key={e.id}>
                    {e.degree} in {e.specialization} — {e.institution} ({e.startYear}–
                    {e.graduationYear}, {e.status})
                  </div>
                ))}
                <p>
                  <strong>Experience Level:</strong>{" "}
                  {selectedApp.data.experienceLevel}
                  {selectedApp.data.experienceLevel === "Experienced"
                    ? ` (${selectedApp.data.totalExperience}, ${selectedApp.data.previousDesignation} at ${selectedApp.data.previousOrganization})`
                    : ""}
                </p>
                <p>
                  <strong>Joining:</strong> {selectedApp.data.earliestJoiningDate} •{" "}
                  <strong>Notice:</strong> {selectedApp.data.noticePeriod} •{" "}
                  <strong>Compensation:</strong>{" "}
                  {selectedApp.data.expectedCompensationAmount
                    ? `${selectedApp.data.expectedCompensationCurrency} ${selectedApp.data.expectedCompensationAmount} (${selectedApp.data.expectedCompensationPeriod})`
                    : "Not disclosed"}
                </p>
              </div>

              {/* Supporting & Certificate Attachments */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white">
                  All Documents
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedApp.data.coverLetterAttachmentId && (
                    <button
                      type="button"
                      onClick={() =>
                        setResumePreviewDoc({
                          id: selectedApp.data.coverLetterAttachmentId!,
                          name: selectedApp.data.coverLetterFileName || "Cover Letter",
                        })
                      }
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-white/10"
                    >
                      View Cover Letter
                    </button>
                  )}
                  {(selectedApp.data.supportingAttachmentsMeta || []).map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setResumePreviewDoc(doc)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-white/10"
                    >
                      View {doc.name}
                    </button>
                  ))}
                  {selectedApp.data.certifications
                    .filter((c) => c.attachmentId)
                    .map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setResumePreviewDoc({
                            id: c.attachmentId!,
                            name: c.attachmentName || c.name,
                          })
                        }
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-white/10"
                      >
                        View Cert: {c.name}
                      </button>
                    ))}
                </div>
              </div>

              {/* Internal Notes */}
              {canEdit && (
                <form
                  onSubmit={handleAddNote}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3"
                >
                  <h4 className="font-bold text-slate-900 dark:text-white">
                    Internal Evaluation Notes ({selectedApp.internalNotes.length})
                  </h4>
                  {selectedApp.internalNotes.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-xs"
                    >
                      <span className="font-semibold">{n.author}</span> •{" "}
                      {new Date(n.createdAt).toLocaleString()}
                      <div className="mt-1">{n.note}</div>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={internalNote}
                      onChange={(e) => setInternalNote(e.target.value)}
                      placeholder="Add private evaluation note..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs"
                    />
                    <Button3D type="submit" variant="outline" disabled={savingAction}>
                      Add Note
                    </Button3D>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Inline Resume / Document Viewer Modal */}
      {resumePreviewDoc && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-4xl h-[85vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white truncate">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="truncate">{resumePreviewDoc.name}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`/api/recruitment/attachments/${resumePreviewDoc.id}?download=1`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-start text-white"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setResumePreviewDoc(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 dark:bg-slate-950">
              <iframe
                title={resumePreviewDoc.name}
                src={`/api/recruitment/attachments/${resumePreviewDoc.id}`}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
