import { fetchJobs, getJobs } from "../controller/job.controller.js";
import { Router } from "express";

const router = Router();

router.route("/jobs/fetch").post(fetchJobs);
router.route("/jobs").get(getJobs);

export default router;
