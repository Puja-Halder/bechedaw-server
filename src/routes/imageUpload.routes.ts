import { Router } from "express";
import multer from "multer";
import { uploadImage } from "../controllers/imageUpload.controller.js";
import authenticate from "../middlewares/authenticate.js";
import requireApprovedSeller from "../middlewares/requireApprovedSeller.js";
import AppError from "../utils/appError.js";

const router = Router();

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      callback(
        new AppError("Only JPEG, PNG, and WebP images are allowed.", 400)
      );
      return;
    }

    callback(null, true);
  },
});

router.post(
  "/image",
  authenticate,
  requireApprovedSeller,
  upload.single("image"),
  uploadImage
);

export default router;