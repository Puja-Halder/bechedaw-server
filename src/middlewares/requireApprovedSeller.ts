
import { Request, Response, NextFunction } from "express";

const requireApprovedSeller = (
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  const user = res.locals.user;

  if (!user) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });

    return;
  }

  if (user.role !== "seller") {
    res.status(403).json({
      success: false,
      message: "Only sellers can access this resource.",
    });

    return;
  }

  if (user.sellerStatus !== "approved") {
    res.status(403).json({
      success: false,
      message: "Your seller account has not been approved yet.",
    });

    return;
  }

  if (user.isBlocked) {
    res.status(403).json({
      success: false,
      message: "Your account has been blocked.",
    });

    return;
  }

  next();
};

export default requireApprovedSeller;
