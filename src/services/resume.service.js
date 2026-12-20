import { extractText } from "../utils/extractText.js";
import { ask_llm } from "./llm.service.js";
import { PARSE_RESUME_PROMPT } from "../prompt/parseResume.js";
import { profileSchema } from "../utils/Schema.js";
import { Resume } from "../models/resume.model.js";

export const processResume = async (file) => {
  try {
    if (!file) {
      console.log("File is missing");
      throw new Error("File is missing");
    }
    const rawText = await extractText(file.path);
    const response = await ask_llm(rawText,PARSE_RESUME_PROMPT);

    const profile = profileSchema.parse(response);
    await Resume.deleteMany({});
    return Resume.create({ fileName: file.originalname, rawText, profile });
  } catch (error) {
    console.log("Error while parsing resume.Error: ", error);
    throw error;
  }
};
