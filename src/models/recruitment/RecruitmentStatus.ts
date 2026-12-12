import mongoose, { Schema } from "mongoose";

const RecruitmentStatusSchema = new Schema(
  {
    applicationId: { type: String, required: true, index: true },
    trackingId: { type: String, required: true, index: true },
    status: { type: String, required: true },
    changedBy: { type: String, required: true },
    note: { type: String, default: "" },
    changedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const RecruitmentStatusModel =
  mongoose.models.RecruitmentStatus ||
  mongoose.model("RecruitmentStatus", RecruitmentStatusSchema);
