import "server-only";
import { v2 as cloudinary } from "cloudinary";

const UPLOAD_FOLDER = "sd-travels";

export function isCloudinaryConfigured() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  return Boolean(
    CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET && !CLOUDINARY_CLOUD_NAME.startsWith("YOUR_"),
  );
}

/**
 * Creates a short-lived signature so the browser can upload directly to Cloudinary.
 * The API secret never leaves the server, and only signed uploads into our folder are allowed.
 */
export function createUploadSignature(subfolder: string) {
  const safeSub = subfolder.replace(/[^a-z0-9-]/gi, "").toLowerCase() || "general";
  const folder = `${UPLOAD_FOLDER}/${safeSub}`;
  const timestamp = Math.round(Date.now() / 1000);
  const paramsToSign = { folder, timestamp };
  const signature = cloudinary.utils.api_sign_request(paramsToSign, process.env.CLOUDINARY_API_SECRET!);

  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    folder,
    timestamp,
    signature,
  };
}
