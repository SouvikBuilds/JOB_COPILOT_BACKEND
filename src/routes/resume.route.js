import { Router } from "express";
import { uploadResume, getResume } from "../controller/resume.controller.js";
import { upload } from "../middleware/multer.middleware.js";

const router = Router();

router.route("/resume/upload").post(upload.single("resume"), uploadResume);

router.route("/resume").get(getResume);

export default router;
