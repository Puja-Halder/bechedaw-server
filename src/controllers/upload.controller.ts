import { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";
import AppError from "../utils/appError.js";

const uploadImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = res.locals.user;

    if (!user || user.role !== "seller") {
      throw new AppError("Only sellers can upload product images.", 403);
    }

    if (user.isBlocked) {
      throw new AppError("Your account is blocked.", 403);
    }

    if (user.sellerStatus !== "approved") {
      throw new AppError(
        "Your seller account must be approved before uploading images.",
        403
      );
    }

    if (!req.file) {
      throw new AppError("Please select an image to upload.", 400);
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(req.file.mimetype)) {
      throw new AppError(
        "Only JPEG, PNG, and WebP images are allowed.",
        400
      );
    }

    const imageBase64 = req.file.buffer.toString("base64");

    const formData = new URLSearchParams();
    formData.append("image", imageBase64);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${env.IMGBB_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success || !result.data?.url) {
      throw new AppError(
        result.error?.message || "Image hosting service rejected the upload.",
        502
      );
    }

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully.",
      data: {
        url: result.data.url,
        deleteUrl: result.data.delete_url,
      },
    });
  } catch (error) {
    next(error);
  }
};

export { uploadImage };