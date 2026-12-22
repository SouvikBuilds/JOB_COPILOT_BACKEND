import { processResume } from "../services/resume.service.js";
import { Resume } from "../models/resume.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      console.log("File url is missing.");
      throw new ApiError(400, "Resume file missing");
    }

    const parsedResume = await processResume(req.file);
    return res
      .status(201)
      .json(new ApiResponse(201, parsedResume, "Resume uploaded successfully"));
  } catch (error) {
    console.log("Error while uploading resume: ", error);
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(500, "Error while uploading resume");
  }
};

const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne().sort({ createdAt: -1 });
    return res
      .status(200)
      .json(new ApiResponse(200, resume, "Resume fetched successfully"));
  } catch (error) {
    console.log("Error while getting resume: ", error);
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(500, "Error while fetching resume");
  }
};

export { uploadResume, getResume };
