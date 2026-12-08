import { Fragment } from "react";
import { cn } from "@/lib/utils";

/**
 * Minimal, XSS-safe renderer for CMS text.
 * Supports: paragraphs (blank line), "## " / "### " headings and "- " bullet lists.
 * Content is rendered as React text, never as raw HTML.
 */
export function Prose({ content, className }: { content: string; className?: string }) {
  const blocks = content.replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  return (
    <div className={cn("space-y-5 text-[1.05rem] leading-relaxed text-ink/85", className)}>
      {blocks.map((block, i) => {
        if (block.startsWith("### ")) return <h3 key={i} className="pt-2 text-xl font-medium">{block.slice(4)}</h3>;
        if (block.startsWith("## ")) return <h2 key={i} className="pt-4 text-2xl font-medium">{block.slice(3)}</h2>;
        const lines = block.split("\n");
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="space-y-2">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-orange" />
                  <span>{l.slice(2)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {l}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
