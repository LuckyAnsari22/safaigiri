// Writes the static brand SVGs from their code sources.   npx tsx scripts/brand.mts
import { mkdirSync, writeFileSync } from "node:fs";
import { dustySvg } from "../src/lib/brand/dusty.ts";
import { markSvg, wordmarkSvg } from "../src/lib/brand/mark.ts";
import type { DustyState } from "../src/lib/scene.ts";

mkdirSync("public/brand", { recursive: true });
mkdirSync("public/assets/mascot", { recursive: true });
writeFileSync("public/brand/safaigiri-logo.svg", markSvg({ standalone: true }));
writeFileSync("public/brand/safaigiri-wordmark.svg", wordmarkSvg());
writeFileSync("src/app/icon.svg", markSvg({ standalone: true })); // favicon (Next.js file convention)
writeFileSync("public/assets/mascot/dusty.svg", dustySvg("idle", { standalone: true }));
for (const s of ["idle", "discovery", "thinking", "success", "warning"] as DustyState[]) writeFileSync(`public/assets/mascot/dusty-${s}.svg`, dustySvg(s, { standalone: true }));
console.log("brand files written");
