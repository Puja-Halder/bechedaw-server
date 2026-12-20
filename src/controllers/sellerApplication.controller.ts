
import { Request, Response, NextFunction } from "express";
import createSellerApplication from "../services/sellerApplication.service.js";
import sendResponse from "../utils/apiResponse.js";

const submitSellerApplication = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = res.locals.user?.id;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });

      return;
    }

    const application = await createSellerApplication(
      userId,
      req.body
    );

    sendResponse(res, {
      statusCode: 201,
      message: "Seller application submitted successfully",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

export { submitSellerApplication };
