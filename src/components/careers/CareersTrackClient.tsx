"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronRight, Clock, Lock } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button3D } from "@/components/ui/Button3D";
import { STATUS_META } from "@/lib/recruitment/constants";

export function CareersTrackClient() {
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

  const handleLookup = useCallback(async (id: string, email: string) => {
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
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || params.get("track") || "";
    const email = params.get("email") || "";
    if (id) setTrackId(id);
    if (email) setTrackEmail(email);
    if (id && email) {
      handleLookup(id, email);
    }
  }, [handleLookup]);

  return (
    <main className="min-h-screen pt-24 pb-20 px-4 sm:px-6 relative z-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400"
        >
          <Link
            href="/careers"
            className="hover:text-primary-start dark:hover:text-accent font-medium transition-colors"
          >
            Careers
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-semibold text-slate-900 dark:text-white">
            Track Application
          </span>
        </nav>

        <GlassCard enableTilt={false} className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 dark:text-white flex items-center gap-2.5">
                <Clock className="w-6 h-6 text-primary-start dark:text-accent" />
                Track Your Application
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Enter your Tracking ID and registered Email Address to view real-time
                review status and interview schedules.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Lock className="w-3.5 h-3.5" /> Email-verified lookup
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLookup(trackId, trackEmail);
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

          <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span>Want to submit a new application?</span>
            <Link
              href="/careers/apply"
              className="inline-flex items-center gap-1 font-bold text-primary-start dark:text-accent hover:underline"
            >
              Go to Application Form <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </GlassCard>
      </div>
    </main>
  );
}
