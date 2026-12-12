import mongoose, { Schema } from "mongoose";

const CandidateSchema = new Schema(
  {
    candidateId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, index: true },
    countryCode: { type: String, required: true },
    mobileNumber: { type: String, required: true },
    headline: { type: String, required: true },
    country: { type: String, required: true },
    state: { type: String, required: true },
    city: { type: String, required: true },
    linkedinUrl: { type: String, default: "" },
    portfolioUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

export const CandidateModel =
  mongoose.models.RecruitmentCandidate ||
  mongoose.model("RecruitmentCandidate", CandidateSchema);
