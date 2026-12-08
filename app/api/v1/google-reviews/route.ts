import { connection } from "next/server";
import { ok, withErrorHandling } from "@/lib/api-response";
import { getGoogleReviews } from "@/services/google-reviews.service";

/** Returns { enabled: false } until the Google Business Profile is configured in the CMS. */
export const GET = withErrorHandling(async () => {
  await connection(); // always evaluated at request time
  return ok(await getGoogleReviews());
});
