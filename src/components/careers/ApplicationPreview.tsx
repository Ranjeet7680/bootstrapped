"use client";

import React from "react";
import { CheckCircle2, Copy, Edit3, ExternalLink, FileText, Mail, ShieldCheck, Sparkles } from "lucide-react";
import type { CareerApplicationPayload } from "@/types/recruitment";
import { getEffectivePosition } from "@/lib/recruitment/email-templates";
import { Button3D } from "@/components/ui/Button3D";

interface ApplicationPreviewProps {
  data: CareerApplicationPayload;
  onJumpToStep: (step: number) => void;
}

function PreviewBlock({
  step,
  title,
  onEdit,
  children,
}: {
  step: number;
  title: string;
  onEdit: (s: number) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-slate-900/60 p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-white/10">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          Step {step}: {title}
        </h4>
        <button
          type="button"
          onClick={() => onEdit(step)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary-start dark:text-accent hover:underline"
        >
          <Edit3 className="w-3.5 h-3.5" /> Edit
        </button>
      </div>
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs sm:text-sm">
        {children}
      </div>
    </div>
  );
}

function Item({
  label,
  value,
  fullWidth,
}: {
  label: string;
  value?: React.ReactNode;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "sm:col-span-2" : ""}>
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
        {label}
      </span>
      <span className="text-slate-900 dark:text-slate-100 break-words">
        {value || "—"}
      </span>
    </div>
  );
}

export function ApplicationPreview({
  data,
  onJumpToStep,
}: ApplicationPreviewProps) {
  const allSkills = Object.entries(data.skillProficiencies || {});

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
        <Sparkles className="w-4 h-4 text-primary-start dark:text-accent" />
        Complete Application Preview
      </div>

      <PreviewBlock step={1} title="Personal Introduction" onEdit={onJumpToStep}>
        <Item label="Full Name" value={data.fullName} />
        <Item label="Email" value={data.email} />
        <Item label="Mobile" value={`${data.countryCode} ${data.mobileNumber}`} />
        <Item label="LinkedIn" value={data.linkedinUrl} />
        <Item label="Headline" value={data.headline} fullWidth />
        <Item label="About Yourself" value={data.aboutYourself} fullWidth />
        <Item label="Why Join Our Company" value={data.whyJoinCompany} fullWidth />
      </PreviewBlock>

      <PreviewBlock step={2} title="Location & Work Preferences" onEdit={onJumpToStep}>
        <Item label="Current Location" value={`${data.city}, ${data.state}, ${data.country}`} />
        <Item label="Preferred Work Location" value={data.preferredWorkLocation} />
        <Item label="Work Mode" value={data.workMode} />
        <Item label="Willing to Relocate" value={data.willingToRelocate} />
        <Item label="Work Authorization" value={data.workAuthorized} />
      </PreviewBlock>

      <PreviewBlock step={3} title="Position Selection" onEdit={onJumpToStep}>
        <Item label="Applied Position" value={getEffectivePosition(data)} />
        <Item label="Employment Type" value={data.employmentType} />
      </PreviewBlock>

      <PreviewBlock step={4} title="Skills Assessment" onEdit={onJumpToStep}>
        <Item label="Primary Skills" value={data.primarySkills.join(", ")} fullWidth />
        <Item label="Programming Languages" value={data.programmingLanguages.join(", ")} />
        <Item label="Frameworks & Tech" value={data.frameworksAndTech.join(", ")} />
        <Item label="Databases" value={data.databases.join(", ")} />
        <Item label="AI & Cloud Tools" value={data.aiAndCloudTools.join(", ")} />
        <Item label="Strongest Skill" value={data.strongestSkill} />
        <Item label="Currently Learning" value={data.currentlyLearning} />
        {allSkills.length > 0 && (
          <Item
            label="Skill Proficiencies"
            value={allSkills.map(([k, v]) => `${k} (${v})`).join(" • ")}
            fullWidth
          />
        )}
      </PreviewBlock>

      <PreviewBlock step={5} title="Projects & Portfolio" onEdit={onJumpToStep}>
        <Item
          label={`Projects (${data.projects.length})`}
          fullWidth
          value={
            <div className="space-y-2 mt-1">
              {data.projects.map((p, idx) => (
                <div
                  key={p.id}
                  className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/10"
                >
                  <div className="font-semibold">
                    #{idx + 1} {p.name} ({p.projectType})
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Stack: {p.techStack.join(", ")}
                  </div>
                  <div className="text-xs mt-1">{p.description}</div>
                </div>
              ))}
            </div>
          }
        />
        <Item label="Most Proud Project" value={data.proudestProject} fullWidth />
        <Item
          label="Biggest Technical Challenge"
          value={data.biggestTechnicalChallenge}
          fullWidth
        />
      </PreviewBlock>

      <PreviewBlock step={6} title="Education & Certifications" onEdit={onJumpToStep}>
        <Item
          label={`Education (${data.education.length})`}
          fullWidth
          value={
            <div className="space-y-1.5 mt-1">
              {data.education.map((e, i) => (
                <div key={e.id} className="text-xs sm:text-sm">
                  #{i + 1} {e.degree} in {e.specialization} — {e.institution} ({e.startYear}–
                  {e.graduationYear}, {e.status}
                  {e.grade ? `, ${e.grade}` : ""})
                </div>
              ))}
            </div>
          }
        />
        <Item
          label={`Certifications (${data.certifications.length})`}
          fullWidth
          value={
            data.certifications.length > 0
              ? data.certifications
                  .map(
                    (c) =>
                      `${c.name} (${c.issuingOrganization}, ${c.issueDate}${
                        c.attachmentName ? ` • ${c.attachmentName}` : ""
                      })`
                  )
                  .join(" | ")
              : "None"
          }
        />
      </PreviewBlock>

      <PreviewBlock step={7} title="Professional Experience" onEdit={onJumpToStep}>
        <Item label="Candidate Level" value={data.experienceLevel} />
        {data.experienceLevel === "Experienced" && (
          <>
            <Item
              label="Min. 3 Years in One Company?"
              value={data.minThreeYearsInOneCompany}
            />
            <Item
              label="Longest Single-Company Tenure"
              value={
                data.longestSingleCompanyYears
                  ? `${data.longestSingleCompanyYears} years (${data.longestTenureCompanyName || "—"})`
                  : "—"
              }
            />
            <Item label="Total Experience" value={data.totalExperience} />
            <Item label="Previous Organization" value={data.previousOrganization} />
            <Item label="Previous Designation" value={data.previousDesignation} />
            <Item label="Employment Duration" value={data.employmentDuration} />
            <Item label="Key Achievements" value={data.keyAchievements} fullWidth />
            <Item label="Reason for Seeking Opportunity" value={data.reasonForLeaving} fullWidth />
          </>
        )}
        <Item label="Internship Experience" value={data.internshipExperience} fullWidth />
      </PreviewBlock>

      <PreviewBlock step={8} title="Responsibilities & Leadership" onEdit={onJumpToStep}>
        <Item
          label="Previous Roles & Responsibilities"
          value={data.previousRolesResponsibilities}
          fullWidth
        />
        <Item label="Handling Deadlines" value={data.handlingDeadlines} fullWidth />
        <Item label="Difficult Problem Solved" value={data.difficultProblemSolved} fullWidth />
        <Item
          label="Led a Team?"
          value={`${data.ledTeam}${data.teamLeadershipDetails ? ` — ${data.teamLeadershipDetails}` : ""}`}
          fullWidth
        />
        <Item label="Handling Disagreements" value={data.handlingDisagreements} fullWidth />
        <Item label="Managing Multiple Tasks" value={data.managingMultipleTasks} fullWidth />
        <Item label="Contribution to Company" value={data.companyContribution} fullWidth />
        <Item label="Independent Work Comfort" value={data.comfortableIndependent} />
      </PreviewBlock>

      <PreviewBlock step={9} title="Availability & Compensation" onEdit={onJumpToStep}>
        <Item label="Earliest Joining Date" value={data.earliestJoiningDate} />
        <Item label="Notice Period" value={data.noticePeriod} />
        <Item label="Preferred Working Hours" value={data.preferredWorkingHours} />
        <Item
          label="Expected Compensation"
          value={
            data.expectedCompensationAmount
              ? `${data.expectedCompensationCurrency || ""} ${data.expectedCompensationAmount} (${data.expectedCompensationPeriod || "Annual"})`
              : "Not disclosed"
          }
        />
        <Item label="Salary Negotiable" value={data.salaryNegotiable} />
        <Item label="Weekly Availability" value={data.weeklyAvailability} />
        <Item label="Long-Term Career Goals" value={data.longTermCareerGoals} fullWidth />
      </PreviewBlock>

      <PreviewBlock step={10} title="Attached Documents & Referral" onEdit={onJumpToStep}>
        <Item
          label="Resume / CV"
          value={
            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
              <FileText className="w-3.5 h-3.5" />
              {data.resumeFileName || data.resumeAttachmentId || "Missing"}
            </span>
          }
        />
        <Item label="Portfolio URL" value={data.portfolioUrl} />
        <Item
          label="Cover Letter"
          value={data.coverLetterFileName || data.coverLetterText || "Not provided"}
          fullWidth
        />
        <Item
          label="Supporting Documents"
          value={
            data.supportingAttachmentsMeta?.length
              ? data.supportingAttachmentsMeta.map((s) => s.name).join(", ")
              : "None"
          }
        />
        <Item label="How Did You Hear About Us?" value={data.referralSource} />
        <Item label="Additional Comments" value={data.additionalComments} fullWidth />
      </PreviewBlock>
    </div>
  );
}

export function SubmissionConfirmationScreen({
  result,
  candidateEmail,
  position,
  onStartNew,
  onTrackNow,
}: {
  result: {
    trackingId: string;
    applicationId: string;
    submittedAt: string;
    emailDelivery: {
      recruitmentTeam: { status: string; provider: string; error?: string };
      candidateConfirmation: { status: string; provider: string; error?: string };
    };
  };
  candidateEmail: string;
  position: string;
  onStartNew: () => void;
  onTrackNow: (trackingId: string, email: string) => void;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(result.trackingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 text-center space-y-6">
      <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-xl shadow-emerald-500/30">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
          <ShieldCheck className="w-3.5 h-3.5" /> Application Recorded Securely
        </span>
        <h2 className="text-2xl sm:text-4xl font-bold font-heading text-slate-900 dark:text-white">
          Application Submitted!
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Thank you for applying for <strong>{position}</strong>. Our recruitment team has received your profile.
        </p>
      </div>

      <div className="rounded-2xl border border-primary-start/30 bg-primary-start/5 dark:bg-slate-900/80 p-6 space-y-3">
        <div className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          Unique Application Tracking ID
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <code className="text-xl sm:text-2xl font-extrabold tracking-wider text-primary-start dark:text-accent">
            {result.trackingId}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 hover:border-primary-start transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            {copied ? "Copied!" : "Copy ID"}
          </button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Submitted at {new Date(result.submittedAt).toLocaleString()}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-slate-900/60 p-4 text-left space-y-2 text-xs sm:text-sm">
        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Mail className="w-4 h-4 text-primary-start dark:text-accent" />
          Automated Notification Status
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-600 dark:text-slate-300">Recruitment Team Alert</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
              result.emailDelivery.recruitmentTeam.status === "sent"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
            }`}
          >
            {result.emailDelivery.recruitmentTeam.status === "sent"
              ? `Delivered (${result.emailDelivery.recruitmentTeam.provider})`
              : "Queued for retry (saved in DB)"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-600 dark:text-slate-300">
            Candidate Confirmation ({candidateEmail})
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
              result.emailDelivery.candidateConfirmation.status === "sent"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
            }`}
          >
            {result.emailDelivery.candidateConfirmation.status === "sent"
              ? `Sent (${result.emailDelivery.candidateConfirmation.provider})`
              : "Queued for retry"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Button3D
          variant="primary"
          onClick={() => onTrackNow(result.trackingId, candidateEmail)}
        >
          <ExternalLink className="w-4 h-4" /> Track Application Status
        </Button3D>
        <Button3D variant="outline" onClick={onStartNew}>
          Submit Another Application
        </Button3D>
      </div>
    </div>
  );
}
