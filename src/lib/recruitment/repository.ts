import fs from "fs/promises";
import path from "path";
import dbConnect from "@/lib/mongodb";
import { ensureRecruitmentMigrations } from "@/lib/recruitment/migrations";
import { generateId, generateTrackingId, sha256Hex } from "@/lib/recruitment/crypto";
import {
  ApplicationModel,
  ApplicationDraftModel,
  AttachmentModel,
  AuditLogModel,
  CandidateModel,
  CertificationModel,
  EducationModel,
  EmailDeliveryLogModel,
  ExperienceModel,
  ProjectModel,
  RecruitmentStatusModel,
} from "@/models/recruitment";
import type {
  AdminRole,
  ApplicationStatus,
  AuditLogRecord,
  CareerApplicationPayload,
  EmailDeliveryLogRecord,
  InterviewScheduleRecord,
  StoredApplicationRecord,
  UploadedAttachmentMeta,
} from "@/types/recruitment";

const DEFAULT_RETENTION_DAYS = Number(process.env.RECRUITMENT_RETENTION_DAYS || 365);

interface LocalStoreState {
  applications: StoredApplicationRecord[];
  attachments: Array<UploadedAttachmentMeta & { applicationId?: string }>;
  emailLogs: EmailDeliveryLogRecord[];
  auditLogs: AuditLogRecord[];
  drafts: Array<{
    draftId: string;
    tokenHash: string;
    email: string;
    currentStep: number;
    data: Partial<CareerApplicationPayload>;
    expiresAt: string;
    updatedAt: string;
  }>;
  retentionDays: number;
}

const DATA_DIR = path.join(process.cwd(), ".data", "recruitment");
const FILES_DIR = path.join(DATA_DIR, "files");
const STORE_PATH = path.join(DATA_DIR, "store.json");

let writeQueue: Promise<unknown> = Promise.resolve();

function serializeLocalWrite<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function ensureLocalDirs() {
  await fs.mkdir(FILES_DIR, { recursive: true });
}

async function readLocalStore(): Promise<LocalStoreState> {
  await ensureLocalDirs();
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStoreState>;
    return {
      applications: parsed.applications || [],
      attachments: parsed.attachments || [],
      emailLogs: parsed.emailLogs || [],
      auditLogs: parsed.auditLogs || [],
      drafts: parsed.drafts || [],
      retentionDays: parsed.retentionDays || DEFAULT_RETENTION_DAYS,
    };
  } catch {
    const initial: LocalStoreState = {
      applications: [],
      attachments: [],
      emailLogs: [],
      auditLogs: [],
      drafts: [],
      retentionDays: DEFAULT_RETENTION_DAYS,
    };
    await fs.writeFile(STORE_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}

async function writeLocalStore(state: LocalStoreState): Promise<void> {
  await ensureLocalDirs();
  const tmp = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(state, null, 2), "utf8");
  await fs.rename(tmp, STORE_PATH);
}

async function useMongo(): Promise<boolean> {
  if (!process.env.MONGODB_URI) return false;
  const conn = await dbConnect();
  if (!conn) return false;
  await ensureRecruitmentMigrations();
  return true;
}

function collectFlatSkills(payload: CareerApplicationPayload): string[] {
  const all = [
    ...payload.primarySkills,
    ...payload.programmingLanguages,
    ...payload.frameworksAndTech,
    ...payload.databases,
    ...payload.aiAndCloudTools,
    payload.strongestSkill,
  ]
    .map((s) => s.trim())
    .filter(Boolean);
  return Array.from(new Set(all));
}

export async function saveAttachment(params: {
  kind: UploadedAttachmentMeta["kind"];
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  scanStatus: UploadedAttachmentMeta["scanStatus"];
  scanSummary: string;
  buffer: Buffer;
}): Promise<UploadedAttachmentMeta> {
  const id = generateId("att");
  const now = new Date().toISOString();

  if (await useMongo()) {
    await AttachmentModel.create({
      attachmentId: id,
      applicationId: "",
      kind: params.kind,
      originalName: params.originalName,
      mimeType: params.mimeType,
      sizeBytes: params.sizeBytes,
      sha256: params.sha256,
      scanStatus: params.scanStatus,
      scanSummary: params.scanSummary,
      dataBase64: params.buffer.toString("base64"),
    });
  } else {
    await serializeLocalWrite(async () => {
      const state = await readLocalStore();
      await fs.writeFile(path.join(FILES_DIR, `${id}.bin`), params.buffer);
      state.attachments.push({
        id,
        kind: params.kind,
        originalName: params.originalName,
        mimeType: params.mimeType,
        sizeBytes: params.sizeBytes,
        sha256: params.sha256,
        scanStatus: params.scanStatus,
        scanSummary: params.scanSummary,
        createdAt: now,
      });
      await writeLocalStore(state);
    });
  }

  return {
    id,
    kind: params.kind,
    originalName: params.originalName,
    mimeType: params.mimeType,
    sizeBytes: params.sizeBytes,
    sha256: params.sha256,
    scanStatus: params.scanStatus,
    scanSummary: params.scanSummary,
    createdAt: now,
  };
}

export async function getAttachmentWithBuffer(attachmentId: string): Promise<{
  meta: UploadedAttachmentMeta;
  buffer: Buffer;
} | null> {
  if (!attachmentId) return null;

  if (await useMongo()) {
    const doc = await AttachmentModel.findOne({ attachmentId }).lean<Record<string, any> | null>();
    if (!doc) return null;
    return {
      meta: {
        id: doc.attachmentId,
        kind: doc.kind,
        originalName: doc.originalName,
        mimeType: doc.mimeType,
        sizeBytes: doc.sizeBytes,
        sha256: doc.sha256,
        scanStatus: doc.scanStatus,
        scanSummary: doc.scanSummary,
        createdAt: new Date(doc.createdAt).toISOString(),
      },
      buffer: Buffer.from(doc.dataBase64, "base64"),
    };
  }

  const state = await readLocalStore();
  const meta = state.attachments.find((a) => a.id === attachmentId);
  if (!meta) return null;
  try {
    const buffer = await fs.readFile(path.join(FILES_DIR, `${attachmentId}.bin`));
    return { meta, buffer };
  } catch {
    return null;
  }
}

export async function getAttachmentsMetaByIds(
  ids: string[]
): Promise<UploadedAttachmentMeta[]> {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  if (await useMongo()) {
    const docs = await AttachmentModel.find({
      attachmentId: { $in: uniqueIds },
    })
      .select("-dataBase64")
      .lean<Array<Record<string, any>>>();
    return docs.map((doc) => ({
      id: doc.attachmentId,
      kind: doc.kind,
      originalName: doc.originalName,
      mimeType: doc.mimeType,
      sizeBytes: doc.sizeBytes,
      sha256: doc.sha256,
      scanStatus: doc.scanStatus,
      scanSummary: doc.scanSummary,
      createdAt: new Date(doc.createdAt).toISOString(),
    }));
  }

  const state = await readLocalStore();
  return state.attachments.filter((a) => uniqueIds.includes(a.id));
}

export async function createApplicationRecord(params: {
  payload: CareerApplicationPayload;
  ipAddress: string;
}): Promise<StoredApplicationRecord> {
  const now = new Date();
  const applicationId = generateId("app");
  const candidateId = generateId("cand");
  const trackingId = generateTrackingId();
  const retentionDays = DEFAULT_RETENTION_DAYS;
  const retentionExpiresAt = new Date(
    now.getTime() + retentionDays * 24 * 60 * 60 * 1000
  ).toISOString();
  const submittedIpHash = sha256Hex(params.ipAddress || "unknown");

  const initialHistory = [
    {
      status: "new" as ApplicationStatus,
      changedAt: now.toISOString(),
      changedBy: "system",
      note: "Application submitted by candidate",
    },
  ];

  const record: StoredApplicationRecord = {
    id: applicationId,
    trackingId,
    candidateId,
    status: "new",
    data: params.payload,
    statusHistory: initialHistory,
    interviews: [],
    internalNotes: [],
    retentionExpiresAt,
    deletedAt: null,
    submittedIpHash,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  if (await useMongo()) {
    await CandidateModel.create({
      candidateId,
      fullName: params.payload.fullName,
      email: params.payload.email.toLowerCase(),
      countryCode: params.payload.countryCode,
      mobileNumber: params.payload.mobileNumber,
      headline: params.payload.headline,
      country: params.payload.country,
      state: params.payload.state,
      city: params.payload.city,
      linkedinUrl: params.payload.linkedinUrl || "",
      portfolioUrl: params.payload.portfolioUrl || "",
    });

    await ApplicationModel.create({
      applicationId,
      trackingId,
      candidateId,
      status: "new",
      position:
        params.payload.position === "Other" && params.payload.otherPositionTitle
          ? params.payload.otherPositionTitle
          : params.payload.position,
      employmentType: params.payload.employmentType,
      workMode: params.payload.workMode,
      experienceLevel: params.payload.experienceLevel,
      skillsFlat: collectFlatSkills(params.payload),
      payload: params.payload,
      interviews: [],
      internalNotes: [],
      retentionExpiresAt: new Date(retentionExpiresAt),
      deletedAt: null,
      submittedIpHash,
    });

    if (params.payload.education.length > 0) {
      await EducationModel.insertMany(
        params.payload.education.map((edu) => ({
          applicationId,
          candidateId,
          entryId: edu.id,
          institution: edu.institution,
          degree: edu.degree,
          specialization: edu.specialization,
          startYear: edu.startYear,
          graduationYear: edu.graduationYear,
          status: edu.status,
          grade: edu.grade || "",
        }))
      );
    }

    if (params.payload.certifications.length > 0) {
      await CertificationModel.insertMany(
        params.payload.certifications.map((cert) => ({
          applicationId,
          candidateId,
          entryId: cert.id,
          name: cert.name,
          issuingOrganization: cert.issuingOrganization,
          issueDate: cert.issueDate,
          credentialId: cert.credentialId || "",
          verificationUrl: cert.verificationUrl || "",
          attachmentId: cert.attachmentId || "",
        }))
      );
    }

    if (params.payload.projects.length > 0) {
      await ProjectModel.insertMany(
        params.payload.projects.map((proj) => ({
          applicationId,
          candidateId,
          entryId: proj.id,
          name: proj.name,
          description: proj.description,
          techStack: proj.techStack,
          problemSolved: proj.problemSolved,
          contributions: proj.contributions,
          githubUrl: proj.githubUrl || "",
          liveUrl: proj.liveUrl || "",
          outcome: proj.outcome,
          projectType: proj.projectType,
        }))
      );
    }

    await ExperienceModel.create({
      applicationId,
      candidateId,
      experienceLevel: params.payload.experienceLevel,
      totalExperience: params.payload.totalExperience || "",
      previousOrganization: params.payload.previousOrganization || "",
      previousDesignation: params.payload.previousDesignation || "",
      employmentDuration: params.payload.employmentDuration || "",
      keyAchievements: params.payload.keyAchievements || "",
      internshipExperience: params.payload.internshipExperience || "",
      reasonForLeaving: params.payload.reasonForLeaving || "",
    });

    await RecruitmentStatusModel.create({
      applicationId,
      trackingId,
      status: "new",
      changedBy: "system",
      note: "Application submitted by candidate",
      changedAt: now,
    });

    const attachmentIds = [
      params.payload.resumeAttachmentId,
      params.payload.coverLetterAttachmentId,
      ...params.payload.supportingAttachmentIds,
      ...params.payload.certifications.map((c) => c.attachmentId),
    ].filter((v): v is string => Boolean(v));

    if (attachmentIds.length > 0) {
      await AttachmentModel.updateMany(
        { attachmentId: { $in: attachmentIds } },
        { $set: { applicationId } }
      );
    }
  } else {
    await serializeLocalWrite(async () => {
      const state = await readLocalStore();
      state.applications.unshift(record);
      const attachmentIds = new Set(
        [
          params.payload.resumeAttachmentId,
          params.payload.coverLetterAttachmentId,
          ...params.payload.supportingAttachmentIds,
          ...params.payload.certifications.map((c) => c.attachmentId),
        ].filter((v): v is string => Boolean(v))
      );
      state.attachments = state.attachments.map((att) =>
        attachmentIds.has(att.id) ? { ...att, applicationId } : att
      );
      await writeLocalStore(state);
    });
  }

  return record;
}

export async function getApplicationById(
  idOrTrackingId: string
): Promise<StoredApplicationRecord | null> {
  if (!idOrTrackingId) return null;

  if (await useMongo()) {
    const doc = await ApplicationModel.findOne({
      $or: [{ applicationId: idOrTrackingId }, { trackingId: idOrTrackingId }],
      deletedAt: null,
    }).lean<Record<string, any> | null>();
    if (!doc) return null;
    const statusDocs = await RecruitmentStatusModel.find({
      applicationId: doc.applicationId,
    })
      .sort({ changedAt: 1 })
      .lean<Array<Record<string, any>>>();

    return {
      id: doc.applicationId,
      trackingId: doc.trackingId,
      candidateId: doc.candidateId,
      status: doc.status,
      data: doc.payload as CareerApplicationPayload,
      statusHistory: statusDocs.map((s) => ({
        status: s.status as ApplicationStatus,
        changedAt: new Date(s.changedAt).toISOString(),
        changedBy: s.changedBy,
        note: s.note || "",
      })),
      interviews: (doc.interviews || []) as InterviewScheduleRecord[],
      internalNotes: (doc.internalNotes || []) as StoredApplicationRecord["internalNotes"],
      retentionExpiresAt: new Date(doc.retentionExpiresAt).toISOString(),
      deletedAt: doc.deletedAt ? new Date(doc.deletedAt).toISOString() : null,
      submittedIpHash: doc.submittedIpHash,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  }

  const state = await readLocalStore();
  return (
    state.applications.find(
      (a) =>
        !a.deletedAt &&
        (a.id === idOrTrackingId || a.trackingId === idOrTrackingId)
    ) || null
  );
}

export async function listApplications(filters?: {
  status?: string;
  position?: string;
  employmentType?: string;
  workMode?: string;
  experienceLevel?: string;
  search?: string;
  skill?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<StoredApplicationRecord[]> {
  let records: StoredApplicationRecord[] = [];

  if (await useMongo()) {
    const docs = await ApplicationModel.find({ deletedAt: null })
      .sort({ createdAt: -1 })
      .lean<Array<Record<string, any>>>();
    const appIds = docs.map((d) => d.applicationId);
    const statusDocs = await RecruitmentStatusModel.find({
      applicationId: { $in: appIds },
    })
      .sort({ changedAt: 1 })
      .lean<Array<Record<string, any>>>();

    const historyByApp = new Map<string, StoredApplicationRecord["statusHistory"]>();
    for (const s of statusDocs) {
      const arr = historyByApp.get(s.applicationId) || [];
      arr.push({
        status: s.status as ApplicationStatus,
        changedAt: new Date(s.changedAt).toISOString(),
        changedBy: s.changedBy,
        note: s.note || "",
      });
      historyByApp.set(s.applicationId, arr);
    }

    records = docs.map((doc) => ({
      id: doc.applicationId,
      trackingId: doc.trackingId,
      candidateId: doc.candidateId,
      status: doc.status,
      data: doc.payload as CareerApplicationPayload,
      statusHistory: historyByApp.get(doc.applicationId) || [],
      interviews: (doc.interviews || []) as InterviewScheduleRecord[],
      internalNotes: (doc.internalNotes || []) as StoredApplicationRecord["internalNotes"],
      retentionExpiresAt: new Date(doc.retentionExpiresAt).toISOString(),
      deletedAt: null,
      submittedIpHash: doc.submittedIpHash,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    }));
  } else {
    const state = await readLocalStore();
    records = state.applications.filter((a) => !a.deletedAt);
  }

  if (!filters) return records;

  return records.filter((rec) => {
    const d = rec.data;
    if (filters.status && filters.status !== "all" && rec.status !== filters.status) {
      return false;
    }
    if (filters.position && filters.position !== "all") {
      const effectiveRole =
        d.position === "Other" && d.otherPositionTitle
          ? d.otherPositionTitle
          : d.position;
      if (
        d.position !== filters.position &&
        effectiveRole.toLowerCase() !== filters.position.toLowerCase()
      ) {
        return false;
      }
    }
    if (
      filters.employmentType &&
      filters.employmentType !== "all" &&
      d.employmentType !== filters.employmentType
    ) {
      return false;
    }
    if (
      filters.workMode &&
      filters.workMode !== "all" &&
      d.workMode !== filters.workMode
    ) {
      return false;
    }
    if (
      filters.experienceLevel &&
      filters.experienceLevel !== "all" &&
      d.experienceLevel !== filters.experienceLevel
    ) {
      return false;
    }
    if (filters.skill && filters.skill.trim()) {
      const needleList = filters.skill
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const skills = collectFlatSkills(d).map((s) => s.toLowerCase());
      const matchesAll = needleList.every((needle) =>
        skills.some((sk) => sk.includes(needle))
      );
      if (!matchesAll) return false;
    }
    if (filters.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      const hay = [
        rec.trackingId,
        d.fullName,
        d.email,
        d.headline,
        d.position,
        d.otherPositionTitle || "",
        d.city,
        d.country,
        ...collectFlatSkills(d),
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filters.dateFrom) {
      const fromMs = new Date(filters.dateFrom).getTime();
      if (!Number.isNaN(fromMs) && new Date(rec.createdAt).getTime() < fromMs) {
        return false;
      }
    }
    if (filters.dateTo) {
      const toMs = new Date(filters.dateTo).getTime() + 86400000;
      if (!Number.isNaN(toMs) && new Date(rec.createdAt).getTime() > toMs) {
        return false;
      }
    }
    return true;
  });
}

export async function updateApplicationStatus(params: {
  id: string;
  status: ApplicationStatus;
  changedBy: string;
  note?: string;
}): Promise<StoredApplicationRecord | null> {
  const now = new Date();
  const entry = {
    status: params.status,
    changedAt: now.toISOString(),
    changedBy: params.changedBy,
    note: params.note || "",
  };

  if (await useMongo()) {
    const updated = await ApplicationModel.findOneAndUpdate(
      { applicationId: params.id, deletedAt: null },
      { $set: { status: params.status, updatedAt: now } },
      { new: true }
    ).lean<Record<string, any> | null>();
    if (!updated) return null;

    await RecruitmentStatusModel.create({
      applicationId: updated.applicationId,
      trackingId: updated.trackingId,
      status: params.status,
      changedBy: params.changedBy,
      note: params.note || "",
      changedAt: now,
    });

    return getApplicationById(params.id);
  }

  return serializeLocalWrite(async () => {
    const state = await readLocalStore();
    const idx = state.applications.findIndex(
      (a) => a.id === params.id && !a.deletedAt
    );
    if (idx === -1) return null;
    state.applications[idx].status = params.status;
    state.applications[idx].statusHistory.push(entry);
    state.applications[idx].updatedAt = now.toISOString();
    await writeLocalStore(state);
    return state.applications[idx];
  });
}

export async function addInterviewToApplication(params: {
  id: string;
  interview: Omit<InterviewScheduleRecord, "id" | "createdAt">;
}): Promise<{ application: StoredApplicationRecord; interview: InterviewScheduleRecord } | null> {
  const now = new Date();
  const interview: InterviewScheduleRecord = {
    ...params.interview,
    id: generateId("int"),
    createdAt: now.toISOString(),
  };

  if (await useMongo()) {
    const doc = await ApplicationModel.findOneAndUpdate(
      { applicationId: params.id, deletedAt: null },
      {
        $push: { interviews: interview },
        $set: { status: "interview_scheduled", updatedAt: now },
      },
      { new: true }
    ).lean<Record<string, any> | null>();
    if (!doc) return null;

    await RecruitmentStatusModel.create({
      applicationId: doc.applicationId,
      trackingId: doc.trackingId,
      status: "interview_scheduled",
      changedBy: params.interview.createdBy,
      note: `Interview scheduled (${params.interview.format}) on ${params.interview.scheduledAt}`,
      changedAt: now,
    });

    const application = await getApplicationById(params.id);
    if (!application) return null;
    return { application, interview };
  }

  return serializeLocalWrite(async () => {
    const state = await readLocalStore();
    const idx = state.applications.findIndex(
      (a) => a.id === params.id && !a.deletedAt
    );
    if (idx === -1) return null;
    state.applications[idx].interviews.push(interview);
    state.applications[idx].status = "interview_scheduled";
    state.applications[idx].statusHistory.push({
      status: "interview_scheduled",
      changedAt: now.toISOString(),
      changedBy: params.interview.createdBy,
      note: `Interview scheduled (${params.interview.format}) on ${params.interview.scheduledAt}`,
    });
    state.applications[idx].updatedAt = now.toISOString();
    await writeLocalStore(state);
    return { application: state.applications[idx], interview };
  });
}

export async function addInternalNoteToApplication(params: {
  id: string;
  author: string;
  note: string;
}): Promise<StoredApplicationRecord | null> {
  const now = new Date();
  const noteObj = {
    id: generateId("note"),
    author: params.author,
    note: params.note,
    createdAt: now.toISOString(),
  };

  if (await useMongo()) {
    const doc = await ApplicationModel.findOneAndUpdate(
      { applicationId: params.id, deletedAt: null },
      { $push: { internalNotes: noteObj }, $set: { updatedAt: now } },
      { new: true }
    ).lean<Record<string, any> | null>();
    if (!doc) return null;
    return getApplicationById(params.id);
  }

  return serializeLocalWrite(async () => {
    const state = await readLocalStore();
    const idx = state.applications.findIndex(
      (a) => a.id === params.id && !a.deletedAt
    );
    if (idx === -1) return null;
    state.applications[idx].internalNotes.push(noteObj);
    state.applications[idx].updatedAt = now.toISOString();
    await writeLocalStore(state);
    return state.applications[idx];
  });
}

export async function deleteApplicationPermanently(id: string): Promise<boolean> {
  const app = await getApplicationById(id);
  if (!app) return false;

  const attachmentIds = [
    app.data.resumeAttachmentId,
    app.data.coverLetterAttachmentId,
    ...app.data.supportingAttachmentIds,
    ...app.data.certifications.map((c) => c.attachmentId),
  ].filter((v): v is string => Boolean(v));

  if (await useMongo()) {
    await Promise.all([
      ApplicationModel.deleteOne({ applicationId: app.id }),
      CandidateModel.deleteOne({ candidateId: app.candidateId }),
      EducationModel.deleteMany({ applicationId: app.id }),
      CertificationModel.deleteMany({ applicationId: app.id }),
      ProjectModel.deleteMany({ applicationId: app.id }),
      ExperienceModel.deleteMany({ applicationId: app.id }),
      RecruitmentStatusModel.deleteMany({ applicationId: app.id }),
      AttachmentModel.deleteMany({
        $or: [{ applicationId: app.id }, { attachmentId: { $in: attachmentIds } }],
      }),
    ]);
    return true;
  }

  return serializeLocalWrite(async () => {
    const state = await readLocalStore();
    state.applications = state.applications.filter((a) => a.id !== app.id);
    const idSet = new Set(attachmentIds);
    state.attachments = state.attachments.filter((att) => !idSet.has(att.id));
    await writeLocalStore(state);
    await Promise.all(
      attachmentIds.map((attId) =>
        fs.unlink(path.join(FILES_DIR, `${attId}.bin`)).catch(() => undefined)
      )
    );
    return true;
  });
}

export async function purgeExpiredApplications(): Promise<number> {
  const now = new Date();
  const apps = await listApplications();
  const expired = apps.filter(
    (a) => new Date(a.retentionExpiresAt).getTime() <= now.getTime()
  );
  let count = 0;
  for (const app of expired) {
    if (await deleteApplicationPermanently(app.id)) {
      count++;
    }
  }
  return count;
}

export async function createEmailLog(
  log: Omit<EmailDeliveryLogRecord, "id" | "createdAt" | "updatedAt">
): Promise<EmailDeliveryLogRecord> {
  const now = new Date().toISOString();
  const record: EmailDeliveryLogRecord = {
    ...log,
    id: generateId("eml"),
    createdAt: now,
    updatedAt: now,
  };

  if (await useMongo()) {
    await EmailDeliveryLogModel.create({
      logId: record.id,
      applicationId: record.applicationId,
      trackingId: record.trackingId,
      recipientType: record.recipientType,
      recipientEmail: record.recipientEmail,
      subject: record.subject,
      provider: record.provider,
      status: record.status,
      attempts: record.attempts,
      lastError: record.lastError || "",
      providerMessageId: record.providerMessageId || "",
      htmlBody: record.htmlBody || "",
      sentAt: record.sentAt ? new Date(record.sentAt) : null,
    });
    return record;
  }

  await serializeLocalWrite(async () => {
    const state = await readLocalStore();
    state.emailLogs.unshift(record);
    await writeLocalStore(state);
  });
  return record;
}

export async function updateEmailLog(
  id: string,
  patch: Partial<
    Pick<
      EmailDeliveryLogRecord,
      "status" | "attempts" | "lastError" | "providerMessageId" | "sentAt" | "provider"
    >
  >
): Promise<EmailDeliveryLogRecord | null> {
  const now = new Date();

  if (await useMongo()) {
    const updated = await EmailDeliveryLogModel.findOneAndUpdate(
      { logId: id },
      {
        $set: {
          ...patch,
          sentAt: patch.sentAt ? new Date(patch.sentAt) : undefined,
          updatedAt: now,
        },
      },
      { new: true }
    ).lean<Record<string, any> | null>();
    if (!updated) return null;
    return {
      id: updated.logId,
      applicationId: updated.applicationId,
      trackingId: updated.trackingId,
      recipientType: updated.recipientType,
      recipientEmail: updated.recipientEmail,
      subject: updated.subject,
      provider: updated.provider,
      status: updated.status,
      attempts: updated.attempts,
      lastError: updated.lastError,
      providerMessageId: updated.providerMessageId,
      htmlBody: updated.htmlBody,
      createdAt: new Date(updated.createdAt).toISOString(),
      updatedAt: new Date(updated.updatedAt).toISOString(),
      sentAt: updated.sentAt ? new Date(updated.sentAt).toISOString() : undefined,
    };
  }

  return serializeLocalWrite(async () => {
    const state = await readLocalStore();
    const idx = state.emailLogs.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    state.emailLogs[idx] = {
      ...state.emailLogs[idx],
      ...patch,
      updatedAt: now.toISOString(),
    };
    await writeLocalStore(state);
    return state.emailLogs[idx];
  });
}

export async function listEmailLogs(applicationId?: string): Promise<EmailDeliveryLogRecord[]> {
  if (await useMongo()) {
    const query = applicationId ? { applicationId } : {};
    const docs = await EmailDeliveryLogModel.find(query)
      .sort({ createdAt: -1 })
      .limit(200)
      .lean<Array<Record<string, any>>>();
    return docs.map((d) => ({
      id: d.logId,
      applicationId: d.applicationId,
      trackingId: d.trackingId,
      recipientType: d.recipientType,
      recipientEmail: d.recipientEmail,
      subject: d.subject,
      provider: d.provider,
      status: d.status,
      attempts: d.attempts,
      lastError: d.lastError,
      providerMessageId: d.providerMessageId,
      htmlBody: d.htmlBody,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
      sentAt: d.sentAt ? new Date(d.sentAt).toISOString() : undefined,
    }));
  }

  const state = await readLocalStore();
  return applicationId
    ? state.emailLogs.filter((e) => e.applicationId === applicationId)
    : state.emailLogs.slice(0, 200);
}

export async function getEmailLogById(id: string): Promise<EmailDeliveryLogRecord | null> {
  if (await useMongo()) {
    const d = await EmailDeliveryLogModel.findOne({ logId: id }).lean<Record<string, any> | null>();
    if (!d) return null;
    return {
      id: d.logId,
      applicationId: d.applicationId,
      trackingId: d.trackingId,
      recipientType: d.recipientType,
      recipientEmail: d.recipientEmail,
      subject: d.subject,
      provider: d.provider,
      status: d.status,
      attempts: d.attempts,
      lastError: d.lastError,
      providerMessageId: d.providerMessageId,
      htmlBody: d.htmlBody,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
      sentAt: d.sentAt ? new Date(d.sentAt).toISOString() : undefined,
    };
  }

  const state = await readLocalStore();
  return state.emailLogs.find((e) => e.id === id) || null;
}

export async function writeAuditLog(params: {
  actorEmail: string;
  actorRole: AdminRole | "candidate" | "system";
  action: string;
  targetType: AuditLogRecord["targetType"];
  targetId: string;
  details: string;
  ipAddress?: string;
}): Promise<void> {
  const record: AuditLogRecord = {
    id: generateId("aud"),
    actorEmail: params.actorEmail,
    actorRole: params.actorRole,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId,
    details: params.details,
    ipAddress: params.ipAddress ? sha256Hex(params.ipAddress).slice(0, 16) : undefined,
    createdAt: new Date().toISOString(),
  };

  if (await useMongo()) {
    await AuditLogModel.create({
      auditId: record.id,
      actorEmail: record.actorEmail,
      actorRole: record.actorRole,
      action: record.action,
      targetType: record.targetType,
      targetId: record.targetId,
      details: record.details,
      ipAddress: record.ipAddress || "",
    });
    return;
  }

  await serializeLocalWrite(async () => {
    const state = await readLocalStore();
    state.auditLogs.unshift(record);
    if (state.auditLogs.length > 1000) {
      state.auditLogs = state.auditLogs.slice(0, 1000);
    }
    await writeLocalStore(state);
  });
}

export async function listAuditLogs(limit = 100): Promise<AuditLogRecord[]> {
  if (await useMongo()) {
    const docs = await AuditLogModel.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean<Array<Record<string, any>>>();
    return docs.map((d) => ({
      id: d.auditId,
      actorEmail: d.actorEmail,
      actorRole: d.actorRole as AuditLogRecord["actorRole"],
      action: d.action,
      targetType: d.targetType as AuditLogRecord["targetType"],
      targetId: d.targetId,
      details: d.details,
      ipAddress: d.ipAddress,
      createdAt: new Date(d.createdAt).toISOString(),
    }));
  }

  const state = await readLocalStore();
  return state.auditLogs.slice(0, limit);
}

export async function saveApplicationDraft(params: {
  email: string;
  currentStep: number;
  data: Partial<CareerApplicationPayload>;
}): Promise<{ draftId: string; resumeToken: string; expiresAt: string }> {
  const rawToken = generateId("rsm") + sha256Hex(String(Math.random())).slice(0, 12);
  const tokenHash = sha256Hex(rawToken);
  const draftId = generateId("dft");
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  const normalizedEmail = params.email.trim().toLowerCase();

  if (await useMongo()) {
    await ApplicationDraftModel.create({
      draftId,
      tokenHash,
      email: normalizedEmail,
      currentStep: params.currentStep,
      data: params.data,
      expiresAt: new Date(expiresAt),
    });
  } else {
    await serializeLocalWrite(async () => {
      const state = await readLocalStore();
      const nowMs = Date.now();
      state.drafts = state.drafts.filter(
        (d) => new Date(d.expiresAt).getTime() > nowMs
      );
      state.drafts.unshift({
        draftId,
        tokenHash,
        email: normalizedEmail,
        currentStep: params.currentStep,
        data: params.data,
        expiresAt,
        updatedAt: new Date().toISOString(),
      });
      await writeLocalStore(state);
    });
  }

  return { draftId, resumeToken: rawToken, expiresAt };
}

export async function loadApplicationDraft(params: {
  resumeToken: string;
  email?: string;
}): Promise<{
  draftId: string;
  email: string;
  currentStep: number;
  data: Partial<CareerApplicationPayload>;
  expiresAt: string;
} | null> {
  const tokenHash = sha256Hex(params.resumeToken.trim());
  const nowMs = Date.now();

  if (await useMongo()) {
    const doc = await ApplicationDraftModel.findOne({ tokenHash }).lean<Record<string, any> | null>();
    if (!doc) return null;
    if (new Date(doc.expiresAt).getTime() <= nowMs) return null;
    if (
      params.email &&
      doc.email.toLowerCase() !== params.email.trim().toLowerCase()
    ) {
      return null;
    }
    return {
      draftId: doc.draftId,
      email: doc.email,
      currentStep: doc.currentStep,
      data: doc.data as Partial<CareerApplicationPayload>,
      expiresAt: new Date(doc.expiresAt).toISOString(),
    };
  }

  const state = await readLocalStore();
  const draft = state.drafts.find((d) => d.tokenHash === tokenHash);
  if (!draft) return null;
  if (new Date(draft.expiresAt).getTime() <= nowMs) return null;
  if (
    params.email &&
    draft.email.toLowerCase() !== params.email.trim().toLowerCase()
  ) {
    return null;
  }
  return {
    draftId: draft.draftId,
    email: draft.email,
    currentStep: draft.currentStep,
    data: draft.data,
    expiresAt: draft.expiresAt,
  };
}
