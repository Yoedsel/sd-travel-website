import { ok, withErrorHandling } from "@/lib/api-response";
import { getPublicSettings } from "@/services/content.service";

/** Only settings flagged is_public are exposed. */
export const GET = withErrorHandling(async () => ok(await getPublicSettings()));
