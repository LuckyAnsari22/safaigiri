# Asset manifest

Every visual asset in the repository, with its origin. Nothing here is downloaded from a third party, so there are no external licences to track. If an external asset is ever added, record: name, source URL, creator, licence, attribution wording, format, exact file size, location, commercial-use status, verification date.

| Name | Source | Creator | Licence | Format | Location | Commercial use |
|---|---|---|---|---|---|---|
| Safaigiri mark (logo) | Original, drawn in code | Project author | MIT (project) | SVG | `public/brand/safaigiri-logo.svg`, `src/app/icon.svg` | Yes |
| Safaigiri wordmark | Original, drawn in code | Project author | MIT (project) | SVG | `public/brand/safaigiri-wordmark.svg` | Yes |
| Dusty mascot (5 states) | Original, drawn in code | Project author | MIT (project) | SVG | `public/assets/mascot/dusty-*.svg` | Yes |
| SOL Recovery Jar (3D + SVG) | Original, built from three.js primitives at runtime; no model file | Project author | MIT (project) | none | `src/app/components/hero/RecoveryJar3D.tsx`, `JarSvg.tsx` | Yes |
| Share card | Original, rendered by `next/og` | Project author | MIT (project) | PNG at request time | `src/app/api/og/[mint]/route.tsx` | Yes |

Regenerate the SVG files with `npx tsx scripts/brand.mts`.

Measured sizes: not yet recorded for a production build; do this before submitting (`npm run build`, then check the first-load JS in the route table and the Network tab). No performance claim is made until then.
