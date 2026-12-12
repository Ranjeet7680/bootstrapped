"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Clock,
  Globe2,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { ROLE_CATALOG } from "@/lib/recruitment/constants";

const DEPARTMENTS = [
  "All",
  "AI & Data",
  "Engineering",
  "Security & Infra",
  "Design & Product",
  "Growth & Research",
] as const;

export function CareersPortalClient() {
  const router = useRouter();
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");
  const [roleSearch, setRoleSearch] = useState("");

  // Support legacy ?resume= or ?track= query links cleanly
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rsm = params.get("resume");
    const trk = params.get("track");
    if (rsm) {
      router.replace(`/careers/apply?resume=${encodeURIComponent(rsm)}`);
    } else if (trk) {
      router.replace(`/careers/track?id=${encodeURIComponent(trk)}`);
    }
  }, [router]);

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
            Explore our open roles, review responsibilities, and submit your
            structured application on a dedicated step-by-step flow.
          </motion.p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#open-positions"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:opacity-95 transition-opacity"
            >
              Explore {ROLE_CATALOG.length} Open Roles <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/careers/apply"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border border-slate-300 dark:border-white/15 bg-white/70 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 hover:border-primary-start transition-colors"
            >
              Direct Application Form
            </Link>
            <Link
              href="/careers/track"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-primary-start dark:hover:text-accent transition-colors"
            >
              <Clock className="w-4 h-4" /> Track Application
            </Link>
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
                Step 1 • Choose a Role
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-heading text-slate-900 dark:text-white mt-1">
                Open Positions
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
            {filteredRoles.map((role) => (
              <GlassCard
                key={role.slug}
                enableTilt={false}
                className="p-5 flex flex-col justify-between gap-4 hover:border-primary-start/60 transition-colors"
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
                    <Link
                      href={`/careers/jobs/${role.slug}`}
                      className="text-lg font-bold text-slate-900 dark:text-white hover:text-primary-start dark:hover:text-accent transition-colors flex items-center gap-2"
                    >
                      <Briefcase className="w-4 h-4 text-primary-start dark:text-accent shrink-0" />
                      {role.title}
                    </Link>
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
                  <Link
                    href={`/careers/jobs/${role.slug}`}
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-primary-start dark:hover:text-accent transition-colors"
                  >
                    View Details
                  </Link>
                  <Link
                    href={`/careers/apply?role=${encodeURIComponent(role.slug)}`}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-primary-start text-white hover:opacity-90 transition-opacity"
                  >
                    Apply <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
