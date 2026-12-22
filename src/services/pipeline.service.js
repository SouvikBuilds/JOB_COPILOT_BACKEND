import { fetchAllJobs, saveJobs } from "./jobFetch.sevice.js";
import { scoreNewJobs } from "./jobScore.service.js";
import { filterJobs } from "../utils/filterJobs.js";

const SCORE_LIMIT = 50;

let isRunning = false;

export const runDailyPipeline = async () => {
  if (isRunning) {
    console.log("Daily pipeline is already running, skipping this run");
    return;
  }

  isRunning = true;

  try {
    console.log("Daily pipeline started");

    const jobs = await fetchAllJobs();
    const filtered = filterJobs(jobs);
    const saved = await saveJobs(filtered);
    const { scored, failed } = await scoreNewJobs(SCORE_LIMIT);

    console.log(
      `Daily pipeline finished: fetched ${jobs.length}, kept ${filtered.length}, saved ${saved}, scored ${scored}, failed ${failed}`,
    );
  } catch (error) {
    // Only log: nothing catches a rethrown error in a cron run
    console.log("Error while running daily pipeline: ", error);
  } finally {
    isRunning = false;
  }
};
