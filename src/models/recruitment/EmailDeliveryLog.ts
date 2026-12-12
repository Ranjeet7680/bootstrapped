import mongoose, { Schema } from "mongoose";

const EmailDeliveryLogSchema = new Schema(
  {
    logId: { type: String, required: true, unique: true, index: true },
    applicationId: { type: String, required: true, index: true },
    trackingId: { type: String, required: true, index: true },
    recipientType: {
      type: String,
      enum: [
        "recruitment_team",
        "candidate_confirmation",
        "status_update",
        "interview_invite",
        "draft_resume",
      ],
      required: true,
    },
    recipientEmail: { type: String, required: true },
    subject: { type: String, required: true },
    provider: { type: String, enum: ["resend", "smtp", "none"], default: "none" },
    status: {
      type: String,
      enum: ["pending", "sent", "failed", "retrying"],
      default: "pending",
      index: true,
    },
    attempts: { type: Number, default: 0 },
    lastError: { type: String, default: "" },
    providerMessageId: { type: String, default: "" },
    htmlBody: { type: String, default: "" },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const EmailDeliveryLogModel =
  mongoose.models.RecruitmentEmailDeliveryLog ||
  mongoose.model("RecruitmentEmailDeliveryLog", EmailDeliveryLogSchema);
