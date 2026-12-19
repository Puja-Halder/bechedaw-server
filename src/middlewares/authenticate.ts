
import { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../config/auth.js";

const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });

      return;
    }

    res.locals.user = session.user;
    res.locals.session = session.session;

    next();
  } catch (error) {
    next(error);
  }
};

export default authenticate;
