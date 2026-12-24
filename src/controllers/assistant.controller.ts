import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { askBechedawAssistant } from "../services/assistant.service.js";
import AppError from "../utils/appError.js";

const assistantSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Please enter a question.")
    .max(1000, "Your question cannot exceed 1000 characters."),
});

const askAssistant = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validation = assistantSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0]?.message || "Invalid question.",
        400
      );
    }

    const result = await askBechedawAssistant(validation.data.question);

    res.status(200).json({
      success: true,
      message: "Assistant response generated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export { askAssistant };