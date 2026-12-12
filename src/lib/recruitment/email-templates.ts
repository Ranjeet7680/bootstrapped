import type {
  ApplicationStatus,
  CareerApplicationPayload,
  InterviewScheduleRecord,
} from "@/types/recruitment";
import { STATUS_META } from "@/lib/recruitment/constants";

function esc(value: unknown): string {
  const str = String(value ?? "").trim();
  if (!str) return "—";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/\n/g, "<br/>");
}

function row(label: string, value: unknown): string {
  return `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;width:34%;font-weight:600;color:#334155;vertical-align:top;font-size:13px;background:#f8fafc;">${esc(label)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;line-height:1.5;">${esc(value)}</td>
    </tr>
  `;
}

function rawRow(label: string, htmlValue: string): string {
  return `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;width:34%;font-weight:600;color:#334155;vertical-align:top;font-size:13px;background:#f8fafc;">${esc(label)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;line-height:1.5;">${htmlValue}</td>
    </tr>
  `;
}

function sectionHeader(stepNum: string, title: string): string {
  return `
    <tr>
      <td colspan="2" style="padding:14px 16px 10px;background:linear-gradient(90deg,#1e3a8a,#4f46e5);color:#ffffff;font-weight:700;font-size:14px;letter-spacing:0.02em;">
        ${esc(stepNum)} — ${esc(title)}
      </td>
    </tr>
  `;
}

export function getEffectivePosition(data: CareerApplicationPayload): string {
  return data.position === "Other" && data.otherPositionTitle
    ? `Other (${data.otherPositionTitle})`
    : data.position;
}

export function buildRecruitmentTeamEmailHtml(params: {
  trackingId: string;
  applicationId: string;
  submittedAt: string;
  data: CareerApplicationPayload;
  attachmentLinks: Array<{ label: string; name: string; url: string; scanSummary: string }>;
  adminPortalUrl: string;
}): string {
  const { data, trackingId, applicationId, submittedAt, attachmentLinks, adminPortalUrl } = params;
  const effectiveRole = getEffectivePosition(data);

  const skillRatings = Object.entries(data.skillProficiencies || {})
    .map(([skill, level]) => `${skill}: ${level}`)
    .join(" | ");

  const projectsHtml = data.projects
    .map(
      (p, idx) => `
      <div style="margin-bottom:12px;padding:12px;border:1px solid #cbd5e1;border-radius:8px;background:#ffffff;">
        <div style="font-weight:700;color:#1e293b;margin-bottom:4px;">#${idx + 1}: ${esc(p.name)} (${esc(p.projectType)})</div>
        <div style="font-size:12px;color:#475569;margin-bottom:6px;"><strong>Stack:</strong> ${esc(p.techStack.join(", "))}</div>
        <div style="font-size:13px;margin-bottom:4px;"><strong>Description:</strong> ${esc(p.description)}</div>
        <div style="font-size:13px;margin-bottom:4px;"><strong>Problem Solved:</strong> ${esc(p.problemSolved)}</div>
        <div style="font-size:13px;margin-bottom:4px;"><strong>Contributions:</strong> ${esc(p.contributions)}</div>
        <div style="font-size:13px;margin-bottom:4px;"><strong>Outcome:</strong> ${esc(p.outcome)}</div>
        <div style="font-size:12px;color:#2563eb;">
          ${p.githubUrl ? `GitHub: <a href="${esc(p.githubUrl)}" style="color:#2563eb;">${esc(p.githubUrl)}</a>` : "GitHub: —"}
          &nbsp;|&nbsp;
          ${p.liveUrl ? `Live Demo: <a href="${esc(p.liveUrl)}" style="color:#2563eb;">${esc(p.liveUrl)}</a>` : "Live Demo: —"}
        </div>
      </div>`
    )
    .join("");

  const eduHtml = data.education
    .map(
      (e, idx) => `
      <div style="margin-bottom:8px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;background:#ffffff;">
        <strong>#${idx + 1} ${esc(e.degree)} in ${esc(e.specialization)}</strong><br/>
        ${esc(e.institution)} (${esc(e.startYear)} – ${esc(e.graduationYear)}) • Status: ${esc(e.status)}${e.grade ? ` • Grade: ${esc(e.grade)}` : ""}
      </div>`
    )
    .join("");

  const certHtml =
    data.certifications.length > 0
      ? data.certifications
          .map(
            (c, idx) => `
          <div style="margin-bottom:8px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;background:#ffffff;">
            <strong>#${idx + 1} ${esc(c.name)}</strong> — ${esc(c.issuingOrganization)} (${esc(c.issueDate)})<br/>
            Credential ID: ${esc(c.credentialId)}${c.verificationUrl ? ` • <a href="${esc(c.verificationUrl)}" style="color:#2563eb;">Verify</a>` : ""}
          </div>`
          )
          .join("")
      : "No certifications provided.";

  const linksHtml =
    attachmentLinks.length > 0
      ? attachmentLinks
          .map(
            (a) =>
              `<div style="margin-bottom:6px;"><strong>${esc(a.label)}:</strong> <a href="${esc(a.url)}" style="color:#2563eb;font-weight:600;">${esc(a.name)}</a> <span style="color:#16a34a;font-size:11px;">(${esc(a.scanSummary)})</span></div>`
          )
          .join("")
      : "No attachments";

  return `
  <!DOCTYPE html>
  <html lang="en">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <div style="max-width:780px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #cbd5e1;box-shadow:0 10px 30px rgba(15,23,42,0.08);">
      <div style="padding:28px 24px;background:linear-gradient(135deg,#1d4ed8,#7c3aed);color:#ffffff;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.12em;opacity:0.85;">New Candidate Submission</div>
        <h1 style="margin:6px 0 8px;font-size:22px;line-height:1.3;">${esc(data.fullName)} — ${esc(effectiveRole)}</h1>
        <div style="font-size:13px;opacity:0.95;">
          Tracking ID: <strong>${esc(trackingId)}</strong> &nbsp;|&nbsp;
          Internal ID: ${esc(applicationId)} &nbsp;|&nbsp;
          Submitted: ${esc(new Date(submittedAt).toUTCString())}
        </div>
        <div style="margin-top:14px;">
          <a href="${esc(adminPortalUrl)}" style="display:inline-block;padding:10px 18px;background:#ffffff;color:#1d4ed8;font-weight:700;font-size:13px;border-radius:8px;text-decoration:none;">Open in Recruitment Admin Dashboard</a>
        </div>
      </div>

      <table style="width:100%;border-collapse:collapse;">
        ${sectionHeader("Step 1", "Personal Introduction")}
        ${row("Full Name", data.fullName)}
        ${row("Email", data.email)}
        ${row("Mobile Number", `${data.countryCode} ${data.mobileNumber}`)}
        ${row("Professional Headline", data.headline)}
        ${row("Tell Us About Yourself", data.aboutYourself)}
        ${row("Why Join Our Company", data.whyJoinCompany)}
        ${rawRow("LinkedIn Profile", data.linkedinUrl ? `<a href="${esc(data.linkedinUrl)}" style="color:#2563eb;">${esc(data.linkedinUrl)}</a>` : "—")}

        ${sectionHeader("Step 2", "Location and Work Preferences")}
        ${row("Current Location", `${data.city}, ${data.state}, ${data.country}`)}
        ${row("Preferred Work Location", data.preferredWorkLocation)}
        ${row("Work Mode Preference", data.workMode)}
        ${row("Willing to Relocate", data.willingToRelocate)}
        ${row("Work Authorization", data.workAuthorized)}

        ${sectionHeader("Step 3", "Position Selection")}
        ${row("Applied Position", effectiveRole)}
        ${row("Employment Type", data.employmentType)}

        ${sectionHeader("Step 4", "Skills Assessment")}
        ${row("Primary Technical Skills", data.primarySkills.join(", "))}
        ${row("Programming Languages", data.programmingLanguages.join(", "))}
        ${row("Frameworks & Technologies", data.frameworksAndTech.join(", "))}
        ${row("Databases", data.databases.join(", "))}
        ${row("AI Tools & Cloud Platforms", data.aiAndCloudTools.join(", "))}
        ${row("Skill Proficiencies", skillRatings)}
        ${row("Strongest Professional Skill", data.strongestSkill)}
        ${row("Currently Learning", data.currentlyLearning)}

        ${sectionHeader("Step 5", "Projects and Portfolio")}
        ${rawRow("Submitted Projects", projectsHtml)}
        ${row("Most Proud Project", data.proudestProject)}
        ${row("Biggest Technical Challenge", data.biggestTechnicalChallenge)}

        ${sectionHeader("Step 6", "Education and Certifications")}
        ${rawRow("Education History", eduHtml)}
        ${rawRow("Certifications", certHtml)}

        ${sectionHeader("Step 7", "Professional Experience")}
        ${row("Experience Level", data.experienceLevel)}
        ${
          data.experienceLevel === "Experienced"
            ? [
                row("Min. 3 Years in One Company?", data.minThreeYearsInOneCompany || "—"),
                row("Longest Tenure in One Company", data.longestSingleCompanyYears ? `${data.longestSingleCompanyYears} years (${data.longestTenureCompanyName || "—"})` : "—"),
                row("Total Experience", data.totalExperience),
                row("Previous Organization", data.previousOrganization),
                row("Previous Designation", data.previousDesignation),
                row("Employment Duration", data.employmentDuration),
                row("Key Achievements", data.keyAchievements),
                row("Reason for Seeking Opportunity", data.reasonForLeaving),
              ].join("")
            : ""
        }
        ${row("Internship Experience", data.internshipExperience)}

        ${sectionHeader("Step 8", "Responsibilities and Leadership")}
        ${row("Previous Roles & Responsibilities", data.previousRolesResponsibilities)}
        ${row("Handling Challenging Deadlines", data.handlingDeadlines)}
        ${row("Difficult Problem Solved", data.difficultProblemSolved)}
        ${row("Led a Team?", `${data.ledTeam}${data.teamLeadershipDetails ? ` — ${data.teamLeadershipDetails}` : ""}`)}
        ${row("Handling Team Disagreements", data.handlingDisagreements)}
        ${row("Managing Multiple Tasks", data.managingMultipleTasks)}
        ${row("Contribution to Our Company", data.companyContribution)}
        ${row("Comfortable Working Independently?", data.comfortableIndependent)}

        ${sectionHeader("Step 9", "Availability and Compensation")}
        ${row("Earliest Joining Date", data.earliestJoiningDate)}
        ${row("Notice Period", data.noticePeriod)}
        ${row("Preferred Working Hours", data.preferredWorkingHours)}
        ${row(
          "Expected Compensation",
          data.expectedCompensationAmount
            ? `${data.expectedCompensationCurrency || ""} ${data.expectedCompensationAmount} (${data.expectedCompensationPeriod || "Annual"})`
            : "Not disclosed (Optional)"
        )}
        ${row("Salary Negotiable?", data.salaryNegotiable)}
        ${row("Weekly Availability", data.weeklyAvailability)}
        ${row("Long-Term Career Goals", data.longTermCareerGoals)}

        ${sectionHeader("Step 10", "Documents & Consent")}
        ${rawRow("Portfolio Website", data.portfolioUrl ? `<a href="${esc(data.portfolioUrl)}" style="color:#2563eb;">${esc(data.portfolioUrl)}</a>` : "—")}
        ${row("Cover Letter Notes", data.coverLetterText)}
        ${row("How Did You Hear About Us?", data.referralSource)}
        ${row("Additional Comments", data.additionalComments)}
        ${rawRow("Secure Document Access Links (7-Day Signed URLs)", linksHtml)}
        ${row("Privacy & Accuracy Consent", data.consentAccepted ? "Accepted and verified at submission" : "Not accepted")}
      </table>
    </div>
  </body>
  </html>
  `;
}

export function buildCandidateConfirmationEmailHtml(params: {
  trackingId: string;
  data: CareerApplicationPayload;
  trackUrl: string;
}): string {
  const effectiveRole = getEffectivePosition(params.data);
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 10px 25px rgba(15,23,42,0.06);">
      <div style="padding:28px 24px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#ffffff;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.1em;opacity:0.85;">Application Confirmed</div>
        <h1 style="margin:8px 0 4px;font-size:22px;">Thank you for applying, ${esc(params.data.fullName)}!</h1>
        <p style="margin:0;font-size:14px;opacity:0.95;">We have received your application for <strong>${esc(effectiveRole)}</strong>.</p>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.65;color:#334155;">
        <div style="padding:16px;border-radius:10px;background:#f1f5f9;border:1px solid #cbd5e1;margin-bottom:18px;">
          <div style="font-size:12px;text-transform:uppercase;color:#64748b;font-weight:700;">Your Application Tracking ID</div>
          <div style="font-size:20px;font-weight:800;color:#1d4ed8;letter-spacing:0.04em;margin-top:4px;">${esc(params.trackingId)}</div>
        </div>
        <p><strong>Applied Position:</strong> ${esc(effectiveRole)} (${esc(params.data.employmentType)})</p>
        <p><strong>Preferred Work Mode:</strong> ${esc(params.data.workMode)} — ${esc(params.data.preferredWorkLocation)}</p>
        <p>Our recruitment team is reviewing your qualifications, projects, and portfolio. You can check your real-time application status anytime using your Tracking ID:</p>
        <div style="margin:20px 0;">
          <a href="${esc(params.trackUrl)}" style="display:inline-block;padding:12px 20px;background:#2563eb;color:#ffffff;font-weight:700;border-radius:8px;text-decoration:none;">Track Application Status</a>
        </div>
        <p style="font-size:12px;color:#64748b;">Keep this Tracking ID safe. We never request Aadhaar numbers, PAN numbers, bank details, or payment during recruitment.</p>
      </div>
    </div>
  </body>
  </html>
  `;
}

export function buildStatusUpdateEmailHtml(params: {
  candidateName: string;
  position: string;
  trackingId: string;
  status: ApplicationStatus;
  note?: string;
  trackUrl: string;
}): string {
  const statusLabel = STATUS_META[params.status]?.label || params.status;
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
      <div style="padding:24px;background:linear-gradient(135deg,#1d4ed8,#7c3aed);color:#ffffff;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.1em;">Application Update</div>
        <h2 style="margin:6px 0 0;font-size:20px;">Status Update: ${esc(statusLabel)}</h2>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.65;color:#334155;">
        <p>Hi ${esc(params.candidateName)},</p>
        <p>Your application (<strong>${esc(params.trackingId)}</strong>) for <strong>${esc(params.position)}</strong> has been updated to: <strong>${esc(statusLabel)}</strong>.</p>
        ${params.note ? `<div style="padding:14px;background:#f1f5f9;border-left:4px solid #2563eb;border-radius:6px;margin:16px 0;"><strong>Note from Recruitment Team:</strong><br/>${esc(params.note)}</div>` : ""}
        <p><a href="${esc(params.trackUrl)}" style="color:#2563eb;font-weight:600;">View your application status</a></p>
      </div>
    </div>
  </body>
  </html>
  `;
}

export function buildInterviewInviteEmailHtml(params: {
  candidateName: string;
  position: string;
  trackingId: string;
  interview: InterviewScheduleRecord;
  trackUrl: string;
}): string {
  const { interview } = params;
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
      <div style="padding:24px;background:linear-gradient(135deg,#6d28d9,#2563eb);color:#ffffff;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.1em;">Interview Invitation</div>
        <h2 style="margin:6px 0 0;font-size:20px;">Interview Scheduled — ${esc(params.position)}</h2>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.65;color:#334155;">
        <p>Hi ${esc(params.candidateName)},</p>
        <p>Congratulations! Your application (<strong>${esc(params.trackingId)}</strong>) has progressed to the interview stage.</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;border:1px solid #e2e8f0;">
          ${row("Date & Time", `${interview.scheduledAt} (${interview.timezone})`)}
          ${row("Format", interview.format)}
          ${row("Location / Meeting Link", interview.meetingLinkOrLocation)}
          ${row("Interviewer", interview.interviewerName)}
          ${interview.notes ? row("Preparation Notes", interview.notes) : ""}
        </table>
        <p><a href="${esc(params.trackUrl)}" style="color:#2563eb;font-weight:600;">Track application status</a></p>
      </div>
    </div>
  </body>
  </html>
  `;
}

export function buildDraftResumeEmailHtml(params: {
  email: string;
  resumeUrl: string;
  resumeToken: string;
  expiresAt: string;
}): string {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head><meta charset="utf-8" /></head>
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <div style="max-width:580px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
      <div style="padding:24px;background:linear-gradient(135deg,#0f172a,#2563eb);color:#ffffff;">
        <h2 style="margin:0;font-size:20px;">Resume Your Saved Career Application</h2>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.65;color:#334155;">
        <p>Hello,</p>
        <p>Your application draft for <strong>${esc(params.email)}</strong> has been securely saved. You can resume right where you left off until <strong>${esc(new Date(params.expiresAt).toUTCString())}</strong>.</p>
        <div style="margin:18px 0;">
          <a href="${esc(params.resumeUrl)}" style="display:inline-block;padding:12px 20px;background:#2563eb;color:#ffffff;font-weight:700;border-radius:8px;text-decoration:none;">Resume Application</a>
        </div>
        <p style="font-size:12px;color:#64748b;">Or paste this Resume Token on the /careers page: <code>${esc(params.resumeToken)}</code></p>
      </div>
    </div>
  </body>
  </html>
  `;
}
