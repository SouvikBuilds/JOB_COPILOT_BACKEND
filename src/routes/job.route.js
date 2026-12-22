import {
  fetchJobs,
  getJobs,
  scoreJobs,
  updateJobStatus,
} from "../controller/job.controller.js";
import { Router } from "express";

const router = Router();

router.route("/jobs/fetch").post(fetchJobs);
router.route("/jobs").get(getJobs);

router.route("/jobs/score").post(scoreJobs);
router.route("/jobs/:jobId/status").patch(updateJobStatus);

export default router;
