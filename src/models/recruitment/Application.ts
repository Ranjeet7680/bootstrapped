import mongoose, { Schema } from "mongoose";

const ApplicationSchema = new Schema(
  {
    applicationId: { type: String, required: true, unique: true, index: true },
    trackingId: { type: String, required: true, unique: true, index: true },
    candidateId: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: [
        "new",
        "under_review",
        "shortlisted",
        "interview_scheduled",
        "selected",
        "rejected",
        "withdrawn",
      ],
      default: "new",
      index: true,
    },
    position: { type: String, required: true, index: true },
    employmentType: { type: String, required: true, index: true },
    workMode: { type: String, required: true, index: true },
    experienceLevel: { type: String, required: true, index: true },
    skillsFlat: { type: [String], default: [], index: true },
    payload: { type: Schema.Types.Mixed, required: true },
    interviews: { type: [Schema.Types.Mixed], default: [] },
    internalNotes: { type: [Schema.Types.Mixed], default: [] },
    retentionExpiresAt: { type: Date, required: true, index: true },
    deletedAt: { type: Date, default: null, index: true },
    submittedIpHash: { type: String, default: "" },
  },
  { timestamps: true }
);

ApplicationSchema.index({ createdAt: -1 });

export const ApplicationModel =
  mongoose.models.RecruitmentApplication ||
  mongoose.model("RecruitmentApplication", ApplicationSchema);
