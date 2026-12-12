import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock,
  Globe2,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { GlassCard } from "@/components/ui/GlassCard";
import { getRoleBySlug, ROLE_CATALOG } from "@/lib/recruitment/constants";

export function generateStaticParams() {
  return ROLE_CATALOG.map((role) => ({ slug: role.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const role = getRoleBySlug(slug);
  if (!role) return { title: "Role Not Found | Careers" };
  return {
    title: `${role.title} | Careers`,
    description: role.summary,
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const role = getRoleBySlug(slug);
  if (!role) notFound();

  const relatedRoles = ROLE_CATALOG.filter(
    (r) => r.department === role.department && r.slug !== role.slug
  ).slice(0, 3);

  const applyHref = `/careers/apply?role=${encodeURIComponent(role.slug)}`;

  return (
    <>
      <main className="min-h-screen pt-24 pb-20 px-4 sm:px-6 relative z-10">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Breadcrumb: Careers > Jobs > Role */}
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
            <Link
              href="/careers/jobs"
              className="hover:text-primary-start dark:hover:text-accent font-medium transition-colors"
            >
              Jobs
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-900 dark:text-white">
              {role.title} (Job Details)
            </span>
          </nav>

          {/* Job Header Card */}
          <GlassCard enableTilt={false} className="p-6 sm:p-10 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-primary-start/15 text-primary-start dark:text-accent border border-primary-start/25">
                    {role.department}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                    {role.badge}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold font-heading text-slate-900 dark:text-white">
                  {role.title}
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                  {role.summary}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Globe2 className="w-4 h-4 text-primary-start dark:text-accent" />
                    {role.locations}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="w-4 h-4 text-primary-start dark:text-accent" />
                    {role.types.join(" • ")}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <Link
                  href={applyHref}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 hover:opacity-95 transition-opacity"
                >
                  Proceed to Job Form <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/careers/jobs"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-primary-start transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to All Jobs
                </Link>
              </div>
            </div>

            {/* Mandatory Experience Eligibility Callout */}
            <div className="p-4 sm:p-5 rounded-2xl border border-amber-500/35 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-300 shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-amber-800 dark:text-amber-200">
                    * Eligibility Requirement: Minimum 3 Years Experience in One Company
                  </div>
                  <p className="text-xs text-amber-700/90 dark:text-amber-300/90 mt-0.5">
                    Candidates must have at least 3 continuous years of professional
                    experience within a single organization to qualify for this role.
                    You will be asked to verify your tenure in Step 7 of the job form.
                  </p>
                </div>
              </div>
              <Link
                href={applyHref}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 transition-colors shrink-0"
              >
                I Qualify — Apply Now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </GlassCard>

          {/* Main Job Details Grid */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <GlassCard enableTilt={false} className="p-6 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-primary-start dark:text-accent" />
                  Key Responsibilities
                </h2>
                <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {role.responsibilities.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </GlassCard>

              <GlassCard enableTilt={false} className="p-6 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary-start dark:text-accent" />
                  What We Look For
                </h2>
                <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {role.qualifications.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-primary-start dark:text-accent shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <GlassCard enableTilt={false} className="p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Focus Areas
                </h2>
                <div className="flex flex-wrap gap-2">
                  {role.highlights.map((h) => (
                    <span
                      key={h}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-primary-start/10 text-primary-start dark:text-accent border border-primary-start/20"
                    >
                      {h}
                    </span>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary-start dark:text-accent" />
                    Hiring Journey
                  </h3>
                  <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    <li>1. Complete 10-step application (~8–12 mins)</li>
                    <li>2. Automated confirmation & Tracking ID</li>
                    <li>3. Technical & portfolio review</li>
                    <li>4. Interview & final decision</li>
                  </ol>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    Save & resume anytime. We never ask for Aadhaar, PAN, or bank
                    details during application.
                  </span>
                </div>

                <Link
                  href={applyHref}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-primary-start text-white hover:opacity-90 transition-opacity"
                >
                  Start Application <ArrowRight className="w-4 h-4" />
                </Link>
              </GlassCard>
            </div>
          </div>

          {/* Related Roles */}
          {relatedRoles.length > 0 && (
            <section className="space-y-4 pt-4">
              <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
                More Roles in {role.department}
              </h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {relatedRoles.map((rel) => (
                  <Link key={rel.slug} href={`/careers/jobs/${rel.slug}`}>
                    <GlassCard enableTilt={false} className="p-4 h-full hover:border-primary-start/60 transition-colors">
                      <div className="text-xs font-bold text-primary-start dark:text-accent">
                        {rel.badge}
                      </div>
                      <div className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        {rel.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                        {rel.summary}
                      </p>
                    </GlassCard>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
