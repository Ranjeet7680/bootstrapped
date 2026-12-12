import mongoose, { Schema } from "mongoose";
import dbConnect from "@/lib/mongodb";
import {
  ApplicationDraftModel,
  ApplicationModel,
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

const MigrationSchema = new Schema(
  {
    version: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const MigrationModel =
  mongoose.models.RecruitmentMigration ||
  mongoose.model("RecruitmentMigration", MigrationSchema);

declare global {
  // eslint-disable-next-line no-var
  var __recruitmentMigrationsReady: boolean | undefined;
}

export async function ensureRecruitmentMigrations(): Promise<{
  mode: "mongodb" | "local";
  version: string;
}> {
  if (!process.env.MONGODB_URI) {
    return { mode: "local", version: "2026.12.12-001" };
  }

  if (globalThis.__recruitmentMigrationsReady) {
    return { mode: "mongodb", version: "2026.12.12-001" };
  }

  const conn = await dbConnect();
  if (!conn) {
    return { mode: "local", version: "2026.12.12-001" };
  }

  const targetVersion = "2026.12.12-001";
  const existing = await MigrationModel.findOne({ version: targetVersion }).lean();
  if (!existing) {
    await Promise.all([
      CandidateModel.createIndexes(),
      ApplicationModel.createIndexes(),
      EducationModel.createIndexes(),
      CertificationModel.createIndexes(),
      ProjectModel.createIndexes(),
      ExperienceModel.createIndexes(),
      AttachmentModel.createIndexes(),
      RecruitmentStatusModel.createIndexes(),
      EmailDeliveryLogModel.createIndexes(),
      AuditLogModel.createIndexes(),
      ApplicationDraftModel.createIndexes(),
    ]);

    await MigrationModel.updateOne(
      { version: targetVersion },
      {
        $setOnInsert: {
          version: targetVersion,
          description:
            "Initialize recruitment portal collections, unique tracking/candidate indexes, skill filter indexes, and draft TTL indexes.",
          appliedAt: new Date(),
        },
      },
      { upsert: true }
    );
  }

  globalThis.__recruitmentMigrationsReady = true;
  return { mode: "mongodb", version: targetVersion };
}
