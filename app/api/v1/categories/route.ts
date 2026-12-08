import { ok, withErrorHandling } from "@/lib/api-response";
import { getCategories } from "@/services/tour.service";

export const GET = withErrorHandling(async () => ok(await getCategories()));
