import { ok, withErrorHandling } from "@/lib/api-response";
import { getPublishedExperiences } from "@/services/experience.service";

export const GET = withErrorHandling(async () => ok(await getPublishedExperiences()));
