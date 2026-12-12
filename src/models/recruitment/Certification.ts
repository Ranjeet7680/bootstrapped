import mongoose, { Schema } from "mongoose";

const CertificationSchema = new Schema(
  {
    applicationId: { type: String, required: true, index: true },
    candidateId: { type: String, required: true, index: true },
    entryId: { type: String, required: true },
    name: { type: String, required: true },
    issuingOrganization: { type: String, required: true },
    issueDate: { type: String, required: true },
    credentialId: { type: String, default: "" },
    verificationUrl: { type: String, default: "" },
    attachmentId: { type: String, default: "" },
  },
  { timestamps: true }
);

export const CertificationModel =
  mongoose.models.RecruitmentCertification ||
  mongoose.model("RecruitmentCertification", CertificationSchema);
