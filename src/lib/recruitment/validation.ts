import { z } from "zod";
import {
  EMPLOYMENT_TYPES,
  PROFICIENCY_LEVELS,
  RECRUITMENT_POSITIONS,
  WORK_MODES,
} from "@/types/recruitment";

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid http:// or https:// URL" }
  );

const optionalLinkedInSchema = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const u = new URL(val);
        return (
          (u.protocol === "http:" || u.protocol === "https:") &&
          u.hostname.toLowerCase().includes("linkedin.com")
        );
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid LinkedIn profile URL (e.g., https://linkedin.com/in/username)" }
  );

const sensitivePiiPattern =
  /\b(?:aadhaar|aadhar|pan\s*card|bank\s*account|ifsc|routing\s*number|ssn)\b/i;

function findSensitivePiiInObject(obj: unknown, pathPrefix = ""): string | null {
  if (typeof obj === "string") {
    if (sensitivePiiPattern.test(obj)) {
      return pathPrefix || "application";
    }
    return null;
  }
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      const hit = findSensitivePiiInObject(obj[i], `${pathPrefix}[${i}]`);
      if (hit) return hit;
    }
    return null;
  }
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      const hit = findSensitivePiiInObject(v, pathPrefix ? `${pathPrefix}.${k}` : k);
      if (hit) return hit;
    }
  }
  return null;
}

const safeText = (minLen: number, maxLen: number, label: string) =>
  z
    .string()
    .trim()
    .min(minLen, `${label} must be at least ${minLen} characters`)
    .max(maxLen, `${label} must be at most ${maxLen} characters`)
    .refine((val) => !sensitivePiiPattern.test(val), {
      message:
        "Please do not include Aadhaar, PAN, bank account, or government ID numbers in your application.",
    });

export const projectEntrySchema = z.object({
  id: z.string().min(1),
  name: safeText(2, 120, "Project name"),
  description: safeText(15, 2000, "Project description"),
  techStack: z.array(z.string().trim().min(1).max(60)).min(1, "Add at least one technology"),
  problemSolved: safeText(10, 1500, "Problem solved"),
  contributions: safeText(10, 1500, "Individual contributions"),
  githubUrl: optionalUrlSchema,
  liveUrl: optionalUrlSchema,
  outcome: safeText(5, 1000, "Project outcome"),
  projectType: z.enum(["Individual", "Team"]),
});

export const educationEntrySchema = z.object({
  id: z.string().min(1),
  institution: safeText(2, 160, "University or institution"),
  degree: safeText(2, 120, "Degree"),
  specialization: safeText(2, 120, "Specialization"),
  startYear: z
    .string()
    .trim()
    .regex(/^(19|20)\d{2}$/, "Enter a valid 4-digit start year"),
  graduationYear: z
    .string()
    .trim()
    .regex(/^(19|20)\d{2}$/, "Enter a valid 4-digit graduation year"),
  status: z.enum(["Completed", "Pursuing", "Deferred"]),
  grade: z.string().trim().max(40).optional().or(z.literal("")),
});

export const certificationEntrySchema = z.object({
  id: z.string().min(1),
  name: safeText(2, 160, "Certificate name"),
  issuingOrganization: safeText(2, 140, "Issuing organization"),
  issueDate: z.string().trim().min(2, "Issue date is required").max(40),
  credentialId: z.string().trim().max(120).optional().or(z.literal("")),
  verificationUrl: optionalUrlSchema,
  attachmentId: z.string().trim().max(120).optional().or(z.literal("")),
  attachmentName: z.string().trim().max(200).optional().or(z.literal("")),
});

export const careerApplicationSchema = z
  .object({
    // Step 1
    fullName: safeText(2, 120, "Full name"),
    email: z.string().trim().email("Please enter a valid email address").max(160),
    countryCode: z.string().trim().regex(/^\+\d{1,4}$/, "Select a valid country code"),
    mobileNumber: z
      .string()
      .trim()
      .regex(/^[0-9\s-]{6,16}$/, "Enter a valid mobile number (6-15 digits)"),
    headline: safeText(4, 180, "Professional headline"),
    aboutYourself: safeText(20, 2500, "Tell us about yourself"),
    whyJoinCompany: safeText(20, 2500, "Why you are interested in joining"),
    linkedinUrl: optionalLinkedInSchema,

    // Step 2
    country: safeText(2, 80, "Country"),
    state: safeText(2, 80, "State"),
    city: safeText(2, 80, "City"),
    preferredWorkLocation: safeText(2, 140, "Preferred work location"),
    workMode: z.enum(WORK_MODES),
    willingToRelocate: z.enum(["Yes", "No", "Open to discuss"]),
    workAuthorized: z.enum(["Yes", "No", "Requires sponsorship"]),

    // Step 3
    position: z.enum(RECRUITMENT_POSITIONS),
    otherPositionTitle: z.string().trim().max(120).optional().or(z.literal("")),
    employmentType: z.enum(EMPLOYMENT_TYPES),

    // Step 4
    primarySkills: z.array(z.string().trim().min(1).max(60)).min(1, "Select at least one primary technical skill"),
    programmingLanguages: z.array(z.string().trim().min(1).max(60)),
    frameworksAndTech: z.array(z.string().trim().min(1).max(60)),
    databases: z.array(z.string().trim().min(1).max(60)),
    aiAndCloudTools: z.array(z.string().trim().min(1).max(60)),
    skillProficiencies: z.record(z.string(), z.enum(PROFICIENCY_LEVELS)),
    strongestSkill: safeText(2, 140, "Strongest professional skill"),
    currentlyLearning: safeText(2, 200, "Currently learning"),

    // Step 5
    projects: z.array(projectEntrySchema).min(1, "Please add at least one project"),
    proudestProject: safeText(5, 1500, "Proudest project"),
    biggestTechnicalChallenge: safeText(15, 2000, "Biggest technical challenge"),

    // Step 6
    education: z.array(educationEntrySchema).min(1, "Please add at least one education entry"),
    certifications: z.array(certificationEntrySchema).default([]),

    // Step 7
    experienceLevel: z.enum(["Fresher", "Experienced"]),
    minThreeYearsInOneCompany: z.enum(["Yes", "No"]).optional(),
    longestSingleCompanyYears: z.string().trim().max(20).optional().or(z.literal("")),
    longestTenureCompanyName: z.string().trim().max(140).optional().or(z.literal("")),
    totalExperience: z.string().trim().max(80).optional().or(z.literal("")),
    previousOrganization: z.string().trim().max(140).optional().or(z.literal("")),
    previousDesignation: z.string().trim().max(140).optional().or(z.literal("")),
    employmentDuration: z.string().trim().max(100).optional().or(z.literal("")),
    keyAchievements: z.string().trim().max(2500).optional().or(z.literal("")),
    internshipExperience: z.string().trim().max(2000).optional().or(z.literal("")),
    reasonForLeaving: z.string().trim().max(1000).optional().or(z.literal("")),

    // Step 8
    previousRolesResponsibilities: safeText(10, 2500, "Roles and responsibilities"),
    handlingDeadlines: safeText(10, 1500, "Handling challenging deadlines"),
    difficultProblemSolved: safeText(10, 2000, "Difficult problem solved"),
    ledTeam: z.enum(["Yes", "No"]),
    teamLeadershipDetails: z.string().trim().max(1500).optional().or(z.literal("")),
    handlingDisagreements: safeText(10, 1500, "Handling team disagreements"),
    managingMultipleTasks: safeText(10, 1500, "Managing multiple tasks"),
    companyContribution: safeText(10, 2000, "Contribution to our company"),
    comfortableIndependent: z.enum(["Yes", "With guidance", "Prefer collaborative"]),

    // Step 9
    earliestJoiningDate: z.string().trim().min(4, "Earliest joining date is required").max(40),
    noticePeriod: safeText(2, 80, "Notice period"),
    preferredWorkingHours: safeText(2, 100, "Preferred working hours"),
    expectedCompensationAmount: z.string().trim().max(40).optional().or(z.literal("")),
    expectedCompensationCurrency: z.string().trim().max(12).optional().or(z.literal("")),
    expectedCompensationPeriod: z.enum(["Annual", "Monthly", "Hourly"]).optional(),
    salaryNegotiable: z.enum(["Yes", "No", "Open"]),
    weeklyAvailability: safeText(2, 80, "Weekly availability"),
    longTermCareerGoals: safeText(10, 2000, "Long-term career goals"),

    // Step 10
    resumeAttachmentId: z.string().trim().min(1, "Please upload your Resume/CV"),
    resumeFileName: z.string().trim().max(240).optional().or(z.literal("")),
    coverLetterText: z.string().trim().max(5000).optional().or(z.literal("")),
    coverLetterAttachmentId: z.string().trim().max(120).optional().or(z.literal("")),
    coverLetterFileName: z.string().trim().max(240).optional().or(z.literal("")),
    portfolioUrl: optionalUrlSchema,
    supportingAttachmentIds: z.array(z.string().trim().min(1)).max(5).default([]),
    supportingAttachmentsMeta: z
      .array(z.object({ id: z.string(), name: z.string() }))
      .optional(),
    referralSource: safeText(2, 120, "How did you hear about us"),
    additionalComments: z.string().trim().max(2000).optional().or(z.literal("")),
    consentAccepted: z.boolean().refine((v) => v === true, {
      message: "You must accept the accuracy confirmation and Privacy Policy consent.",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.position === "Other" && !data.otherPositionTitle?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["otherPositionTitle"],
        message: "Please specify the position title you are applying for",
      });
    }

    if (data.experienceLevel === "Experienced") {
      if (data.minThreeYearsInOneCompany !== "Yes") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["minThreeYearsInOneCompany"],
          message: "This position requires a minimum of 3 years continuous experience in one company",
        });
      }
      const tenureNum = Number(data.longestSingleCompanyYears || 0);
      if (!data.longestSingleCompanyYears?.trim() || Number.isNaN(tenureNum) || tenureNum < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["longestSingleCompanyYears"],
          message: "Enter at least 3 years of continuous tenure in a single company",
        });
      }
      if (!data.longestTenureCompanyName?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["longestTenureCompanyName"],
          message: "Enter the company name for your 3+ year tenure",
        });
      }
      if (!data.totalExperience?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["totalExperience"],
          message: "Total professional experience is required for experienced candidates",
        });
      }
      if (!data.previousOrganization?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["previousOrganization"],
          message: "Previous organization is required for experienced candidates",
        });
      }
      if (!data.previousDesignation?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["previousDesignation"],
          message: "Previous job designation is required for experienced candidates",
        });
      }
      if (!data.employmentDuration?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["employmentDuration"],
          message: "Employment duration is required for experienced candidates",
        });
      }
      if (!data.keyAchievements?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["keyAchievements"],
          message: "Key achievements are required for experienced candidates",
        });
      }
      if (!data.reasonForLeaving?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["reasonForLeaving"],
          message: "Reason for seeking a new opportunity is required for experienced candidates",
        });
      }
    }

    if (data.ledTeam === "Yes" && (!data.teamLeadershipDetails || data.teamLeadershipDetails.trim().length < 8)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["teamLeadershipDetails"],
        message: "Please describe your team leadership experience",
      });
    }

    const piiPath = findSensitivePiiInObject(data);
    if (piiPath) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: piiPath.split("."),
        message:
          "Please do not include Aadhaar, PAN, bank account, or government ID numbers in your application.",
      });
    }
  });

export function validateStepPayload(step: number, rawData: object) {
  const data = rawData as Record<string, unknown>;
  const errors: Record<string, string> = {};
  const setErr = (field: string, msg: string) => {
    if (!errors[field]) errors[field] = msg;
  };

  if (step === 1) {
    const s1 = z.object({
      fullName: safeText(2, 120, "Full name"),
      email: z.string().trim().email("Please enter a valid email address"),
      countryCode: z.string().trim().regex(/^\+\d{1,4}$/, "Select a country code"),
      mobileNumber: z.string().trim().regex(/^[0-9\s-]{6,16}$/, "Enter a valid mobile number"),
      headline: safeText(4, 180, "Professional headline"),
      aboutYourself: safeText(20, 2500, "Tell us about yourself"),
      whyJoinCompany: safeText(20, 2500, "Why join our company"),
      linkedinUrl: optionalLinkedInSchema,
    });
    const res = s1.safeParse(data);
    if (!res.success) {
      for (const issue of res.error.issues) {
        setErr(String(issue.path[0] || "form"), issue.message);
      }
    }
  } else if (step === 2) {
    const s2 = z.object({
      country: safeText(2, 80, "Country"),
      state: safeText(2, 80, "State"),
      city: safeText(2, 80, "City"),
      preferredWorkLocation: safeText(2, 140, "Preferred work location"),
      workMode: z.enum(WORK_MODES),
      willingToRelocate: z.enum(["Yes", "No", "Open to discuss"]),
      workAuthorized: z.enum(["Yes", "No", "Requires sponsorship"]),
    });
    const res = s2.safeParse(data);
    if (!res.success) {
      for (const issue of res.error.issues) {
        setErr(String(issue.path[0] || "form"), issue.message);
      }
    }
  } else if (step === 3) {
    const s3 = z
      .object({
        position: z.enum(RECRUITMENT_POSITIONS),
        otherPositionTitle: z.string().trim().optional(),
        employmentType: z.enum(EMPLOYMENT_TYPES),
      })
      .superRefine((v, ctx) => {
        if (v.position === "Other" && !v.otherPositionTitle?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["otherPositionTitle"],
            message: "Please specify your target role",
          });
        }
      });
    const res = s3.safeParse(data);
    if (!res.success) {
      for (const issue of res.error.issues) {
        setErr(String(issue.path[0] || "form"), issue.message);
      }
    }
  } else if (step === 4) {
    const s4 = z.object({
      primarySkills: z.array(z.string()).min(1, "Select at least one primary skill"),
      strongestSkill: safeText(2, 140, "Strongest professional skill"),
      currentlyLearning: safeText(2, 200, "Currently learning"),
    });
    const res = s4.safeParse(data);
    if (!res.success) {
      for (const issue of res.error.issues) {
        setErr(String(issue.path[0] || "form"), issue.message);
      }
    }
  } else if (step === 5) {
    const s5 = z.object({
      projects: z.array(projectEntrySchema).min(1, "Add at least one project"),
      proudestProject: safeText(5, 1500, "Proudest project"),
      biggestTechnicalChallenge: safeText(15, 2000, "Biggest technical challenge"),
    });
    const res = s5.safeParse(data);
    if (!res.success) {
      for (const issue of res.error.issues) {
        setErr(issue.path.join(".") || "projects", issue.message);
      }
    }
  } else if (step === 6) {
    const s6 = z.object({
      education: z.array(educationEntrySchema).min(1, "Add at least one education entry"),
      certifications: z.array(certificationEntrySchema).default([]),
    });
    const res = s6.safeParse(data);
    if (!res.success) {
      for (const issue of res.error.issues) {
        setErr(issue.path.join(".") || "education", issue.message);
      }
    }
  } else if (step === 7) {
    const level = data.experienceLevel;
    if (level !== "Fresher" && level !== "Experienced") {
      setErr("experienceLevel", "Select Fresher or Experienced");
    } else if (level === "Experienced") {
      if (data.minThreeYearsInOneCompany !== "Yes") {
        setErr("minThreeYearsInOneCompany", "Minimum 3 years in one company is required");
      }
      const tenureNum = Number(data.longestSingleCompanyYears || 0);
      if (!String(data.longestSingleCompanyYears || "").trim() || Number.isNaN(tenureNum) || tenureNum < 3) {
        setErr("longestSingleCompanyYears", "Must be at least 3 years in one company");
      }
      if (!String(data.longestTenureCompanyName || "").trim()) {
        setErr("longestTenureCompanyName", "Enter the company name for your 3+ year tenure");
      }
      if (!String(data.totalExperience || "").trim()) setErr("totalExperience", "Required for experienced candidates");
      if (!String(data.previousOrganization || "").trim()) setErr("previousOrganization", "Required for experienced candidates");
      if (!String(data.previousDesignation || "").trim()) setErr("previousDesignation", "Required for experienced candidates");
      if (!String(data.employmentDuration || "").trim()) setErr("employmentDuration", "Required for experienced candidates");
      if (!String(data.keyAchievements || "").trim()) setErr("keyAchievements", "Required for experienced candidates");
      if (!String(data.reasonForLeaving || "").trim()) setErr("reasonForLeaving", "Required for experienced candidates");
    }
  } else if (step === 8) {
    const s8 = z
      .object({
        previousRolesResponsibilities: safeText(10, 2500, "Roles & responsibilities"),
        handlingDeadlines: safeText(10, 1500, "Handling deadlines"),
        difficultProblemSolved: safeText(10, 2000, "Difficult problem solved"),
        ledTeam: z.enum(["Yes", "No"]),
        teamLeadershipDetails: z.string().optional(),
        handlingDisagreements: safeText(10, 1500, "Handling disagreements"),
        managingMultipleTasks: safeText(10, 1500, "Managing multiple tasks"),
        companyContribution: safeText(10, 2000, "Contribution to our company"),
        comfortableIndependent: z.enum(["Yes", "With guidance", "Prefer collaborative"]),
      })
      .superRefine((v, ctx) => {
        if (v.ledTeam === "Yes" && (!v.teamLeadershipDetails || v.teamLeadershipDetails.trim().length < 8)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["teamLeadershipDetails"],
            message: "Describe your team leadership experience",
          });
        }
      });
    const res = s8.safeParse(data);
    if (!res.success) {
      for (const issue of res.error.issues) {
        setErr(String(issue.path[0] || "form"), issue.message);
      }
    }
  } else if (step === 9) {
    const s9 = z.object({
      earliestJoiningDate: z.string().trim().min(4, "Select earliest joining date"),
      noticePeriod: safeText(2, 80, "Notice period"),
      preferredWorkingHours: safeText(2, 100, "Preferred working hours"),
      salaryNegotiable: z.enum(["Yes", "No", "Open"]),
      weeklyAvailability: safeText(2, 80, "Weekly availability"),
      longTermCareerGoals: safeText(10, 2000, "Long-term career goals"),
    });
    const res = s9.safeParse(data);
    if (!res.success) {
      for (const issue of res.error.issues) {
        setErr(String(issue.path[0] || "form"), issue.message);
      }
    }
  } else if (step === 10) {
    const s10 = z.object({
      resumeAttachmentId: z.string().trim().min(1, "Please upload your Resume/CV"),
      portfolioUrl: optionalUrlSchema,
      referralSource: safeText(2, 120, "How did you hear about us"),
      consentAccepted: z.boolean().refine((v) => v === true, {
        message: "Please accept the confirmation and Privacy Policy consent",
      }),
    });
    const res = s10.safeParse(data);
    if (!res.success) {
      for (const issue of res.error.issues) {
        setErr(String(issue.path[0] || "form"), issue.message);
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
