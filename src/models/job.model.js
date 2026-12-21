import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    externalId: { type: String, required: true },
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, default: "" },
    url: { type: String, required: true },
    description: { type: String, default: "" },
    platform: {
      type: String,
      enum: ["greenhouse", "lever", "ashby"],
      required: true,
    },
    status: {
      type: String,
      enum: ["new", "scored", "approved", "rejected", "applied"],
      default: "new",
    },
    score: { type: Number, default: null },
    reason: { type: String, default: "" },
  },
  { timestamps: true },
);

jobSchema.index({ platform: 1, externalId: 1 }, { unique: true });

export const Job = mongoose.model("Job", jobSchema);
