import { searchResumeChunks } from "./embedding.service.js";
import { SCORE_SYSTEM_PROMPT } from "../prompt/scoreJob.js";
import { buildScoreUserPrompt } from "../prompt/scoreJob.js";
import { ask_llm } from "./llm.service.js";
import { countResumeChunks } from "./qdrant.service.js";
import ApiError from "../utils/ApiError.js";

import { Job } from "../models/job.model.js";

export const scoreJob = async (job) => {
  try {
    const searchQuery = `${job.title} ${(job.description || "").slice(0, 1000)}`;
    const queryChunks = await searchResumeChunks(searchQuery, 4);

    const userPrompt = buildScoreUserPrompt(job, queryChunks);

    const llmResponse = await ask_llm(userPrompt, SCORE_SYSTEM_PROMPT);

    const rawScore = llmResponse?.score;

    if (!Number.isFinite(rawScore)) {
      throw new Error(`Job ${job._id}: score is not a number`);
    }

    const score = Math.min(100, Math.max(0, rawScore));
    const reason = llmResponse.reason || "";

    const updatedResponse = await Job.findByIdAndUpdate(
      job?._id,
      {
        score,
        reason,
        status: "scored",
      },
      { new: true },
    );

    return updatedResponse;
  } catch (error) {
    console.log("Error while scoring job", error);
    throw error;
  }
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export const scoreNewJobs = async (limit) => {
  try {
    // Without a resume every score is meaningless, so leave the jobs as "new"
    if ((await countResumeChunks()) === 0) {
      throw new ApiError(400, "Upload a resume before scoring jobs");
    }

    const jobs = await Job.find({ status: "new" }).limit(limit);
    let scored = 0;
    let failed = 0;

    for await (const job of jobs) {
      try {
        await scoreJob(job);
        scored++;
      } catch (error) {
        failed++;
        console.log(`Skipping: ${job._id}`, error.message);
      }
      await sleep(2500);
    }

    return { total: jobs.length, scored, failed };
  } catch (error) {
    console.log("Error while scoring new jobs: ", error);
    throw error;
  }
};
