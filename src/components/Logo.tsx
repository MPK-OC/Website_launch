import Link from "next/link";
import { cx } from "@/lib/cx";

/** Ova Cure wordmark: lowercase "ova" in plum, "cure" in violet, closed with a pink dot. */
export function Logo({ size = "md", tile = false, tone = "brand", href = "/" }: { size?: "sm" | "md" | "lg"; tile?: boolean; tone?: "brand" | "light"; href?: string | null }) {
  const s = { sm: "text-[1.375rem]", md: "text-[1.7rem]", lg: "text-5xl" }[size];
  const light = tile || tone === "light";
  const mark = (
    <span className={cx("font-brand inline-flex items-baseline whitespace-nowrap leading-none", s, tile && "!rounded-2xl bg-ova-900 px-3.5 pt-2 pb-2.5")}>
      <span className={light ? "text-white" : "text-ova-900"}>ova</span>
      <span className={light ? "text-[#dcc6fb]" : "text-ova-600"}>cure</span>
      <span className="text-[#f283ab]">.</span>
    </span>
  );
  return href ? <Link href={href} aria-label="Ova Cure home">{mark}</Link> : mark;
}
