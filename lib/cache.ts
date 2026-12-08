import "server-only";
import { revalidateTag } from "next/cache";

/**
 * Expire cached public content immediately after an admin write,
 * so editors see their change on the next page load.
 */
export function invalidate(...tags: (string | null | undefined)[]) {
  for (const tag of new Set(tags.filter(Boolean) as string[])) {
    revalidateTag(tag, { expire: 0 });
  }
}
