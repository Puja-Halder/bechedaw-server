import { ErrorRequestHandler } from "express";
import AppError from "../utils/appError.js";
import { env } from "../config/env.js";

const globalErrorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  const statusCode =
    error instanceof AppError ? error.statusCode : 500;

  const message =
    error instanceof AppError
      ? error.message
      : env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message || "Something went wrong";

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default globalErrorHandler;