import { Request, Response, NextFunction } from "express";
import { ZodType } from "zod";

type RequestData = {
  body: unknown;
  params: unknown;
  query: unknown;
};

const validateRequest = (schema: ZodType<RequestData>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });

      return;
    }

    req.body = result.data.body;
    next();
  };
};

export default validateRequest;