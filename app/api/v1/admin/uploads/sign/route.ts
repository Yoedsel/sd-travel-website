import { z } from "zod";
import { fail, ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { createUploadSignature, isCloudinaryConfigured } from "@/lib/cloudinary";

const bodySchema = z.object({ folder: z.string().max(40).default("general") });

/** Returns a signed payload for direct browser → Cloudinary uploads. */
export const POST = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  if (!isCloudinaryConfigured()) {
    return fail(503, "UPLOADS_DISABLED", "Image uploads are not configured. Paste an image URL instead.");
  }
  const { folder } = bodySchema.parse(await request.json().catch(() => ({})));
  return ok(createUploadSignature(folder));
});
