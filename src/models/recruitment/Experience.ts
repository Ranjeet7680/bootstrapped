import mongoose, { Schema } from "mongoose";

const ExperienceSchema = new Schema(
  {
    applicationId: { type: String, required: true, unique: true, index: true },
    candidateId: { type: String, required: true, index: true },
    experienceLevel: { type: String, required: true },
    totalExperience: { type: String, default: "" },
    previousOrganization: { type: String, default: "" },
    previousDesignation: { type: String, default: "" },
    employmentDuration: { type: String, default: "" },
    keyAchievements: { type: String, default: "" },
    internshipExperience: { type: String, default: "" },
    reasonForLeaving: { type: String, default: "" },
  },
  { timestamps: true }
);

export const ExperienceModel =
  mongoose.models.RecruitmentExperience ||
  mongoose.model("RecruitmentExperience", ExperienceSchema);
