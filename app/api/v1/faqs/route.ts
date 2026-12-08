import { ok, withErrorHandling } from "@/lib/api-response";
import { getPublishedFaqs } from "@/services/content.service";

export const GET = withErrorHandling(async () => ok(await getPublishedFaqs()));
