import Link from "next/link";
import { cn } from "@/lib/utils";

export function CategoryFilter({
  categories,
  active,
}: {
  categories: { slug: string; name: string; _count: { tours: number } }[];
  active?: string;
}) {
  const items = [{ slug: "", name: "All journeys" }, ...categories.filter((c) => c._count.tours > 0)];
  return (
    <nav aria-label="Filter by category" className="-mx-5 overflow-x-auto px-5">
      <ul className="flex gap-2">
        {items.map((c) => {
          const isActive = (active ?? "") === c.slug;
          return (
            <li key={c.slug || "all"}>
              <Link
                href={c.slug ? `/tours?category=${c.slug}` : "/tours"}
                scroll={false}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center rounded-full border px-5 text-sm font-medium whitespace-nowrap transition",
                  isActive ? "border-navy bg-navy text-white" : "border-line bg-white text-navy hover:border-navy/40",
                )}
              >
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
