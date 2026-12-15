"use client";

import Link from "next/link";
import { dustySvg } from "@/lib/brand/dusty";
import { markSvg } from "@/lib/brand/mark";
import type { DustyState } from "@/lib/scene";

/** Animated Safaigiri mark: the receipt edge prints in, then the price curve draws. Static when motion is off. */
export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="logo" aria-label="Safaigiri home">
      <span className="logo-mark" dangerouslySetInnerHTML={{ __html: markSvg() }} />
      <span className="logo-word">safai<b>giri</b><span className="logo-deva" lang="hi" aria-hidden>सफ़ाईगिरी</span></span>
    </Link>
  );
}

/** Dusty the mascot. The state comes from real app events. Dusty guides and explains; it never nudges a sale or burn. */
export function Dusty({ state = "idle", size = 96, label }: { state?: DustyState; size?: number; label?: string }) {
  return (
    <span className={`dusty dusty-${state}`} style={{ width: size, height: size * 0.97 }} role="img" aria-label={label ?? `Dusty the dust explorer, ${state}`}>
      <span aria-hidden dangerouslySetInnerHTML={{ __html: dustySvg(state, { title: "" }) }} />
    </span>
  );
}
