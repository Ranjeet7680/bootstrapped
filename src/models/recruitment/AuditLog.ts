import mongoose, { Schema } from "mongoose";

const AuditLogSchema = new Schema(
  {
    auditId: { type: String, required: true, unique: true, index: true },
    actorEmail: { type: String, required: true, index: true },
    actorRole: { type: String, required: true },
    action: { type: String, required: true, index: true },
    targetType: { type: String, required: true },
    targetId: { type: String, required: true, index: true },
    details: { type: String, required: true },
    ipAddress: { type: String, default: "" },
  },
  { timestamps: true }
);

AuditLogSchema.index({ createdAt: -1 });

export const AuditLogModel =
  mongoose.models.RecruitmentAuditLog ||
  mongoose.model("RecruitmentAuditLog", AuditLogSchema);
