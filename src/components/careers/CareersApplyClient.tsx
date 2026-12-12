"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ApplicationWizard } from "@/components/careers/ApplicationWizard";
import { getRoleBySlug, getRoleByTitle } from "@/lib/recruitment/constants";
import type { RecruitmentPosition } from "@/types/recruitment";

export function CareersApplyClient() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<RecruitmentPosition | undefined>(
    undefined
  );
  const [roleSlug, setRoleSlug] = useState<string | undefined>(undefined);
  const [resumeToken, setResumeToken] = useState<string | undefined>(undefined);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get("role");
    const rsm = params.get("resume");

    if (roleParam) {
      const bySlug = getRoleBySlug(roleParam);
      const byTitle = getRoleByTitle(roleParam);
      const matched = bySlug || byTitle;
      if (matched) {
        setSelectedRole(matched.title);
        setRoleSlug(matched.slug);
      }
    }
    if (rsm) {
      setResumeToken(rsm);
    }
  }, []);

  return (
    <main className="min-h-screen pt-24 pb-20 px-4 sm:px-6 relative z-10">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Breadcrumb: Careers > Job > Application Form */}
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
          {selectedRole && roleSlug ? (
            <>
              <Link
                href={`/careers/jobs/${roleSlug}`}
                className="hover:text-primary-start dark:hover:text-accent font-medium transition-colors"
              >
                {selectedRole}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <Link
                href="/careers#open-positions"
                className="hover:text-primary-start dark:hover:text-accent font-medium transition-colors"
              >
                Jobs
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
            </>
          )}
          <span className="font-semibold text-slate-900 dark:text-white">
            Application Form
          </span>
        </nav>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-start dark:text-accent">
            10-Step Structured Application
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-heading text-slate-900 dark:text-white">
            {selectedRole ? `Apply for ${selectedRole}` : "Submit Your Application"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Your progress is saved locally as you type, and you can generate a secure
            server-side resume link at any step.
          </p>
        </div>

        <ApplicationWizard
          selectedRole={selectedRole}
          initialResumeToken={resumeToken}
          onTrackApplication={(id, email) => {
            router.push(
              `/careers/track?id=${encodeURIComponent(id)}&email=${encodeURIComponent(email)}`
            );
          }}
        />
      </div>
    </main>
  );
}
