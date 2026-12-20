import { extractText } from "../utils/extractText.js";
import { ask_llm } from "./llm.service.js";
import { PARSE_RESUME_PROMPT } from "../prompt/parseResume.js";
import { profileSchema } from "../utils/Schema.js";
import { Resume } from "../models/resume.model.js";
import { buildChunks } from "../utils/chunker.js";
import { storeResumeChunks } from "./qdrant.service.js";

export const processResume = async (file) => {
  try {
    if (!file) throw new Error("File is missing");

    const rawText = await extractText(file.path);
    const response = await ask_llm(rawText, PARSE_RESUME_PROMPT);
    const profile = profileSchema.parse(response);

    await Resume.deleteMany({});
    const resume = await Resume.create({
      fileName: file.originalname,
      rawText,
      profile,
    });

    const chunks = buildChunks(resume.profile);
    const count = await storeResumeChunks(resume._id.toString(), chunks);
    console.log(`Stored ${count} chunks in Qdrant`);

    return resume;
  } catch (error) {
    console.log("Error while processing resume: ", error);
    throw error;
  }
};
