import mongoose, { Schema } from "mongoose";

const AttachmentSchema = new Schema(
  {
    attachmentId: { type: String, required: true, unique: true, index: true },
    applicationId: { type: String, default: "", index: true },
    kind: {
      type: String,
      enum: ["resume", "cover_letter", "certificate", "supporting"],
      required: true,
    },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    sha256: { type: String, required: true },
    scanStatus: {
      type: String,
      enum: ["clean", "flagged", "rejected"],
      required: true,
    },
    scanSummary: { type: String, required: true },
    dataBase64: { type: String, required: true },
  },
  { timestamps: true }
);

export const AttachmentModel =
  mongoose.models.RecruitmentAttachment ||
  mongoose.model("RecruitmentAttachment", AttachmentSchema);
