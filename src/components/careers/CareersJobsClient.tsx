"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  ChevronRight,
  Search,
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

export function CareersJobsClient() {
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");
  const [roleSearch, setRoleSearch] = useState("");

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
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Breadcrumb: Careers > Jobs */}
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
            Jobs
          </span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary-start dark:text-accent">
              Open Roles Directory
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold font-heading text-slate-900 dark:text-white mt-1">
              Explore Open Positions
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
              Select a role to view complete job details, eligibility requirements
              (minimum 3 years experience in one company), and proceed to the
              application form.
            </p>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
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

                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  Min. 3 Years Experience in One Company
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
                  {role.types.slice(0, 2).join(" • ")}
                </span>
                <Link
                  href={`/careers/jobs/${role.slug}`}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-primary-start text-white hover:opacity-90 transition-opacity"
                >
                  View Job Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </main>
  );
}
