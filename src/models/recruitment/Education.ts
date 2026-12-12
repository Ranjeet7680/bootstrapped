import mongoose, { Schema } from "mongoose";

const EducationSchema = new Schema(
  {
    applicationId: { type: String, required: true, index: true },
    candidateId: { type: String, required: true, index: true },
    entryId: { type: String, required: true },
    institution: { type: String, required: true },
    degree: { type: String, required: true },
    specialization: { type: String, required: true },
    startYear: { type: String, required: true },
    graduationYear: { type: String, required: true },
    status: { type: String, required: true },
    grade: { type: String, default: "" },
  },
  { timestamps: true }
);

export const EducationModel =
  mongoose.models.RecruitmentEducation ||
  mongoose.model("RecruitmentEducation", EducationSchema);
