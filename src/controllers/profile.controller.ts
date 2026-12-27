
import type { Request, Response, NextFunction } from "express";
import {
  getProfile as getProfileService,
  updateProfile as updateProfileService,
} from "../services/profile.service.js";

export const getProfile = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const profile = await getProfileService(
      String(res.locals.user.id)
    );

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully.",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const profile = await updateProfileService({
      userId: String(res.locals.user.id),
      name: req.body.name,
      phone: req.body.phone,
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};
