import Link from "next/link";
import { cx } from "@/lib/cx";
import { Sprite, ART } from "./pixel";

/** Ova Cure wordmark in pixel style: big "Ova" + small "Cure." like the original logo, plus a pixel ovum mark. */
export function Logo({ size = "md", tile = false, href = "/" }: { size?: "sm" | "md" | "lg"; tile?: boolean; href?: string | null }) {
  const s = {
    sm: { px: 2, ova: "text-[13px]", cure: "text-[12px]" },
    md: { px: 3, ova: "text-[17px]", cure: "text-[15px]" },
    lg: { px: 5, ova: "text-[34px]", cure: "text-[26px]" },
  }[size];
  const mark = (
    <span className={cx("inline-flex items-center gap-2 leading-none", tile && "bg-ova-500 px-3 py-2.5 px-card")}>
      <Sprite art={ART.ovum} scale={s.px} />
      <span className="inline-flex items-end">
        <span className={cx("font-display", s.ova, tile ? "text-white" : "text-ova-600")}>Ova</span>
        <span className={cx("ml-0.5 translate-y-[0.3em] font-bold", s.cure, tile ? "text-blush-100" : "text-blush-500")}>Cure.</span>
      </span>
    </span>
  );
  return href ? <Link href={href} aria-label="Ova Cure home" className="inline-block">{mark}</Link> : mark;
}
