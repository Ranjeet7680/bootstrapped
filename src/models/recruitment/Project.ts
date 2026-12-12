import mongoose, { Schema } from "mongoose";

const ProjectSchema = new Schema(
  {
    applicationId: { type: String, required: true, index: true },
    candidateId: { type: String, required: true, index: true },
    entryId: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    techStack: { type: [String], default: [] },
    problemSolved: { type: String, required: true },
    contributions: { type: String, required: true },
    githubUrl: { type: String, default: "" },
    liveUrl: { type: String, default: "" },
    outcome: { type: String, required: true },
    projectType: { type: String, required: true },
  },
  { timestamps: true }
);

export const ProjectModel =
  mongoose.models.RecruitmentProject ||
  mongoose.model("RecruitmentProject", ProjectSchema);
