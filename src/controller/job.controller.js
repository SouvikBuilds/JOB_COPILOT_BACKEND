import { Job } from "../models/job.model.js";
import { fetchAllJobs, saveJobs } from "../services/jobFetch.sevice.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { filterJobs } from "../utils/filterJobs.js";

import { scoreNewJobs } from "../services/jobScore.service.js";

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

const scoreJobs = async (req, res) => {
  try {
    const { limit } = req.query;

    const actualLimit = Math.min(
      Math.max(Math.floor(Number(limit)) || 20, 1),
      50,
    );

    const response = await scoreNewJobs(actualLimit);

    return res
      .status(200)
      .json(new ApiResponse(200, response, "Jobs scored successfully"));
  } catch (error) {
    console.log("Error while scoring Jobs in controller: ", error);
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, "Error while scoring jobs in controller");
  }
};

const updateJobStatus = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { newStatus } = req.body;

    if (!["approved", "rejected", "applied"].includes(newStatus)) {
      throw new ApiError(400, "Status must be approved, rejected or applied");
    }

    const response = await Job.findByIdAndUpdate(
      jobId,
      { status: newStatus },
      { new: true },
    );

    if (!response) {
      throw new ApiError(404, "Job not found");
    }

    return res
      .status(200)
      .json(new ApiResponse(200, response, "Job Updated Successfully"));
  } catch (error) {
    console.log("Error while updating job status: ", error);
    if (error instanceof ApiError) throw error;

    throw new ApiError(500, "Error while updating job status");
  }
};

export { getJobs, fetchJobs, scoreJobs, updateJobStatus };
