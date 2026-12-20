
import { Request, Response, NextFunction } from "express";

const requireActiveUser = (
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

  if (user.isBlocked) {
    res.status(403).json({
      success: false,
      message: "Your account has been blocked. Please contact support.",
    });

    return;
  }

  next();
};

export default requireActiveUser;
