import { Response } from "express";

interface ApiResponseOptions<T> {
  message: string;
  data?: T;
  statusCode?: number;
}

const sendResponse = <T>(
  res: Response,
  options: ApiResponseOptions<T>
): void => {
  const { message, data, statusCode = 200 } = options;

  res.status(statusCode).json({
    success: true,
    message,
    data: data ?? null,
  });
};

export default sendResponse;