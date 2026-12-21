import { Job } from "../models/job.model.js";
import { fetchAllJobs, saveJobs } from "../services/jobFetch.sevice.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { filterJobs } from "../utils/filterJobs.js";

const getJobs = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const jobs = await Job.find(filter).sort({ createdAt: -1 });

    return res
      .status(200)
      .json(new ApiResponse(200, jobs, "Jobs fetched successfully"));
  } catch (error) {
    console.log("Error while getting all jobs: ", error);
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, "Error while fetching jobs");
  }
};

const fetchJobs = async (req, res) => {
  try {
    const jobs = await fetchAllJobs();
    const filtered = await filterJobs(jobs);
    const jobResponse = await saveJobs(filtered);

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { fetched: jobs.length, kept: filtered.length, jobResponse },
          "All jobs fetched and saved",
        ),
      );
  } catch (error) {
    console.log("Error while fetching jobs");
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(500, "Error while fetching jobs");
  }
};

export { getJobs, fetchJobs };
