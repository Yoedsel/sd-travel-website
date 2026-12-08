import { ok, withErrorHandling } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import { settingsUpdateSchema } from "@/lib/validations/content.schema";
import { adminListSettings, adminUpsertSettings } from "@/services/content.service";

export const GET = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  return ok(await adminListSettings());
});

export const PATCH = withErrorHandling(async (request: Request) => {
  await requireAdmin(request);
  const { settings } = settingsUpdateSchema.parse(await request.json());
  return ok(await adminUpsertSettings(settings));
});
