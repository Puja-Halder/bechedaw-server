import { env } from "../config/env.js";
import AppError from "../utils/appError.js";

type UploadedImage = {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
};

type ImgBBResponse = {
  success: boolean;
  data?: {
    url?: string;
    display_url?: string;
  };
  error?: {
    message?: string;
  };
};

const uploadImageToImgBB = async (file: UploadedImage) => {
  if (!env.IMGBB_API_KEY) {
    throw new AppError("Image hosting is not configured.", 500);
  }

  const formData = new FormData();

  const imageBlob = new Blob([new Uint8Array(file.buffer)], {
    type: file.mimetype,
  });

  formData.append("image", imageBlob, file.originalname);

  const uploadUrl = new URL("https://api.imgbb.com/1/upload");
  uploadUrl.searchParams.set("key", env.IMGBB_API_KEY);

  try {
    const response = await fetch(uploadUrl, {
      method: "POST",
      body: formData,
      signal: AbortSignal.timeout(30000),
    });

    const result = (await response.json()) as ImgBBResponse;

    if (!response.ok || !result.success || !result.data?.url) {
      throw new AppError(
        result.error?.message || "Image upload to ImgBB failed.",
        502
      );
    }

    return result.data.url;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(
      "Unable to upload image. Please try again.",
      502
    );
  }
};

export default uploadImageToImgBB;