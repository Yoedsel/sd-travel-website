import { ok, withErrorHandling } from "@/lib/api-response";
import { getPublishedDestinations } from "@/services/destination.service";

export const GET = withErrorHandling(async () => ok(await getPublishedDestinations()));
