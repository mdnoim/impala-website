import type { Accent } from "@/i18n";

/** A display heading with one word set in the brand's italic serif. */
export function AccentHeading({ text: [before, accent, after], as: Tag = "h2", className = "" }: { text: Accent; as?: "h1" | "h2" | "p"; className?: string }) {
  return (
    <Tag className={`display ${Tag === "h2" ? "h-section" : ""} ${className}`}>
      {before} <em>{accent}</em>
      {/^[.,?؟]/.test(after) ? after : ` ${after}`}
    </Tag>
  );
}
