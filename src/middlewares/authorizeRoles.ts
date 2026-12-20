
import { Request, Response, NextFunction } from "express";

type UserRole = "user" | "seller" | "admin";

const authorizeRoles = (...allowedRoles: UserRole[]) => {
  return (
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

    if (!allowedRoles.includes(user.role as UserRole)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });

      return;
    }

    next();
  };
};

export default authorizeRoles;
