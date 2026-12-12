export const RECRUITMENT_POSITIONS = [
  "AI Engineer",
  "Machine Learning Engineer",
  "Data Scientist",
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Android Developer",
  "DevOps Engineer",
  "Cybersecurity Engineer",
  "UI/UX Designer",
  "Product Manager",
  "Digital Marketing Executive",
  "Business Development Executive",
  "Research Intern",
  "Other",
] as const;

export type RecruitmentPosition = (typeof RECRUITMENT_POSITIONS)[number];

export const EMPLOYMENT_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Freelance",
] as const;

export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const WORK_MODES = ["Remote", "Hybrid", "On-site"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const PROFICIENCY_LEVELS = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
] as const;
export type ProficiencyLevel = (typeof PROFICIENCY_LEVELS)[number];

export const APPLICATION_STATUSES = [
  "new",
  "under_review",
  "shortlisted",
  "interview_scheduled",
  "selected",
  "rejected",
  "withdrawn",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type AdminRole = "super_admin" | "recruiter" | "reviewer";

export interface ProjectEntry {
  id: string;
  name: string;
  description: string;
  techStack: string[];
  problemSolved: string;
  contributions: string;
  githubUrl?: string;
  liveUrl?: string;
  outcome: string;
  projectType: "Individual" | "Team";
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  specialization: string;
  startYear: string;
  graduationYear: string;
  status: "Completed" | "Pursuing" | "Deferred";
  grade?: string;
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  credentialId?: string;
  verificationUrl?: string;
  attachmentId?: string;
  attachmentName?: string;
}

export interface UploadedAttachmentMeta {
  id: string;
  kind: "resume" | "cover_letter" | "certificate" | "supporting";
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  scanStatus: "clean" | "flagged" | "rejected";
  scanSummary: string;
  createdAt: string;
}

export interface CareerApplicationPayload {
  // Step 1: Personal Introduction
  fullName: string;
  email: string;
  countryCode: string;
  mobileNumber: string;
  headline: string;
  aboutYourself: string;
  whyJoinCompany: string;
  linkedinUrl?: string;

  // Step 2: Location and Work Preferences
  country: string;
  state: string;
  city: string;
  preferredWorkLocation: string;
  workMode: WorkMode;
  willingToRelocate: "Yes" | "No" | "Open to discuss";
  workAuthorized: "Yes" | "No" | "Requires sponsorship";

  // Step 3: Position Selection
  position: RecruitmentPosition;
  otherPositionTitle?: string;
  employmentType: EmploymentType;

  // Step 4: Skills Assessment
  primarySkills: string[];
  programmingLanguages: string[];
  frameworksAndTech: string[];
  databases: string[];
  aiAndCloudTools: string[];
  skillProficiencies: Record<string, ProficiencyLevel>;
  strongestSkill: string;
  currentlyLearning: string;

  // Step 5: Projects and Portfolio
  projects: ProjectEntry[];
  proudestProject: string;
  biggestTechnicalChallenge: string;

  // Step 6: Education and Certifications
  education: EducationEntry[];
  certifications: CertificationEntry[];

  // Step 7: Professional Experience
  experienceLevel: "Fresher" | "Experienced";
  minThreeYearsInOneCompany?: "Yes" | "No";
  longestSingleCompanyYears?: string;
  longestTenureCompanyName?: string;
  totalExperience?: string;
  previousOrganization?: string;
  previousDesignation?: string;
  employmentDuration?: string;
  keyAchievements?: string;
  internshipExperience?: string;
  reasonForLeaving?: string;

  // Step 8: Responsibilities and Leadership
  previousRolesResponsibilities: string;
  handlingDeadlines: string;
  difficultProblemSolved: string;
  ledTeam: "Yes" | "No";
  teamLeadershipDetails?: string;
  handlingDisagreements: string;
  managingMultipleTasks: string;
  companyContribution: string;
  comfortableIndependent: "Yes" | "With guidance" | "Prefer collaborative";

  // Step 9: Availability and Compensation
  earliestJoiningDate: string;
  noticePeriod: string;
  preferredWorkingHours: string;
  expectedCompensationAmount?: string;
  expectedCompensationCurrency?: string;
  expectedCompensationPeriod?: "Annual" | "Monthly" | "Hourly";
  salaryNegotiable: "Yes" | "No" | "Open";
  weeklyAvailability: string;
  longTermCareerGoals: string;

  // Step 10: Documents and Final Submission
  resumeAttachmentId: string;
  resumeFileName?: string;
  coverLetterText?: string;
  coverLetterAttachmentId?: string;
  coverLetterFileName?: string;
  portfolioUrl?: string;
  supportingAttachmentIds: string[];
  supportingAttachmentsMeta?: Array<{ id: string; name: string }>;
  referralSource: string;
  additionalComments?: string;
  consentAccepted: boolean;
}

export interface InterviewScheduleRecord {
  id: string;
  scheduledAt: string;
  timezone: string;
  format: "Video" | "Phone" | "In-person";
  meetingLinkOrLocation: string;
  interviewerName: string;
  notes?: string;
  notifiedCandidate: boolean;
  createdAt: string;
  createdBy: string;
}

export interface StatusHistoryEntry {
  status: ApplicationStatus;
  changedAt: string;
  changedBy: string;
  note?: string;
}

export interface EmailDeliveryLogRecord {
  id: string;
  applicationId: string;
  trackingId: string;
  recipientType: "recruitment_team" | "candidate_confirmation" | "status_update" | "interview_invite" | "draft_resume";
  recipientEmail: string;
  subject: string;
  provider: "resend" | "smtp" | "none";
  status: "pending" | "sent" | "failed" | "retrying";
  attempts: number;
  lastError?: string;
  providerMessageId?: string;
  htmlBody?: string;
  createdAt: string;
  updatedAt: string;
  sentAt?: string;
}

export interface StoredApplicationRecord {
  id: string;
  trackingId: string;
  candidateId: string;
  status: ApplicationStatus;
  data: CareerApplicationPayload;
  statusHistory: StatusHistoryEntry[];
  interviews: InterviewScheduleRecord[];
  internalNotes: Array<{
    id: string;
    author: string;
    note: string;
    createdAt: string;
  }>;
  retentionExpiresAt: string;
  deletedAt?: string | null;
  submittedIpHash?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorEmail: string;
  actorRole: AdminRole | "candidate" | "system";
  action: string;
  targetType: "application" | "attachment" | "email" | "auth" | "retention" | "draft";
  targetId: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}
