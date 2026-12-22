import multer from "multer";
import ApiError from "../utils/ApiError.js";

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message;

  if (err instanceof multer.MulterError) {
    const tooLarge = err.code === "LIMIT_FILE_SIZE";
    statusCode = tooLarge ? 413 : 400;
    message = tooLarge ? "File must be 5 MB or smaller" : err.message;
  } else if (!(err instanceof ApiError) && statusCode >= 500) {
    // Unexpected errors can contain internal details, so log them instead
    console.log("Unhandled error: ", err);
    message = "Something went wrong";
  }

  return res.status(statusCode).json({
    statusCode,
    data: null,
    message,
    success: false,
    errors: err instanceof ApiError ? err.errors : [],
  });
};
