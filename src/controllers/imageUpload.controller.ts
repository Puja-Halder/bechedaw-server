import { Request, Response, NextFunction } from "express";
import uploadImageToImgBB from "../services/imageUpload.service.js";
import AppError from "../utils/appError.js";

type UploadedImage = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
};

const uploadImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const file = (req as Request & { file?: UploadedImage }).file;

    if (!file) {
      throw new AppError("Please select an image to upload.", 400);
    }

    const imageUrl = await uploadImageToImgBB(file);

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully.",
      data: {
        url: imageUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

export { uploadImage };