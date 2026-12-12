"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Globe2,
  Layers,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button3D } from "@/components/ui/Button3D";
import { ApplicationWizard } from "@/components/careers/ApplicationWizard";
import { ROLE_CATALOG, STATUS_META } from "@/lib/recruitment/constants";
import type { RecruitmentPosition } from "@/types/recruitment";

const DEPARTMENTS = [
  "All",
  "AI & Data",
  "Engineering",
  "Security & Infra",
  "Design & Product",
  "Growth & Research",
] as const;

export function CareersPortalClient() {
  const [selectedRole, setSelectedRole] = useState<RecruitmentPosition>("AI Engineer");
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");
  const [roleSearch, setRoleSearch] = useState("");
  const [resumeToken, setResumeToken] = useState<string | undefined>(undefined);

  // Tracking widget state
  const [trackId, setTrackId] = useState("");
  const [trackEmail, setTrackEmail] = useState("");
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackResult, setTrackResult] = useState<{
    trackingId: string;
    status: string;
    position: string;
    employmentType: string;
    submittedAt: string;
    statusHistory: Array<{ status: string; changedAt: string; note?: string }>;
    interviews: Array<{
      scheduledAt: string;
      timezone: string;
      format: string;
      meetingLinkOrLocation: string;
      interviewerName: string;
    }>;
  } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rsm = params.get("resume");
    const trk = params.get("track");
    const roleParam = params.get("role");

    if (rsm) {
      setResumeToken(rsm);
      setTimeout(() => {
        document
          .getElementById("application-wizard")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 200);
    }
    if (trk) {
      setTrackId(trk);
      setTimeout(() => {
        document
          .getElementById("track-application")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 200);
    }
    if (roleParam && ROLE_CATALOG.some((r) => r.title === roleParam)) {
      setSelectedRole(roleParam as RecruitmentPosition);
    }
  }, []);

  const filteredRoles = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    return ROLE_CATALOG.filter((role) => {
      if (departmentFilter !== "All" && role.department !== departmentFilter) {
        return false;
      }
      if (!q) return true;
      return (
        role.title.toLowerCase().includes(q) ||
        role.summary.toLowerCase().includes(q) ||
        role.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [departmentFilter, roleSearch]);

  const handleApplyRole = (role: RecruitmentPosition) => {
    setSelectedRole(role);
    document
      .getElementById("application-wizard")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleTrackLookup = async (id: string, email: string) => {
    setTrackError(null);
    setTrackResult(null);
    if (!id.trim() || !email.trim()) {
      setTrackError("Enter both your Tracking ID and Email Address.");
      return;
    }
    setTrackLoading(true);
    try {
      const url = new URL("/api/recruitment/track", window.location.origin);
      url.searchParams.set("trackingId", id.trim());
      url.searchParams.set("email", email.trim());
      const res = await fetch(url.toString());
      const json = await res.json();
      if (!res.ok) {
        setTrackError(json.error || "Application not found.");
        return;
      }
      setTrackResult(json);
    } catch {
      setTrackError("Unable to reach tracking service.");
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <main className="min-h-screen pt-24 pb-20 px-4 sm:px-6 relative z-10">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Premium Career Hero */}
        <section className="text-center space-y-6 pt-4">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest bg-primary-start/10 text-primary-start dark:text-accent border border-primary-start/25"
          >
            <Sparkles className="w-3.5 h-3.5" /> We Are Hiring • 2026 Cohort
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-4xl sm:text-6xl font-extrabold font-heading tracking-tight text-slate-900 dark:text-white leading-tight"
          >
            Build Intelligent Products{" "}
            <span className="text-gradient block sm:inline">With High Ownership</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="max-w-2xl mx-auto text-sm sm:text-lg text-slate-600 dark:text-slate-300"
          >
            Join a fast-moving engineering, AI research, and product team shipping
            modern software. Apply in minutes with save-and-resume support and live
            status tracking.
          </motion.p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button3D
              variant="primary"
              onClick={() =>
                document
                  .getElementById("application-wizard")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Start Application <ArrowRight className="w-4 h-4" />
            </Button3D>
            <Button3D
              variant="outline"
              onClick={() =>
                document
                  .getElementById("open-positions")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Explore {ROLE_CATALOG.length} Open Roles
            </Button3D>
            <Button3D
              variant="ghost"
              onClick={() =>
                document
                  .getElementById("track-application")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Track Application
            </Button3D>
          </div>

          {/* Highlights strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 text-left">
            {[
              {
                icon: Globe2,
                title: "Remote & Flexible",
                desc: "Remote, hybrid, and async-friendly engineering workflows.",
              },
              {
                icon: Zap,
                title: "Applied AI & Scale",
                desc: "Ship real LLM agents, full-stack systems, and cloud infra.",
              },
              {
                icon: ShieldCheck,
                title: "Privacy First",
                desc: "Encrypted storage, malware scanning, zero sensitive ID requests.",
              },
              {
                icon: Layers,
                title: "Save & Resume",
                desc: "10-step structured profile with secure draft links anytime.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <GlassCard key={item.title} enableTilt={false} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-primary-start/10 text-primary-start dark:text-accent shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* Open Positions Directory */}
        <section id="open-positions" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-primary-start dark:text-accent">
                Open Opportunities
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-heading text-slate-900 dark:text-white mt-1">
                Find Your Role
              </h2>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
                placeholder="Search roles or skills..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 text-sm text-slate-900 dark:text-white outline-none focus:border-primary-start"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartmentFilter(dept)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                  departmentFilter === dept
                    ? "bg-primary-start text-white border-primary-start shadow-sm"
                    : "bg-white/70 dark:bg-slate-900/60 border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:border-primary-start/50"
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRoles.map((role) => {
              const isSelected = selectedRole === role.title;
              return (
                <GlassCard
                  key={role.title}
                  enableTilt={false}
                  className={`p-5 flex flex-col justify-between gap-4 ${
                    isSelected
                      ? "ring-2 ring-primary-start border-primary-start/60"
                      : ""
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary-start/10 text-primary-start dark:text-accent">
                        {role.department}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {role.locations}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-primary-start dark:text-accent shrink-0" />
                        {role.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {role.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {role.highlights.map((h) => (
                        <span
                          key={h}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {role.types.join(" • ")}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleApplyRole(role.title)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-primary-start text-white hover:opacity-90 transition-opacity"
                    >
                      {isSelected ? "Selected" : "Apply"} <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* 10-Step Application Wizard */}
        <section className="space-y-4">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-start dark:text-accent">
              10-Step Structured Application
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold font-heading text-slate-900 dark:text-white">
              Submit Your Application
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Your progress is saved locally as you type, and you can generate a secure
              server-side resume link at any step.
            </p>
          </div>

          <ApplicationWizard
            selectedRole={selectedRole}
            initialResumeToken={resumeToken}
            onTrackApplication={(id, email) => {
              setTrackId(id);
              setTrackEmail(email);
              handleTrackLookup(id, email);
              document
                .getElementById("track-application")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          />
        </section>

        {/* Application Status Tracker */}
        <section id="track-application" className="scroll-mt-24">
          <GlassCard enableTilt={false} className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary-start dark:text-accent" />
                  Track Existing Application
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Enter your Tracking ID and registered Email Address to check live review
                  status and interview schedules.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Lock className="w-3.5 h-3.5" /> Email-verified lookup
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleTrackLookup(trackId, trackEmail);
              }}
              className="grid sm:grid-cols-12 gap-3"
            >
              <input
                type="text"
                value={trackId}
                onChange={(e) => setTrackId(e.target.value)}
                placeholder="Tracking ID (e.g., APP-20261212-A1B2C3)"
                className="sm:col-span-5 px-4 py-2.5 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 text-sm text-slate-900 dark:text-white outline-none focus:border-primary-start"
              />
              <input
                type="email"
                value={trackEmail}
                onChange={(e) => setTrackEmail(e.target.value)}
                placeholder="Candidate Email Address"
                className="sm:col-span-5 px-4 py-2.5 rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 text-sm text-slate-900 dark:text-white outline-none focus:border-primary-start"
              />
              <Button3D
                type="submit"
                variant="primary"
                disabled={trackLoading}
                className="sm:col-span-2"
              >
                {trackLoading ? "Checking..." : "Track"}
              </Button3D>
            </form>

            {trackError && (
              <p className="text-xs text-rose-500 font-medium">{trackError}</p>
            )}

            {trackResult && (
              <div className="rounded-2xl border border-slate-200 dark:border-white/15 bg-white/70 dark:bg-slate-950/60 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      {trackResult.trackingId}
                    </div>
                    <div className="text-lg font-bold text-slate-900 dark:text-white">
                      {trackResult.position} ({trackResult.employmentType})
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      STATUS_META[trackResult.status]?.badgeClass || ""
                    }`}
                  >
                    {STATUS_META[trackResult.status]?.label || trackResult.status}
                  </span>
                </div>

                {trackResult.interviews.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/25 space-y-1 text-xs sm:text-sm">
                    <div className="font-bold text-purple-700 dark:text-purple-300">
                      Scheduled Interview
                    </div>
                    {trackResult.interviews.map((intv, i) => (
                      <div key={i} className="text-slate-700 dark:text-slate-200">
                        {intv.scheduledAt} ({intv.timezone}) • {intv.format} •{" "}
                        {intv.meetingLinkOrLocation} (with {intv.interviewerName})
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Timeline
                  </div>
                  {trackResult.statusHistory.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold">
                          {STATUS_META[h.status]?.label || h.status}
                        </span>{" "}
                        — {new Date(h.changedAt).toLocaleString()}
                        {h.note ? ` (${h.note})` : ""}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </GlassCard>
        </section>
      </div>
    </main>
  );
}
