import { ErrorRequestHandler } from "express";
import multer from "multer";
import AppError from "../utils/appError.js";
import { env } from "../config/env.js";

const globalErrorHandler: ErrorRequestHandler = (
  error,
  req,
  res,
  _next
) => {
  if (error instanceof multer.MulterError) {
    const statusCode =
      error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

    const messages: Record<string, string> = {
      LIMIT_FILE_SIZE: "Image size must not exceed 5 MB.",
      LIMIT_FILE_COUNT: "Too many images uploaded.",
      LIMIT_UNEXPECTED_FILE: "Unexpected image upload field.",
      LIMIT_PART_COUNT: "Too many multipart fields.",
    };

    res.status(statusCode).json({
      success: false,
      message:
        messages[error.code] || "Image upload failed. Please try again.",
    });

    return;
  }

  const statusCode =
    error instanceof AppError ? error.statusCode : 500;

  if (statusCode >= 500) {
    console.error("Server Error:", {
      method: req.method,
      url: req.originalUrl,
      name: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
  }

  const message =
    error instanceof AppError
      ? error.message
      : env.NODE_ENV === "production"
        ? "Internal server error"
        : error instanceof Error
          ? error.message
          : "Something went wrong";

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default globalErrorHandler;