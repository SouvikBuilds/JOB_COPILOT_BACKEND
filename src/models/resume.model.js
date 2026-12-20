import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
    },
    rawText: {
      type: String,
      required: true,
    },
    profile: {
      name: String,
      summary: String,
      skills: [String],
      roles: [String],
      level: { type: String, enum: ["intern", "junior", "mid", "senior"] },
      experience: [
        { company: String, title: String, duration: String, bullets: [String] },
      ],
      projects: [{ name: String, techStack: [String], bullets: [String] }],
      education: [{ institute: String, degree: String, year: String }],
    },
  },
  { timestamps: true },
);

export const Resume = mongoose.model("Resume", resumeSchema);
