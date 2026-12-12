import mongoose, { Schema } from "mongoose";

const ApplicationDraftSchema = new Schema(
  {
    draftId: { type: String, required: true, unique: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, lowercase: true, index: true },
    currentStep: { type: Number, default: 1 },
    data: { type: Schema.Types.Mixed, required: true },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);

export const ApplicationDraftModel =
  mongoose.models.RecruitmentApplicationDraft ||
  mongoose.model("RecruitmentApplicationDraft", ApplicationDraftSchema);
