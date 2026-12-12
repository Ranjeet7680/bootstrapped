"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookmarkCheck,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardList,
  Code2,
  DollarSign,
  FileCheck2,
  FolderGit2,
  GraduationCap,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  Save,
  Send,
  Shield,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button3D } from "@/components/ui/Button3D";
import { SearchableRoleSelect } from "@/components/careers/SearchableRoleSelect";
import { SkillTagSelector } from "@/components/careers/SkillTagSelector";
import { DragDropUpload } from "@/components/careers/DragDropUpload";
import {
  ApplicationPreview,
  SubmissionConfirmationScreen,
} from "@/components/careers/ApplicationPreview";
import {
  COUNTRIES,
  COUNTRY_CODES,
  CURRENCIES,
  REFERRAL_SOURCES,
  SKILL_SUGGESTIONS,
} from "@/lib/recruitment/constants";
import { validateStepPayload } from "@/lib/recruitment/validation";
import type {
  CareerApplicationPayload,
  CertificationEntry,
  EducationEntry,
  ProficiencyLevel,
  ProjectEntry,
  RecruitmentPosition,
  UploadedAttachmentMeta,
} from "@/types/recruitment";
import {
  EMPLOYMENT_TYPES,
  PROFICIENCY_LEVELS,
  WORK_MODES,
} from "@/types/recruitment";

const STEP_META = [
  { num: 1, title: "Personal Intro", icon: User },
  { num: 2, title: "Location & Mode", icon: MapPin },
  { num: 3, title: "Position", icon: Briefcase },
  { num: 4, title: "Skills", icon: Code2 },
  { num: 5, title: "Projects", icon: FolderGit2 },
  { num: 6, title: "Education", icon: GraduationCap },
  { num: 7, title: "Experience", icon: ClipboardList },
  { num: 8, title: "Leadership", icon: Users },
  { num: 9, title: "Availability", icon: DollarSign },
  { num: 10, title: "Documents & Review", icon: FileCheck2 },
];

const LOCAL_DRAFT_KEY = "careers_application_draft_v1";

function newProject(): ProjectEntry {
  return {
    id: `proj_${Math.random().toString(36).slice(2, 9)}`,
    name: "",
    description: "",
    techStack: [],
    problemSolved: "",
    contributions: "",
    githubUrl: "",
    liveUrl: "",
    outcome: "",
    projectType: "Individual",
  };
}

function newEducation(): EducationEntry {
  return {
    id: `edu_${Math.random().toString(36).slice(2, 9)}`,
    institution: "",
    degree: "",
    specialization: "",
    startYear: "2022",
    graduationYear: "2026",
    status: "Pursuing",
    grade: "",
  };
}

function newCertification(): CertificationEntry {
  return {
    id: `cert_${Math.random().toString(36).slice(2, 9)}`,
    name: "",
    issuingOrganization: "",
    issueDate: "",
    credentialId: "",
    verificationUrl: "",
    attachmentId: "",
    attachmentName: "",
  };
}

function createInitialPayload(defaultRole?: RecruitmentPosition): CareerApplicationPayload {
  return {
    fullName: "",
    email: "",
    countryCode: "+91",
    mobileNumber: "",
    headline: "",
    aboutYourself: "",
    whyJoinCompany: "",
    linkedinUrl: "",

    country: "India",
    state: "",
    city: "",
    preferredWorkLocation: "",
    workMode: "Remote",
    willingToRelocate: "Open to discuss",
    workAuthorized: "Yes",

    position: defaultRole || "AI Engineer",
    otherPositionTitle: "",
    employmentType: "Full-time",

    primarySkills: [],
    programmingLanguages: [],
    frameworksAndTech: [],
    databases: [],
    aiAndCloudTools: [],
    skillProficiencies: {},
    strongestSkill: "",
    currentlyLearning: "",

    projects: [newProject()],
    proudestProject: "",
    biggestTechnicalChallenge: "",

    education: [newEducation()],
    certifications: [],

    experienceLevel: "Experienced",
    minThreeYearsInOneCompany: "Yes",
    longestSingleCompanyYears: "",
    longestTenureCompanyName: "",
    totalExperience: "",
    previousOrganization: "",
    previousDesignation: "",
    employmentDuration: "",
    keyAchievements: "",
    internshipExperience: "",
    reasonForLeaving: "",

    previousRolesResponsibilities: "",
    handlingDeadlines: "",
    difficultProblemSolved: "",
    ledTeam: "No",
    teamLeadershipDetails: "",
    handlingDisagreements: "",
    managingMultipleTasks: "",
    companyContribution: "",
    comfortableIndependent: "Yes",

    earliestJoiningDate: "",
    noticePeriod: "Immediate",
    preferredWorkingHours: "Flexible / Standard IST",
    expectedCompensationAmount: "",
    expectedCompensationCurrency: "INR",
    expectedCompensationPeriod: "Annual",
    salaryNegotiable: "Yes",
    weeklyAvailability: "40 hours/week",
    longTermCareerGoals: "",

    resumeAttachmentId: "",
    resumeFileName: "",
    coverLetterText: "",
    coverLetterAttachmentId: "",
    coverLetterFileName: "",
    portfolioUrl: "",
    supportingAttachmentIds: [],
    supportingAttachmentsMeta: [],
    referralSource: "Company Website",
    additionalComments: "",
    consentAccepted: false,
  };
}

const inputCls = (hasErr?: boolean) =>
  `w-full px-4 py-2.5 rounded-xl border text-sm bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition-all ${
    hasErr
      ? "border-rose-500 ring-1 ring-rose-500/35"
      : "border-slate-300/80 dark:border-white/15 focus:border-primary-start focus:ring-2 focus:ring-primary-start/20"
  }`;

const labelCls = "block text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1.5";

interface ApplicationWizardProps {
  selectedRole?: RecruitmentPosition;
  initialResumeToken?: string;
  onTrackApplication: (trackingId: string, email: string) => void;
}

export function ApplicationWizard({
  selectedRole,
  initialResumeToken,
  onTrackApplication,
}: ApplicationWizardProps) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [form, setForm] = useState<CareerApplicationPayload>(() =>
    createInitialPayload(selectedRole)
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touchedSteps, setTouchedSteps] = useState<Record<number, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<{
    trackingId: string;
    applicationId: string;
    submittedAt: string;
    emailDelivery: {
      recruitmentTeam: { status: string; provider: string; error?: string };
      candidateConfirmation: { status: string; provider: string; error?: string };
    };
  } | null>(null);

  // Save & Resume state
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [saveEmail, setSaveEmail] = useState("");
  const [savingDraft, setSavingDraft] = useState(false);
  const [savedDraftInfo, setSavedDraftInfo] = useState<{
    resumeToken: string;
    expiresAt: string;
    emailDispatched: boolean;
  } | null>(null);
  const [resumeTokenInput, setResumeTokenInput] = useState(initialResumeToken || "");
  const [resumeEmailInput, setResumeEmailInput] = useState("");
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [draftFeedback, setDraftFeedback] = useState<string | null>(null);

  // Privacy Policy modal
  const [privacyOpen, setPrivacyOpen] = useState(false);

  // CAPTCHA state
  const [captcha, setCaptcha] = useState<{
    token: string;
    question: string;
  } | null>(null);
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [captchaLoading, setCaptchaLoading] = useState(false);

  // Sync external selected role
  useEffect(() => {
    if (selectedRole) {
      setForm((prev) => ({ ...prev, position: selectedRole }));
    }
  }, [selectedRole]);

  // Restore local draft on mount if no remote token
  useEffect(() => {
    if (initialResumeToken) return;
    try {
      const saved = localStorage.getItem(LOCAL_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          step?: number;
          data?: Partial<CareerApplicationPayload>;
        };
        if (parsed.data) {
          setForm((prev) => ({
            ...prev,
            ...parsed.data,
            position: selectedRole || parsed.data?.position || prev.position,
          }));
          if (parsed.step && parsed.step >= 1 && parsed.step <= 10) {
            setStep(parsed.step);
          }
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [initialResumeToken, selectedRole]);

  // Auto-save to localStorage
  useEffect(() => {
    if (submissionResult) return;
    try {
      localStorage.setItem(
        LOCAL_DRAFT_KEY,
        JSON.stringify({ step, data: form, savedAt: Date.now() })
      );
    } catch {
      // ignore quota errors
    }
  }, [form, step, submissionResult]);

  // Load remote resume token if present in URL
  const loadRemoteDraft = useCallback(async (token: string, email?: string) => {
    if (!token.trim()) return;
    setLoadingDraft(true);
    setDraftFeedback(null);
    try {
      const url = new URL("/api/recruitment/drafts", window.location.origin);
      url.searchParams.set("token", token.trim());
      if (email?.trim()) url.searchParams.set("email", email.trim());
      const res = await fetch(url.toString());
      const json = await res.json();
      if (!res.ok || !json.data) {
        setDraftFeedback(json.error || "Could not load draft.");
        return;
      }
      setForm((prev) => ({ ...prev, ...json.data }));
      setStep(json.currentStep || 1);
      setIsResumeModalOpen(false);
      setDraftFeedback("Saved application restored securely.");
    } catch {
      setDraftFeedback("Network error restoring draft.");
    } finally {
      setLoadingDraft(false);
    }
  }, []);

  useEffect(() => {
    if (initialResumeToken) {
      loadRemoteDraft(initialResumeToken);
    }
  }, [initialResumeToken, loadRemoteDraft]);

  const fetchCaptcha = useCallback(async () => {
    setCaptchaLoading(true);
    try {
      const res = await fetch("/api/recruitment/captcha", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCaptcha({ token: data.token, question: data.question });
        setCaptchaAnswer("");
      }
    } finally {
      setCaptchaLoading(false);
    }
  }, []);

  useEffect(() => {
    if (step === 10 && !captcha) {
      fetchCaptcha();
    }
  }, [step, captcha, fetchCaptcha]);

  // Keep skillProficiencies synced with selected skills across all categories
  const allSelectedSkills = useMemo(() => {
    const merged = [
      ...form.primarySkills,
      ...form.programmingLanguages,
      ...form.frameworksAndTech,
      ...form.databases,
      ...form.aiAndCloudTools,
    ];
    return Array.from(new Set(merged));
  }, [
    form.primarySkills,
    form.programmingLanguages,
    form.frameworksAndTech,
    form.databases,
    form.aiAndCloudTools,
  ]);

  useEffect(() => {
    setForm((prev) => {
      const nextProf: Record<string, ProficiencyLevel> = {};
      let changed = false;
      for (const sk of allSelectedSkills) {
        if (prev.skillProficiencies[sk]) {
          nextProf[sk] = prev.skillProficiencies[sk];
        } else {
          nextProf[sk] = "Intermediate";
          changed = true;
        }
      }
      if (
        Object.keys(prev.skillProficiencies).length !== Object.keys(nextProf).length
      ) {
        changed = true;
      }
      return changed ? { ...prev, skillProficiencies: nextProf } : prev;
    });
  }, [allSelectedSkills]);

  const updateField = <K extends keyof CareerApplicationPayload>(
    key: K,
    value: CareerApplicationPayload[K]
  ) => {
    setForm((prev) => {
      const updated = { ...prev, [key]: value };
      if (touchedSteps[step]) {
        const v = validateStepPayload(step, updated);
        setErrors(v.errors);
      } else if (errors[String(key)]) {
        const nextErrs = { ...errors };
        delete nextErrs[String(key)];
        setErrors(nextErrs);
      }
      return updated;
    });
  };

  const handleNext = () => {
    setTouchedSteps((prev) => ({ ...prev, [step]: true }));
    const res = validateStepPayload(step, form);
    setErrors(res.errors);
    if (!res.valid) return;

    setDirection(1);
    setStep((s) => Math.min(10, s + 1));
    document.getElementById("application-wizard")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePrev = () => {
    setDirection(-1);
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
    document.getElementById("application-wizard")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleJumpStep = (target: number) => {
    if (target === step) return;
    setDirection(target > step ? 1 : -1);
    setErrors({});
    setStep(target);
  };

  const handleSaveDraftServer = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmail = (saveEmail || form.email).trim();
    if (!targetEmail) {
      setDraftFeedback("Enter your email address to save progress.");
      return;
    }
    setSavingDraft(true);
    setDraftFeedback(null);
    try {
      const res = await fetch("/api/recruitment/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetEmail,
          currentStep: step,
          data: { ...form, email: form.email || targetEmail },
          sendEmail: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setDraftFeedback(json.error || "Unable to save draft.");
        return;
      }
      setSavedDraftInfo({
        resumeToken: json.resumeToken,
        expiresAt: json.expiresAt,
        emailDispatched: json.emailDispatched,
      });
    } catch {
      setDraftFeedback("Network error saving draft.");
    } finally {
      setSavingDraft(false);
    }
  };

  const handleSubmitApplication = async () => {
    setSubmitError(null);
    setTouchedSteps((prev) => ({ ...prev, 10: true }));
    const stepCheck = validateStepPayload(10, form);
    setErrors(stepCheck.errors);
    if (!stepCheck.valid) return;

    if (!captcha?.token || !captchaAnswer.trim()) {
      setSubmitError("Please answer the human verification challenge before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/recruitment/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          application: form,
          captchaToken: captcha.token,
          captchaAnswer: captchaAnswer.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.fieldErrors) {
          setErrors(json.fieldErrors);
        }
        setSubmitError(json.error || "Submission failed. Please check all required fields.");
        fetchCaptcha();
        return;
      }

      localStorage.removeItem(LOCAL_DRAFT_KEY);
      setSubmissionResult(json);
      try {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 } });
      } catch {
        // ignore confetti issues in headless browsers
      }
    } catch {
      setSubmitError("Network error submitting your application. Your progress is safely preserved.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submissionResult) {
    return (
      <GlassCard enableTilt={false} className="p-6 sm:p-10">
        <SubmissionConfirmationScreen
          result={submissionResult}
          candidateEmail={form.email}
          position={
            form.position === "Other" && form.otherPositionTitle
              ? form.otherPositionTitle
              : form.position
          }
          onStartNew={() => {
            setSubmissionResult(null);
            setForm(createInitialPayload(selectedRole));
            setStep(1);
            setErrors({});
            setTouchedSteps({});
            fetchCaptcha();
          }}
          onTrackNow={onTrackApplication}
        />
      </GlassCard>
    );
  }

  const progressPct = Math.round((step / 10) * 100);

  return (
    <div id="application-wizard" className="scroll-mt-24 space-y-6">
      <GlassCard enableTilt={false} className="p-5 sm:p-8">
        {/* Header & Save/Resume Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-primary-start dark:text-accent">
              Step {step} of 10 • {progressPct}% Complete
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 dark:text-white mt-1">
              {STEP_META[step - 1].title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSaveEmail(form.email);
                setSavedDraftInfo(null);
                setDraftFeedback(null);
                setIsSaveModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-primary-start/15 hover:text-primary-start dark:hover:text-accent transition-colors"
            >
              <Save className="w-3.5 h-3.5" /> Save & Resume Later
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftFeedback(null);
                setIsResumeModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-primary-start transition-colors"
            >
              <BookmarkCheck className="w-3.5 h-3.5" /> Resume Saved Draft
            </button>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="mt-5 space-y-4">
          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ type: "spring", stiffness: 220, damping: 28 }}
            />
          </div>

          {/* Stepper Pills */}
          <nav
            aria-label="Application Steps"
            className="grid grid-cols-5 lg:grid-cols-10 gap-1.5"
          >
            {STEP_META.map((item) => {
              const Icon = item.icon;
              const isCurrent = item.num === step;
              const isPast = item.num < step;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => handleJumpStep(item.num)}
                  className={`flex flex-col items-center justify-center gap-1 px-1.5 py-2 rounded-xl text-[11px] font-semibold transition-all border ${
                    isCurrent
                      ? "bg-primary-start text-white border-primary-start shadow-md shadow-primary-start/25"
                      : isPast
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25 hover:bg-emerald-500/20"
                      : "bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-slate-400 border-transparent hover:border-slate-300 dark:hover:border-white/15"
                  }`}
                >
                  <div className="flex items-center gap-1">
                    {isPast ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Icon className="w-3.5 h-3.5" />
                    )}
                    <span>{item.num}</span>
                  </div>
                  <span className="hidden sm:block truncate max-w-full">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {draftFeedback && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center justify-between">
            <span>{draftFeedback}</span>
            <button type="button" onClick={() => setDraftFeedback(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step Form Body */}
        <div className="mt-8 min-h-[380px]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 28 : -28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -28 : 28 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="space-y-6"
            >
              {/* STEP 1 */}
              {step === 1 && (
                <div className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} htmlFor="fullName">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        value={form.fullName}
                        onChange={(e) => updateField("fullName", e.target.value)}
                        placeholder="e.g., Priya Sharma"
                        className={inputCls(Boolean(errors.fullName))}
                      />
                      {errors.fullName && (
                        <p className="text-xs text-rose-500 mt-1">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="email">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        placeholder="you@example.com"
                        className={inputCls(Boolean(errors.email))}
                      />
                      {errors.email && (
                        <p className="text-xs text-rose-500 mt-1">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-4">
                      <label className={labelCls} htmlFor="countryCode">
                        Country Code <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="countryCode"
                        value={form.countryCode}
                        onChange={(e) => updateField("countryCode", e.target.value)}
                        className={inputCls(Boolean(errors.countryCode))}
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-8">
                      <label className={labelCls} htmlFor="mobileNumber">
                        Mobile Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="mobileNumber"
                        type="tel"
                        value={form.mobileNumber}
                        onChange={(e) => updateField("mobileNumber", e.target.value)}
                        placeholder="9876543210"
                        className={inputCls(Boolean(errors.mobileNumber))}
                      />
                      {errors.mobileNumber && (
                        <p className="text-xs text-rose-500 mt-1">{errors.mobileNumber}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} htmlFor="headline">
                        Professional Headline <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="headline"
                        type="text"
                        value={form.headline}
                        onChange={(e) => updateField("headline", e.target.value)}
                        placeholder="e.g., AI Engineer specializing in LLM Agents & Next.js"
                        className={inputCls(Boolean(errors.headline))}
                      />
                      {errors.headline && (
                        <p className="text-xs text-rose-500 mt-1">{errors.headline}</p>
                      )}
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="linkedinUrl">
                        LinkedIn Profile URL
                      </label>
                      <input
                        id="linkedinUrl"
                        type="url"
                        value={form.linkedinUrl || ""}
                        onChange={(e) => updateField("linkedinUrl", e.target.value)}
                        placeholder="https://www.linkedin.com/in/your-profile"
                        className={inputCls(Boolean(errors.linkedinUrl))}
                      />
                      {errors.linkedinUrl && (
                        <p className="text-xs text-rose-500 mt-1">{errors.linkedinUrl}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="aboutYourself">
                      Tell us about yourself <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="aboutYourself"
                      rows={4}
                      value={form.aboutYourself}
                      onChange={(e) => updateField("aboutYourself", e.target.value)}
                      placeholder="Share your background, engineering focus, and what drives your work..."
                      className={inputCls(Boolean(errors.aboutYourself))}
                    />
                    {errors.aboutYourself && (
                      <p className="text-xs text-rose-500 mt-1">{errors.aboutYourself}</p>
                    )}
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="whyJoinCompany">
                      Why are you interested in joining our company?{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="whyJoinCompany"
                      rows={3}
                      value={form.whyJoinCompany}
                      onChange={(e) => updateField("whyJoinCompany", e.target.value)}
                      placeholder="What excites you about our mission, products, and team?"
                      className={inputCls(Boolean(errors.whyJoinCompany))}
                    />
                    {errors.whyJoinCompany && (
                      <p className="text-xs text-rose-500 mt-1">{errors.whyJoinCompany}</p>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls} htmlFor="country">
                        Country <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="country"
                        value={COUNTRIES.includes(form.country) ? form.country : "Other"}
                        onChange={(e) => updateField("country", e.target.value)}
                        className={inputCls(Boolean(errors.country))}
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="state">
                        State / Province <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="state"
                        type="text"
                        value={form.state}
                        onChange={(e) => updateField("state", e.target.value)}
                        placeholder="e.g., Karnataka"
                        className={inputCls(Boolean(errors.state))}
                      />
                      {errors.state && (
                        <p className="text-xs text-rose-500 mt-1">{errors.state}</p>
                      )}
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="city">
                        City <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="city"
                        type="text"
                        value={form.city}
                        onChange={(e) => updateField("city", e.target.value)}
                        placeholder="e.g., Bengaluru"
                        className={inputCls(Boolean(errors.city))}
                      />
                      {errors.city && (
                        <p className="text-xs text-rose-500 mt-1">{errors.city}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="preferredWorkLocation">
                      Preferred Work Location <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="preferredWorkLocation"
                      type="text"
                      value={form.preferredWorkLocation}
                      onChange={(e) => updateField("preferredWorkLocation", e.target.value)}
                      placeholder="e.g., Bengaluru, Mumbai, Remote (Global)"
                      className={inputCls(Boolean(errors.preferredWorkLocation))}
                    />
                    {errors.preferredWorkLocation && (
                      <p className="text-xs text-rose-500 mt-1">
                        {errors.preferredWorkLocation}
                      </p>
                    )}
                  </div>

                  <div>
                    <span className={labelCls}>
                      Remote, Hybrid or On-site Preference{" "}
                      <span className="text-rose-500">*</span>
                    </span>
                    <div className="grid grid-cols-3 gap-3">
                      {WORK_MODES.map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => updateField("workMode", mode)}
                          className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                            form.workMode === mode
                              ? "bg-primary-start text-white border-primary-start shadow-md"
                              : "bg-white/70 dark:bg-slate-900/60 border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-primary-start/50"
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <span className={labelCls}>
                        Are you willing to relocate?{" "}
                        <span className="text-rose-500">*</span>
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {(["Yes", "No", "Open to discuss"] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField("willingToRelocate", opt)}
                            className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                              form.willingToRelocate === opt
                                ? "bg-primary-start text-white border-primary-start"
                                : "bg-white/70 dark:bg-slate-900/60 border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className={labelCls}>
                        Are you authorized to work in your preferred location?{" "}
                        <span className="text-rose-500">*</span>
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {(["Yes", "No", "Requires sponsorship"] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField("workAuthorized", opt)}
                            className={`py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-all ${
                              form.workAuthorized === opt
                                ? "bg-primary-start text-white border-primary-start"
                                : "bg-white/70 dark:bg-slate-900/60 border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <label className={labelCls}>
                      Select Target Position <span className="text-rose-500">*</span>
                    </label>
                    <SearchableRoleSelect
                      value={form.position}
                      onChange={(role) => updateField("position", role)}
                      error={errors.position}
                    />
                  </div>

                  {form.position === "Other" && (
                    <div>
                      <label className={labelCls} htmlFor="otherPositionTitle">
                        Specify Your Target Role Title{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="otherPositionTitle"
                        type="text"
                        value={form.otherPositionTitle || ""}
                        onChange={(e) =>
                          updateField("otherPositionTitle", e.target.value)
                        }
                        placeholder="e.g., Solutions Architect"
                        className={inputCls(Boolean(errors.otherPositionTitle))}
                      />
                      {errors.otherPositionTitle && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.otherPositionTitle}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <span className={labelCls}>
                      Employment Type <span className="text-rose-500">*</span>
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {EMPLOYMENT_TYPES.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => updateField("employmentType", type)}
                          className={`py-3 px-3 rounded-xl border text-sm font-semibold transition-all ${
                            form.employmentType === type
                              ? "bg-primary-start text-white border-primary-start shadow-md"
                              : "bg-white/70 dark:bg-slate-900/60 border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-primary-start/50"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <div className="space-y-6">
                  <SkillTagSelector
                    label="What are your primary technical skills?"
                    placeholder="Search or type a primary skill and press Enter..."
                    suggestions={SKILL_SUGGESTIONS.primarySkills}
                    selected={form.primarySkills}
                    onChange={(next) => updateField("primarySkills", next)}
                    required
                    error={errors.primarySkills}
                  />

                  <SkillTagSelector
                    label="Which programming languages do you know?"
                    placeholder="Add programming languages (e.g., Python, TypeScript)..."
                    suggestions={SKILL_SUGGESTIONS.programmingLanguages}
                    selected={form.programmingLanguages}
                    onChange={(next) => updateField("programmingLanguages", next)}
                  />

                  <SkillTagSelector
                    label="Which frameworks and technologies have you worked with?"
                    placeholder="Add frameworks (e.g., Next.js, FastAPI, PyTorch)..."
                    suggestions={SKILL_SUGGESTIONS.frameworksAndTech}
                    selected={form.frameworksAndTech}
                    onChange={(next) => updateField("frameworksAndTech", next)}
                  />

                  <div className="grid md:grid-cols-2 gap-6">
                    <SkillTagSelector
                      label="What databases do you know?"
                      placeholder="Add databases (e.g., PostgreSQL, MongoDB)..."
                      suggestions={SKILL_SUGGESTIONS.databases}
                      selected={form.databases}
                      onChange={(next) => updateField("databases", next)}
                    />

                    <SkillTagSelector
                      label="Which AI tools and cloud platforms have you used?"
                      placeholder="Add AI tools & cloud (e.g., Gemini API, AWS, Vercel)..."
                      suggestions={SKILL_SUGGESTIONS.aiAndCloudTools}
                      selected={form.aiAndCloudTools}
                      onChange={(next) => updateField("aiAndCloudTools", next)}
                    />
                  </div>

                  {/* Proficiency Selector */}
                  <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-950/50 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Rate your proficiency in your selected skills
                      </h3>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {allSelectedSkills.length} skills
                      </span>
                    </div>

                    {allSelectedSkills.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Select skills above to rate your proficiency level for each.
                      </p>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                        {allSelectedSkills.map((skill) => (
                          <div
                            key={skill}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10"
                          >
                            <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                              {skill}
                            </span>
                            <select
                              aria-label={`Proficiency for ${skill}`}
                              value={form.skillProficiencies[skill] || "Intermediate"}
                              onChange={(e) =>
                                updateField("skillProficiencies", {
                                  ...form.skillProficiencies,
                                  [skill]: e.target.value as ProficiencyLevel,
                                })
                              }
                              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white outline-none"
                            >
                              {PROFICIENCY_LEVELS.map((lvl) => (
                                <option key={lvl} value={lvl}>
                                  {lvl}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} htmlFor="strongestSkill">
                        What is your strongest professional skill?{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="strongestSkill"
                        type="text"
                        value={form.strongestSkill}
                        onChange={(e) => updateField("strongestSkill", e.target.value)}
                        placeholder="e.g., Building scalable RAG pipelines"
                        className={inputCls(Boolean(errors.strongestSkill))}
                      />
                      {errors.strongestSkill && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.strongestSkill}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="currentlyLearning">
                        What new technology are you currently learning?{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="currentlyLearning"
                        type="text"
                        value={form.currentlyLearning}
                        onChange={(e) =>
                          updateField("currentlyLearning", e.target.value)
                        }
                        placeholder="e.g., Rust + WebGPU inference"
                        className={inputCls(Boolean(errors.currentlyLearning))}
                      />
                      {errors.currentlyLearning && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.currentlyLearning}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5 */}
              {step === 5 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Projects & Portfolio Entries ({form.projects.length})
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Add one or more projects demonstrating your engineering craft.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateField("projects", [...form.projects, newProject()])
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-primary-start text-white hover:opacity-90"
                    >
                      <Plus className="w-4 h-4" /> Add Project
                    </button>
                  </div>

                  {form.projects.map((proj, idx) => (
                    <div
                      key={proj.id}
                      className="rounded-2xl border border-slate-200 dark:border-white/15 bg-white/60 dark:bg-slate-900/50 p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-primary-start dark:text-accent">
                          Project #{idx + 1}
                        </span>
                        {form.projects.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateField(
                                "projects",
                                form.projects.filter((p) => p.id !== proj.id)
                              )
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:underline"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        )}
                      </div>

                      <div className="grid sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                          <label className={labelCls}>
                            Project Name <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={proj.name}
                            onChange={(e) => {
                              const next = [...form.projects];
                              next[idx] = { ...proj, name: e.target.value };
                              updateField("projects", next);
                            }}
                            placeholder="e.g., Autonomous Storm Tracker & Alert Engine"
                            className={inputCls(Boolean(errors[`projects.${idx}.name`]))}
                          />
                          {errors[`projects.${idx}.name`] && (
                            <p className="text-xs text-rose-500 mt-1">
                              {errors[`projects.${idx}.name`]}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelCls}>
                            Project Type <span className="text-rose-500">*</span>
                          </label>
                          <select
                            value={proj.projectType}
                            onChange={(e) => {
                              const next = [...form.projects];
                              next[idx] = {
                                ...proj,
                                projectType: e.target.value as "Individual" | "Team",
                              };
                              updateField("projects", next);
                            }}
                            className={inputCls()}
                          >
                            <option value="Individual">Individual Project</option>
                            <option value="Team">Team Project</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className={labelCls}>
                          Project Description <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                          rows={2}
                          value={proj.description}
                          onChange={(e) => {
                            const next = [...form.projects];
                            next[idx] = { ...proj, description: e.target.value };
                            updateField("projects", next);
                          }}
                          placeholder="What does the project do and how is it architected?"
                          className={inputCls(Boolean(errors[`projects.${idx}.description`]))}
                        />
                        {errors[`projects.${idx}.description`] && (
                          <p className="text-xs text-rose-500 mt-1">
                            {errors[`projects.${idx}.description`]}
                          </p>
                        )}
                      </div>

                      <SkillTagSelector
                        label="Technology Stack"
                        placeholder="Type technology (e.g., Next.js, FastAPI) and press Enter..."
                        suggestions={[
                          ...SKILL_SUGGESTIONS.frameworksAndTech,
                          ...SKILL_SUGGESTIONS.programmingLanguages,
                          ...SKILL_SUGGESTIONS.databases,
                        ]}
                        selected={proj.techStack}
                        onChange={(stack) => {
                          const next = [...form.projects];
                          next[idx] = { ...proj, techStack: stack };
                          updateField("projects", next);
                        }}
                        required
                        error={errors[`projects.${idx}.techStack`]}
                      />

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>
                            Problem Solved <span className="text-rose-500">*</span>
                          </label>
                          <textarea
                            rows={2}
                            value={proj.problemSolved}
                            onChange={(e) => {
                              const next = [...form.projects];
                              next[idx] = { ...proj, problemSolved: e.target.value };
                              updateField("projects", next);
                            }}
                            placeholder="What user or technical problem did this solve?"
                            className={inputCls(
                              Boolean(errors[`projects.${idx}.problemSolved`])
                            )}
                          />
                          {errors[`projects.${idx}.problemSolved`] && (
                            <p className="text-xs text-rose-500 mt-1">
                              {errors[`projects.${idx}.problemSolved`]}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelCls}>
                            Individual Contributions{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <textarea
                            rows={2}
                            value={proj.contributions}
                            onChange={(e) => {
                              const next = [...form.projects];
                              next[idx] = { ...proj, contributions: e.target.value };
                              updateField("projects", next);
                            }}
                            placeholder="What specific components did you design and implement?"
                            className={inputCls(
                              Boolean(errors[`projects.${idx}.contributions`])
                            )}
                          />
                          {errors[`projects.${idx}.contributions`] && (
                            <p className="text-xs text-rose-500 mt-1">
                              {errors[`projects.${idx}.contributions`]}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                          <label className={labelCls}>GitHub Repository URL</label>
                          <input
                            type="url"
                            value={proj.githubUrl || ""}
                            onChange={(e) => {
                              const next = [...form.projects];
                              next[idx] = { ...proj, githubUrl: e.target.value };
                              updateField("projects", next);
                            }}
                            placeholder="https://github.com/..."
                            className={inputCls(Boolean(errors[`projects.${idx}.githubUrl`]))}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Live Demonstration URL</label>
                          <input
                            type="url"
                            value={proj.liveUrl || ""}
                            onChange={(e) => {
                              const next = [...form.projects];
                              next[idx] = { ...proj, liveUrl: e.target.value };
                              updateField("projects", next);
                            }}
                            placeholder="https://demo.example.com"
                            className={inputCls(Boolean(errors[`projects.${idx}.liveUrl`]))}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>
                            Project Outcome <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={proj.outcome}
                            onChange={(e) => {
                              const next = [...form.projects];
                              next[idx] = { ...proj, outcome: e.target.value };
                              updateField("projects", next);
                            }}
                            placeholder="e.g., 40% latency reduction / 500+ users"
                            className={inputCls(Boolean(errors[`projects.${idx}.outcome`]))}
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} htmlFor="proudestProject">
                        Which project are you most proud of?{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="proudestProject"
                        rows={3}
                        value={form.proudestProject}
                        onChange={(e) => updateField("proudestProject", e.target.value)}
                        placeholder="Name the project and explain why you're proud of its impact..."
                        className={inputCls(Boolean(errors.proudestProject))}
                      />
                      {errors.proudestProject && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.proudestProject}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="biggestTechnicalChallenge">
                        What was your biggest technical challenge?{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="biggestTechnicalChallenge"
                        rows={3}
                        value={form.biggestTechnicalChallenge}
                        onChange={(e) =>
                          updateField("biggestTechnicalChallenge", e.target.value)
                        }
                        placeholder="Describe the bottleneck, debugging approach, and resolution..."
                        className={inputCls(Boolean(errors.biggestTechnicalChallenge))}
                      />
                      {errors.biggestTechnicalChallenge && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.biggestTechnicalChallenge}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6 */}
              {step === 6 && (
                <div className="space-y-8">
                  {/* Education */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-primary-start dark:text-accent" />
                        Education History ({form.education.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateField("education", [...form.education, newEducation()])
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-primary-start text-white"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Education
                      </button>
                    </div>

                    {form.education.map((edu, idx) => (
                      <div
                        key={edu.id}
                        className="rounded-2xl border border-slate-200 dark:border-white/15 bg-white/60 dark:bg-slate-900/50 p-4 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-primary-start dark:text-accent">
                            Education #{idx + 1}
                          </span>
                          {form.education.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateField(
                                  "education",
                                  form.education.filter((e) => e.id !== edu.id)
                                )
                              }
                              className="text-xs text-rose-500 font-semibold hover:underline"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4">
                          <div>
                            <label className={labelCls}>
                              University / Institution{" "}
                              <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={edu.institution}
                              onChange={(e) => {
                                const next = [...form.education];
                                next[idx] = { ...edu, institution: e.target.value };
                                updateField("education", next);
                              }}
                              placeholder="e.g., IIT / NIT / University"
                              className={inputCls(
                                Boolean(errors[`education.${idx}.institution`])
                              )}
                            />
                          </div>

                          <div>
                            <label className={labelCls}>
                              Degree <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={edu.degree}
                              onChange={(e) => {
                                const next = [...form.education];
                                next[idx] = { ...edu, degree: e.target.value };
                                updateField("education", next);
                              }}
                              placeholder="e.g., B.Tech / M.Sc / BCA"
                              className={inputCls(Boolean(errors[`education.${idx}.degree`]))}
                            />
                          </div>

                          <div>
                            <label className={labelCls}>
                              Specialization <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={edu.specialization}
                              onChange={(e) => {
                                const next = [...form.education];
                                next[idx] = { ...edu, specialization: e.target.value };
                                updateField("education", next);
                              }}
                              placeholder="e.g., Computer Science & AI"
                              className={inputCls(
                                Boolean(errors[`education.${idx}.specialization`])
                              )}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          <div>
                            <label className={labelCls}>
                              Start Year <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={edu.startYear}
                              onChange={(e) => {
                                const next = [...form.education];
                                next[idx] = { ...edu, startYear: e.target.value };
                                updateField("education", next);
                              }}
                              placeholder="2022"
                              className={inputCls(
                                Boolean(errors[`education.${idx}.startYear`])
                              )}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>
                              Graduation Year <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={edu.graduationYear}
                              onChange={(e) => {
                                const next = [...form.education];
                                next[idx] = { ...edu, graduationYear: e.target.value };
                                updateField("education", next);
                              }}
                              placeholder="2026"
                              className={inputCls(
                                Boolean(errors[`education.${idx}.graduationYear`])
                              )}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>
                              Status <span className="text-rose-500">*</span>
                            </label>
                            <select
                              value={edu.status}
                              onChange={(e) => {
                                const next = [...form.education];
                                next[idx] = {
                                  ...edu,
                                  status: e.target.value as EducationEntry["status"],
                                };
                                updateField("education", next);
                              }}
                              className={inputCls()}
                            >
                              <option value="Completed">Completed</option>
                              <option value="Pursuing">Pursuing</option>
                              <option value="Deferred">Deferred</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelCls}>CGPA / % (Optional)</label>
                            <input
                              type="text"
                              value={edu.grade || ""}
                              onChange={(e) => {
                                const next = [...form.education];
                                next[idx] = { ...edu, grade: e.target.value };
                                updateField("education", next);
                              }}
                              placeholder="8.9 CGPA / 88%"
                              className={inputCls()}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Certifications */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Award className="w-4 h-4 text-primary-start dark:text-accent" />
                        Certifications ({form.certifications.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateField("certifications", [
                            ...form.certifications,
                            newCertification(),
                          ])
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-primary-start/40 text-primary-start dark:text-accent hover:bg-primary-start/10"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Certification
                      </button>
                    </div>

                    {form.certifications.length === 0 ? (
                      <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-white/15 text-xs text-slate-500 dark:text-slate-400 text-center">
                        No certifications added yet. Click &quot;Add Certification&quot; to include verified credentials (optional).
                      </div>
                    ) : (
                      form.certifications.map((cert, idx) => (
                        <div
                          key={cert.id}
                          className="rounded-2xl border border-slate-200 dark:border-white/15 bg-white/60 dark:bg-slate-900/50 p-4 space-y-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-primary-start dark:text-accent">
                              Certification #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateField(
                                  "certifications",
                                  form.certifications.filter((c) => c.id !== cert.id)
                                )
                              }
                              className="text-xs text-rose-500 font-semibold hover:underline"
                            >
                              Remove
                            </button>
                          </div>

                          <div className="grid sm:grid-cols-3 gap-4">
                            <div>
                              <label className={labelCls}>
                                Certificate Name <span className="text-rose-500">*</span>
                              </label>
                              <input
                                type="text"
                                value={cert.name}
                                onChange={(e) => {
                                  const next = [...form.certifications];
                                  next[idx] = { ...cert, name: e.target.value };
                                  updateField("certifications", next);
                                }}
                                placeholder="e.g., Google Cloud Professional ML Engineer"
                                className={inputCls(
                                  Boolean(errors[`certifications.${idx}.name`])
                                )}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>
                                Issuing Organization{" "}
                                <span className="text-rose-500">*</span>
                              </label>
                              <input
                                type="text"
                                value={cert.issuingOrganization}
                                onChange={(e) => {
                                  const next = [...form.certifications];
                                  next[idx] = {
                                    ...cert,
                                    issuingOrganization: e.target.value,
                                  };
                                  updateField("certifications", next);
                                }}
                                placeholder="e.g., Google Cloud / DeepLearning.AI"
                                className={inputCls(
                                  Boolean(
                                    errors[`certifications.${idx}.issuingOrganization`]
                                  )
                                )}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>
                                Issue Date <span className="text-rose-500">*</span>
                              </label>
                              <input
                                type="text"
                                value={cert.issueDate}
                                onChange={(e) => {
                                  const next = [...form.certifications];
                                  next[idx] = { ...cert, issueDate: e.target.value };
                                  updateField("certifications", next);
                                }}
                                placeholder="e.g., Mar 2025"
                                className={inputCls(
                                  Boolean(errors[`certifications.${idx}.issueDate`])
                                )}
                              />
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <label className={labelCls}>Credential ID</label>
                              <input
                                type="text"
                                value={cert.credentialId || ""}
                                onChange={(e) => {
                                  const next = [...form.certifications];
                                  next[idx] = { ...cert, credentialId: e.target.value };
                                  updateField("certifications", next);
                                }}
                                placeholder="Optional credential ID"
                                className={inputCls()}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Verification URL</label>
                              <input
                                type="url"
                                value={cert.verificationUrl || ""}
                                onChange={(e) => {
                                  const next = [...form.certifications];
                                  next[idx] = {
                                    ...cert,
                                    verificationUrl: e.target.value,
                                  };
                                  updateField("certifications", next);
                                }}
                                placeholder="https://www.credly.com/..."
                                className={inputCls()}
                              />
                            </div>
                          </div>

                          <DragDropUpload
                            kind="certificate"
                            label="Certificate File Upload (Optional)"
                            helperText="PDF, PNG, or JPG up to 5 MB"
                            uploaded={
                              cert.attachmentId
                                ? {
                                    id: cert.attachmentId,
                                    name: cert.attachmentName || "Certificate file",
                                  }
                                : null
                            }
                            onUploaded={(meta: UploadedAttachmentMeta) => {
                              const next = [...form.certifications];
                              next[idx] = {
                                ...cert,
                                attachmentId: meta.id,
                                attachmentName: meta.originalName,
                              };
                              updateField("certifications", next);
                            }}
                            onRemoved={() => {
                              const next = [...form.certifications];
                              next[idx] = {
                                ...cert,
                                attachmentId: "",
                                attachmentName: "",
                              };
                              updateField("certifications", next);
                            }}
                          />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* STEP 7 */}
              {step === 7 && (
                <div className="space-y-6">
                  <div>
                    <span className={labelCls}>
                      Are you a fresher or experienced candidate?{" "}
                      <span className="text-rose-500">*</span>
                    </span>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {(["Fresher", "Experienced"] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => updateField("experienceLevel", lvl)}
                          className={`p-4 rounded-2xl border text-left transition-all ${
                            form.experienceLevel === lvl
                              ? "bg-primary-start text-white border-primary-start shadow-md"
                              : "bg-white/70 dark:bg-slate-900/60 border-slate-300/80 dark:border-white/15 text-slate-800 dark:text-slate-100"
                          }`}
                        >
                          <div className="font-bold text-sm">{lvl}</div>
                          <div
                            className={`text-xs mt-1 ${
                              form.experienceLevel === lvl
                                ? "text-white/85"
                                : "text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {lvl === "Fresher"
                              ? "Student, recent graduate, or transitioning with academic/internship experience"
                              : "Full-time industry work experience in a professional organization"}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {form.experienceLevel === "Fresher" && (
                    <div className="p-4 rounded-2xl border border-amber-500/35 bg-amber-500/10 text-xs sm:text-sm text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-300" />
                      <div>
                        <strong>Eligibility Notice:</strong> Standard roles require a{" "}
                        <strong>minimum of 3 years continuous experience in one company</strong>.
                        You may still submit as a Fresher for Internship / Fellowship consideration, or switch to Experienced if you meet the 3-year tenure requirement.
                      </div>
                    </div>
                  )}

                  {form.experienceLevel === "Experienced" && (
                    <div className="space-y-4 p-4 sm:p-5 rounded-2xl border border-primary-start/25 bg-primary-start/5 dark:bg-slate-900/50">
                      <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 space-y-3">
                        <div className="text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-200">
                          * Minimum 3 Years Experience in One Company Verification
                        </div>
                        <div className="grid sm:grid-cols-3 gap-3">
                          <div>
                            <span className={labelCls}>
                              3+ Years in One Company?{" "}
                              <span className="text-rose-500">*</span>
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              {(["Yes", "No"] as const).map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    updateField("minThreeYearsInOneCompany", opt)
                                  }
                                  className={`py-2 rounded-xl border text-xs font-semibold transition-all ${
                                    form.minThreeYearsInOneCompany === opt
                                      ? "bg-primary-start text-white border-primary-start"
                                      : "bg-white dark:bg-slate-900 border-slate-300 dark:border-white/15"
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                            {errors.minThreeYearsInOneCompany && (
                              <p className="text-xs text-rose-500 mt-1">
                                {errors.minThreeYearsInOneCompany}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              className={labelCls}
                              htmlFor="longestSingleCompanyYears"
                            >
                              Longest Tenure (Years){" "}
                              <span className="text-rose-500">*</span>
                            </label>
                            <input
                              id="longestSingleCompanyYears"
                              type="number"
                              step="0.5"
                              min="0"
                              value={form.longestSingleCompanyYears || ""}
                              onChange={(e) =>
                                updateField(
                                  "longestSingleCompanyYears",
                                  e.target.value
                                )
                              }
                              placeholder="e.g., 3.5"
                              className={inputCls(
                                Boolean(errors.longestSingleCompanyYears)
                              )}
                            />
                            {errors.longestSingleCompanyYears && (
                              <p className="text-xs text-rose-500 mt-1">
                                {errors.longestSingleCompanyYears}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              className={labelCls}
                              htmlFor="longestTenureCompanyName"
                            >
                              Company Name (3+ Yrs){" "}
                              <span className="text-rose-500">*</span>
                            </label>
                            <input
                              id="longestTenureCompanyName"
                              type="text"
                              value={form.longestTenureCompanyName || ""}
                              onChange={(e) =>
                                updateField(
                                  "longestTenureCompanyName",
                                  e.target.value
                                )
                              }
                              placeholder="e.g., Infosys / Acme Corp"
                              className={inputCls(
                                Boolean(errors.longestTenureCompanyName)
                              )}
                            />
                            {errors.longestTenureCompanyName && (
                              <p className="text-xs text-rose-500 mt-1">
                                {errors.longestTenureCompanyName}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls} htmlFor="totalExperience">
                            Total Professional Experience{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <input
                            id="totalExperience"
                            type="text"
                            value={form.totalExperience || ""}
                            onChange={(e) =>
                              updateField("totalExperience", e.target.value)
                            }
                            placeholder="e.g., 2.5 years"
                            className={inputCls(Boolean(errors.totalExperience))}
                          />
                          {errors.totalExperience && (
                            <p className="text-xs text-rose-500 mt-1">
                              {errors.totalExperience}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelCls} htmlFor="employmentDuration">
                            Employment Duration{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <input
                            id="employmentDuration"
                            type="text"
                            value={form.employmentDuration || ""}
                            onChange={(e) =>
                              updateField("employmentDuration", e.target.value)
                            }
                            placeholder="e.g., Jun 2024 – Present"
                            className={inputCls(Boolean(errors.employmentDuration))}
                          />
                          {errors.employmentDuration && (
                            <p className="text-xs text-rose-500 mt-1">
                              {errors.employmentDuration}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls} htmlFor="previousOrganization">
                            Previous / Current Organization{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <input
                            id="previousOrganization"
                            type="text"
                            value={form.previousOrganization || ""}
                            onChange={(e) =>
                              updateField("previousOrganization", e.target.value)
                            }
                            placeholder="e.g., Acme AI Labs"
                            className={inputCls(Boolean(errors.previousOrganization))}
                          />
                          {errors.previousOrganization && (
                            <p className="text-xs text-rose-500 mt-1">
                              {errors.previousOrganization}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className={labelCls} htmlFor="previousDesignation">
                            Previous Job Designation{" "}
                            <span className="text-rose-500">*</span>
                          </label>
                          <input
                            id="previousDesignation"
                            type="text"
                            value={form.previousDesignation || ""}
                            onChange={(e) =>
                              updateField("previousDesignation", e.target.value)
                            }
                            placeholder="e.g., Software Engineer II"
                            className={inputCls(Boolean(errors.previousDesignation))}
                          />
                          {errors.previousDesignation && (
                            <p className="text-xs text-rose-500 mt-1">
                              {errors.previousDesignation}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className={labelCls} htmlFor="keyAchievements">
                          Key Achievements <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                          id="keyAchievements"
                          rows={3}
                          value={form.keyAchievements || ""}
                          onChange={(e) =>
                            updateField("keyAchievements", e.target.value)
                          }
                          placeholder="Quantifiable impact, features shipped, cost or latency improvements..."
                          className={inputCls(Boolean(errors.keyAchievements))}
                        />
                        {errors.keyAchievements && (
                          <p className="text-xs text-rose-500 mt-1">
                            {errors.keyAchievements}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className={labelCls} htmlFor="reasonForLeaving">
                          Reason for Seeking a New Opportunity{" "}
                          <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                          id="reasonForLeaving"
                          rows={2}
                          value={form.reasonForLeaving || ""}
                          onChange={(e) =>
                            updateField("reasonForLeaving", e.target.value)
                          }
                          placeholder="Looking for deeper AI product challenges, ownership, growth..."
                          className={inputCls(Boolean(errors.reasonForLeaving))}
                        />
                        {errors.reasonForLeaving && (
                          <p className="text-xs text-rose-500 mt-1">
                            {errors.reasonForLeaving}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className={labelCls} htmlFor="internshipExperience">
                      Internship Experience{" "}
                      {form.experienceLevel === "Fresher" ? "(Recommended)" : "(Optional)"}
                    </label>
                    <textarea
                      id="internshipExperience"
                      rows={3}
                      value={form.internshipExperience || ""}
                      onChange={(e) =>
                        updateField("internshipExperience", e.target.value)
                      }
                      placeholder="Summarize any internships, fellowships, open-source programs, or write 'None' if first role..."
                      className={inputCls()}
                    />
                  </div>
                </div>
              )}

              {/* STEP 8 */}
              {step === 8 && (
                <div className="space-y-5">
                  <div>
                    <label className={labelCls} htmlFor="previousRolesResponsibilities">
                      Describe your previous roles and responsibilities{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="previousRolesResponsibilities"
                      rows={3}
                      value={form.previousRolesResponsibilities}
                      onChange={(e) =>
                        updateField("previousRolesResponsibilities", e.target.value)
                      }
                      placeholder={
                        form.experienceLevel === "Fresher"
                          ? "Describe responsibilities from internships, hackathons, capstone projects, or campus tech clubs..."
                          : "Describe your core ownership areas, architecture reviews, and cross-team responsibilities..."
                      }
                      className={inputCls(Boolean(errors.previousRolesResponsibilities))}
                    />
                    {errors.previousRolesResponsibilities && (
                      <p className="text-xs text-rose-500 mt-1">
                        {errors.previousRolesResponsibilities}
                      </p>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} htmlFor="handlingDeadlines">
                        How do you handle challenging deadlines?{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="handlingDeadlines"
                        rows={3}
                        value={form.handlingDeadlines}
                        onChange={(e) =>
                          updateField("handlingDeadlines", e.target.value)
                        }
                        placeholder="Prioritization, scope slicing, proactive communication..."
                        className={inputCls(Boolean(errors.handlingDeadlines))}
                      />
                      {errors.handlingDeadlines && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.handlingDeadlines}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="difficultProblemSolved">
                        Describe a difficult problem you solved{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="difficultProblemSolved"
                        rows={3}
                        value={form.difficultProblemSolved}
                        onChange={(e) =>
                          updateField("difficultProblemSolved", e.target.value)
                        }
                        placeholder="Root cause, trade-offs evaluated, and final outcome..."
                        className={inputCls(Boolean(errors.difficultProblemSolved))}
                      />
                      {errors.difficultProblemSolved && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.difficultProblemSolved}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4 items-start">
                    <div>
                      <span className={labelCls}>
                        Have you ever led a team?{" "}
                        <span className="text-rose-500">*</span>
                      </span>
                      <div className="grid grid-cols-2 gap-3">
                        {(["Yes", "No"] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField("ledTeam", opt)}
                            className={`py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                              form.ledTeam === opt
                                ? "bg-primary-start text-white border-primary-start"
                                : "bg-white/70 dark:bg-slate-900/60 border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className={labelCls}>
                        Are you comfortable working independently?{" "}
                        <span className="text-rose-500">*</span>
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        {(["Yes", "With guidance", "Prefer collaborative"] as const).map(
                          (opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => updateField("comfortableIndependent", opt)}
                              className={`py-2.5 px-2 rounded-xl border text-xs font-semibold transition-all ${
                                form.comfortableIndependent === opt
                                  ? "bg-primary-start text-white border-primary-start"
                                  : "bg-white/70 dark:bg-slate-900/60 border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-slate-200"
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {form.ledTeam === "Yes" && (
                    <div>
                      <label className={labelCls} htmlFor="teamLeadershipDetails">
                        Tell us about your team leadership experience{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="teamLeadershipDetails"
                        rows={2}
                        value={form.teamLeadershipDetails || ""}
                        onChange={(e) =>
                          updateField("teamLeadershipDetails", e.target.value)
                        }
                        placeholder="Team size, mentoring, sprint coordination, and outcomes..."
                        className={inputCls(Boolean(errors.teamLeadershipDetails))}
                      />
                      {errors.teamLeadershipDetails && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.teamLeadershipDetails}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} htmlFor="handlingDisagreements">
                        How do you handle disagreements within a team?{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="handlingDisagreements"
                        rows={3}
                        value={form.handlingDisagreements}
                        onChange={(e) =>
                          updateField("handlingDisagreements", e.target.value)
                        }
                        placeholder="Active listening, data-driven RFCs, disagree and commit..."
                        className={inputCls(Boolean(errors.handlingDisagreements))}
                      />
                      {errors.handlingDisagreements && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.handlingDisagreements}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="managingMultipleTasks">
                        How do you manage multiple tasks simultaneously?{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        id="managingMultipleTasks"
                        rows={3}
                        value={form.managingMultipleTasks}
                        onChange={(e) =>
                          updateField("managingMultipleTasks", e.target.value)
                        }
                        placeholder="Time-blocking, impact vs urgency triage, clear milestones..."
                        className={inputCls(Boolean(errors.managingMultipleTasks))}
                      />
                      {errors.managingMultipleTasks && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.managingMultipleTasks}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="companyContribution">
                      What contribution can you bring to our company?{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="companyContribution"
                      rows={3}
                      value={form.companyContribution}
                      onChange={(e) =>
                        updateField("companyContribution", e.target.value)
                      }
                      placeholder="How will your strengths accelerate our product quality, AI capabilities, or growth?"
                      className={inputCls(Boolean(errors.companyContribution))}
                    />
                    {errors.companyContribution && (
                      <p className="text-xs text-rose-500 mt-1">
                        {errors.companyContribution}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 9 */}
              {step === 9 && (
                <div className="space-y-5">
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls} htmlFor="earliestJoiningDate">
                        Earliest Available Joining Date{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="earliestJoiningDate"
                        type="date"
                        value={form.earliestJoiningDate}
                        onChange={(e) =>
                          updateField("earliestJoiningDate", e.target.value)
                        }
                        className={inputCls(Boolean(errors.earliestJoiningDate))}
                      />
                      {errors.earliestJoiningDate && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.earliestJoiningDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="noticePeriod">
                        Notice Period <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="noticePeriod"
                        value={form.noticePeriod}
                        onChange={(e) => updateField("noticePeriod", e.target.value)}
                        className={inputCls(Boolean(errors.noticePeriod))}
                      >
                        <option value="Immediate">Immediate</option>
                        <option value="15 Days">15 Days</option>
                        <option value="30 Days">30 Days</option>
                        <option value="60 Days">60 Days</option>
                        <option value="90 Days">90 Days</option>
                        <option value="Flexible">Flexible</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="weeklyAvailability">
                        Weekly Availability <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="weeklyAvailability"
                        type="text"
                        value={form.weeklyAvailability}
                        onChange={(e) =>
                          updateField("weeklyAvailability", e.target.value)
                        }
                        placeholder="e.g., 40 hours/week"
                        className={inputCls(Boolean(errors.weeklyAvailability))}
                      />
                      {errors.weeklyAvailability && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.weeklyAvailability}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="preferredWorkingHours">
                      Preferred Working Hours <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="preferredWorkingHours"
                      type="text"
                      value={form.preferredWorkingHours}
                      onChange={(e) =>
                        updateField("preferredWorkingHours", e.target.value)
                      }
                      placeholder="e.g., 10:00 AM – 7:00 PM IST / Async + 4h overlap"
                      className={inputCls(Boolean(errors.preferredWorkingHours))}
                    />
                    {errors.preferredWorkingHours && (
                      <p className="text-xs text-rose-500 mt-1">
                        {errors.preferredWorkingHours}
                      </p>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-900/50 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        Expected Salary or Stipend (Optional)
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        You may leave amount blank
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <label className={labelCls} htmlFor="currency">
                          Currency
                        </label>
                        <select
                          id="currency"
                          value={form.expectedCompensationCurrency || "INR"}
                          onChange={(e) =>
                            updateField("expectedCompensationCurrency", e.target.value)
                          }
                          className={inputCls()}
                        >
                          {CURRENCIES.map((cur) => (
                            <option key={cur} value={cur}>
                              {cur}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className={labelCls} htmlFor="amount">
                          Expected Amount
                        </label>
                        <input
                          id="amount"
                          type="text"
                          value={form.expectedCompensationAmount || ""}
                          onChange={(e) =>
                            updateField("expectedCompensationAmount", e.target.value)
                          }
                          placeholder="e.g., 12,00,000 or 35,000"
                          className={inputCls()}
                        />
                      </div>

                      <div>
                        <label className={labelCls} htmlFor="period">
                          Period
                        </label>
                        <select
                          id="period"
                          value={form.expectedCompensationPeriod || "Annual"}
                          onChange={(e) =>
                            updateField(
                              "expectedCompensationPeriod",
                              e.target.value as "Annual" | "Monthly" | "Hourly"
                            )
                          }
                          className={inputCls()}
                        >
                          <option value="Annual">Annual</option>
                          <option value="Monthly">Monthly (Stipend/Salary)</option>
                          <option value="Hourly">Hourly</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <span className={labelCls}>
                        Are your salary expectations negotiable?{" "}
                        <span className="text-rose-500">*</span>
                      </span>
                      <div className="grid grid-cols-3 gap-3">
                        {(["Yes", "No", "Open"] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => updateField("salaryNegotiable", opt)}
                            className={`py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                              form.salaryNegotiable === opt
                                ? "bg-primary-start text-white border-primary-start"
                                : "bg-white dark:bg-slate-900 border-slate-300/80 dark:border-white/15 text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="longTermCareerGoals">
                      Long-Term Career Goals <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="longTermCareerGoals"
                      rows={3}
                      value={form.longTermCareerGoals}
                      onChange={(e) =>
                        updateField("longTermCareerGoals", e.target.value)
                      }
                      placeholder="Where do you see yourself growing over the next 2–5 years?"
                      className={inputCls(Boolean(errors.longTermCareerGoals))}
                    />
                    {errors.longTermCareerGoals && (
                      <p className="text-xs text-rose-500 mt-1">
                        {errors.longTermCareerGoals}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 10 */}
              {step === 10 && (
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <DragDropUpload
                      kind="resume"
                      label="Resume / CV Upload"
                      helperText="PDF, DOC, or DOCX up to 5 MB (automatically malware-scanned)"
                      accept=".pdf,.doc,.docx"
                      required
                      uploaded={
                        form.resumeAttachmentId
                          ? {
                              id: form.resumeAttachmentId,
                              name: form.resumeFileName || "Resume uploaded",
                            }
                          : null
                      }
                      onUploaded={(meta) => {
                        updateField("resumeAttachmentId", meta.id);
                        updateField("resumeFileName", meta.originalName);
                      }}
                      onRemoved={() => {
                        updateField("resumeAttachmentId", "");
                        updateField("resumeFileName", "");
                      }}
                      error={errors.resumeAttachmentId}
                    />

                    <DragDropUpload
                      kind="cover_letter"
                      label="Cover Letter File (Optional)"
                      helperText="PDF, DOC, or DOCX up to 5 MB"
                      accept=".pdf,.doc,.docx"
                      uploaded={
                        form.coverLetterAttachmentId
                          ? {
                              id: form.coverLetterAttachmentId,
                              name: form.coverLetterFileName || "Cover letter",
                            }
                          : null
                      }
                      onUploaded={(meta) => {
                        updateField("coverLetterAttachmentId", meta.id);
                        updateField("coverLetterFileName", meta.originalName);
                      }}
                      onRemoved={() => {
                        updateField("coverLetterAttachmentId", "");
                        updateField("coverLetterFileName", "");
                      }}
                    />
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="coverLetterText">
                      Cover Letter Note (Optional)
                    </label>
                    <textarea
                      id="coverLetterText"
                      rows={3}
                      value={form.coverLetterText || ""}
                      onChange={(e) => updateField("coverLetterText", e.target.value)}
                      placeholder="Write a brief cover letter or highlight anything extra..."
                      className={inputCls()}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls} htmlFor="portfolioUrl">
                        Portfolio Website URL
                      </label>
                      <input
                        id="portfolioUrl"
                        type="url"
                        value={form.portfolioUrl || ""}
                        onChange={(e) => updateField("portfolioUrl", e.target.value)}
                        placeholder="https://yourportfolio.dev"
                        className={inputCls(Boolean(errors.portfolioUrl))}
                      />
                      {errors.portfolioUrl && (
                        <p className="text-xs text-rose-500 mt-1">
                          {errors.portfolioUrl}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className={labelCls} htmlFor="referralSource">
                        How did you hear about us?{" "}
                        <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="referralSource"
                        value={form.referralSource}
                        onChange={(e) => updateField("referralSource", e.target.value)}
                        className={inputCls(Boolean(errors.referralSource))}
                      >
                        {REFERRAL_SOURCES.map((src) => (
                          <option key={src} value={src}>
                            {src}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Additional Supporting Documents */}
                  <div className="space-y-3">
                    <DragDropUpload
                      kind="supporting"
                      label="Additional Supporting Documents (Optional, up to 5 files)"
                      helperText="Portfolio deck, research papers, recommendation letters (PDF/DOCX/Images, max 5 MB)"
                      uploaded={null}
                      onUploaded={(meta) => {
                        if (form.supportingAttachmentIds.length >= 5) return;
                        updateField("supportingAttachmentIds", [
                          ...form.supportingAttachmentIds,
                          meta.id,
                        ]);
                        updateField("supportingAttachmentsMeta", [
                          ...(form.supportingAttachmentsMeta || []),
                          { id: meta.id, name: meta.originalName },
                        ]);
                      }}
                    />

                    {form.supportingAttachmentsMeta &&
                      form.supportingAttachmentsMeta.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {form.supportingAttachmentsMeta.map((doc) => (
                            <span
                              key={doc.id}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {doc.name}
                              <button
                                type="button"
                                onClick={() => {
                                  updateField(
                                    "supportingAttachmentIds",
                                    form.supportingAttachmentIds.filter(
                                      (id) => id !== doc.id
                                    )
                                  );
                                  updateField(
                                    "supportingAttachmentsMeta",
                                    (form.supportingAttachmentsMeta || []).filter(
                                      (item) => item.id !== doc.id
                                    )
                                  );
                                }}
                                className="hover:text-rose-500"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                  </div>

                  <div>
                    <label className={labelCls} htmlFor="additionalComments">
                      Additional Comments (Optional)
                    </label>
                    <textarea
                      id="additionalComments"
                      rows={2}
                      value={form.additionalComments || ""}
                      onChange={(e) =>
                        updateField("additionalComments", e.target.value)
                      }
                      placeholder="Anything else you'd like our hiring team to know..."
                      className={inputCls()}
                    />
                  </div>

                  {/* Full Preview */}
                  <ApplicationPreview data={form} onJumpToStep={handleJumpStep} />

                  {/* Human Verification CAPTCHA */}
                  <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/5 dark:bg-slate-900/70 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                        <Shield className="w-4 h-4 text-primary-start dark:text-accent" />
                        Security Verification (CAPTCHA)
                      </div>
                      <button
                        type="button"
                        onClick={fetchCaptcha}
                        disabled={captchaLoading}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary-start dark:text-accent hover:underline"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${
                            captchaLoading ? "animate-spin" : ""
                          }`}
                        />
                        New Challenge
                      </button>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-white/15 font-mono text-sm font-bold text-slate-900 dark:text-white">
                        {captcha?.question || "Loading verification..."}
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={captchaAnswer}
                        onChange={(e) => setCaptchaAnswer(e.target.value)}
                        placeholder="Enter numeric answer"
                        className="sm:w-48 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white outline-none focus:border-primary-start"
                      />
                    </div>
                  </div>

                  {/* Mandatory Consent */}
                  <div
                    className={`p-4 rounded-2xl border ${
                      errors.consentAccepted
                        ? "border-rose-500 bg-rose-500/5"
                        : "border-slate-200 dark:border-white/15 bg-white/70 dark:bg-slate-900/60"
                    }`}
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.consentAccepted}
                        onChange={(e) =>
                          updateField("consentAccepted", e.target.checked)
                        }
                        className="mt-1 w-4 h-4 rounded accent-blue-600 shrink-0"
                      />
                      <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        I confirm that the information provided is accurate and consent
                        to the processing of my application data for recruitment
                        purposes, as described in the{" "}
                        <button
                          type="button"
                          onClick={() => setPrivacyOpen(true)}
                          className="font-semibold text-primary-start dark:text-accent underline"
                        >
                          Privacy Policy
                        </button>
                        .
                      </span>
                    </label>
                    {errors.consentAccepted && (
                      <p className="text-xs text-rose-500 mt-2 font-medium">
                        {errors.consentAccepted}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                      Security Notice: We never ask for Aadhaar numbers, PAN numbers,
                      bank details, or fees during the application process.
                    </p>
                  </div>

                  {submitError && (
                    <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-sm flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Footer */}
        <div className="mt-8 pt-5 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <Button3D
            type="button"
            variant="outline"
            disabled={step === 1 || submitting}
            onClick={handlePrev}
            className="disabled:opacity-40"
          >
            <ArrowLeft className="w-4 h-4" /> Previous
          </Button3D>

          {step < 10 ? (
            <Button3D type="button" variant="primary" onClick={handleNext}>
              Next Step <ArrowRight className="w-4 h-4" />
            </Button3D>
          ) : (
            <Button3D
              type="button"
              variant="primary"
              disabled={submitting}
              onClick={handleSubmitApplication}
              className="min-w-[200px]"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Submitting Application...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Submit Application
                </>
              )}
            </Button3D>
          )}
        </div>
      </GlassCard>

      {/* Save Draft Modal */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Save & Resume Securely
              </h3>
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {savedDraftInfo ? (
              <div className="space-y-3 text-sm">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                  Draft saved securely until{" "}
                  {new Date(savedDraftInfo.expiresAt).toLocaleDateString()}.
                  {savedDraftInfo.emailDispatched &&
                    " A resume link was also emailed to you."}
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-500 block mb-1">
                    Your Secure Resume Token
                  </span>
                  <code className="block p-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 text-xs font-mono break-all select-all">
                    {savedDraftInfo.resumeToken}
                  </code>
                </div>
                <Button3D
                  variant="primary"
                  className="w-full"
                  onClick={() => {
                    const url = `${window.location.origin}/careers/apply?resume=${encodeURIComponent(
                      savedDraftInfo.resumeToken
                    )}`;
                    navigator.clipboard?.writeText(url);
                  }}
                >
                  Copy Direct Resume Link
                </Button3D>
              </div>
            ) : (
              <form onSubmit={handleSaveDraftServer} className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  We will store your progress encrypted on the server for 14 days and
                  generate a secure resume link.
                </p>
                <div>
                  <label className={labelCls}>Email Address</label>
                  <input
                    type="email"
                    required
                    value={saveEmail}
                    onChange={(e) => setSaveEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputCls()}
                  />
                </div>
                {draftFeedback && (
                  <p className="text-xs text-rose-500">{draftFeedback}</p>
                )}
                <Button3D
                  type="submit"
                  variant="primary"
                  disabled={savingDraft}
                  className="w-full"
                >
                  {savingDraft ? "Saving..." : "Generate Secure Resume Link"}
                </Button3D>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Resume Draft Modal */}
      {isResumeModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Resume Saved Application
              </h3>
              <button
                type="button"
                onClick={() => setIsResumeModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className={labelCls}>Resume Token</label>
                <input
                  type="text"
                  value={resumeTokenInput}
                  onChange={(e) => setResumeTokenInput(e.target.value)}
                  placeholder="rsm_..."
                  className={inputCls()}
                />
              </div>
              <div>
                <label className={labelCls}>Email Address</label>
                <input
                  type="email"
                  value={resumeEmailInput}
                  onChange={(e) => setResumeEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className={inputCls()}
                />
              </div>
              {draftFeedback && (
                <p className="text-xs text-rose-500">{draftFeedback}</p>
              )}
              <Button3D
                type="button"
                variant="primary"
                disabled={loadingDraft}
                onClick={() => loadRemoteDraft(resumeTokenInput, resumeEmailInput)}
                className="w-full"
              >
                {loadingDraft ? "Restoring..." : "Restore Application"}
              </Button3D>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {privacyOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Recruitment Privacy & Data Retention Policy
              </h3>
              <button
                type="button"
                onClick={() => setPrivacyOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-3 leading-relaxed">
              <p>
                <strong>Purpose of Processing:</strong> Information and documents
                submitted through this portal are processed strictly for evaluating
                your candidacy, scheduling interviews, and communicating application
                status updates.
              </p>
              <p>
                <strong>Data Minimization:</strong> We do not collect Aadhaar numbers,
                PAN numbers, passport numbers, or bank details during the application
                process.
              </p>
              <p>
                <strong>Security Controls:</strong> Uploaded resumes and documents
                undergo signature verification and malware scanning, are stored outside
                public web directories, and are accessible only to authorized
                recruitment administrators via role-based access control and audit logs.
              </p>
              <p>
                <strong>Retention & Deletion:</strong> Candidate records are retained
                for up to 365 days unless deletion is requested earlier by contacting
                our recruitment team.
              </p>
            </div>
            <Button3D
              variant="primary"
              className="w-full"
              onClick={() => setPrivacyOpen(false)}
            >
              Close
            </Button3D>
          </div>
        </div>
      )}
    </div>
  );
}
