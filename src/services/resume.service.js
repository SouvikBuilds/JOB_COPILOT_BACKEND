import { extractText } from "../utils/extractText.js";
import { ask_llm } from "./llm.service.js";
import { PARSE_RESUME_PROMPT } from "../prompt/parseResume.js";
import { profileSchema } from "../utils/Schema.js";
import { Resume } from "../models/resume.model.js";
import { buildChunks } from "../utils/chunker.js";
import {
  buildResumePoints,
  deleteResumePoints,
  getResumePointIds,
  saveResumePoints,
} from "./qdrant.service.js";
import ApiError from "../utils/ApiError.js";

export const processResume = async (file) => {
  try {
    if (!file) throw new Error("File is missing");

    const rawText = await extractText(file.path);
    const response = await ask_llm(rawText, PARSE_RESUME_PROMPT);
    const profile = profileSchema.parse(response);

    // Prepare everything first, so a failure here leaves the old resume alone
    const resume = new Resume({
      fileName: file.originalname,
      rawText,
      profile,
    });

    await resume.validate();

    const chunks = buildChunks(resume.profile);
    if (chunks.length === 0) {
      throw new ApiError(422, "Could not read any details from this resume");
    }

    const points = await buildResumePoints(resume._id.toString(), chunks);
    const oldPointIds = await getResumePointIds();

    try {
      await saveResumePoints(points);
      await resume.save();
    } catch (error) {
      // Undo the new chunks so only the old resume is used for scoring
      await deleteResumePoints(points.map((p) => p.id)).catch((undoError) =>
        console.log("Error while removing new resume chunks: ", undoError),
      );
      throw error;
    }

    // The new resume is stored, so the old one can go
    await deleteResumePoints(oldPointIds);
    await Resume.deleteMany({ _id: { $ne: resume._id } });
    console.log(`Stored ${points.length} chunks in Qdrant`);

    return resume;
  } catch (error) {
    console.log("Error while processing resume: ", error);
    throw error;
  }
};
