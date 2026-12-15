// The scripted test cases for the demo page and the recorded video. Every mint is a real token with a recorded snapshot in
// /fixtures, so a case runs the same offline. Expectations are ranges, not exact figures: a live market moves.
export interface DemoCase {
  id: string;
  title: string;
  why: string; // one line: what this case proves
  mint: string;
  sizeUsd: number;
  expect: { refuse: true } | { refuse: false; minHaircut: number; maxHaircut: number };
}

export const DEMO_CASES: DemoCase[] = [
  { id: "A", title: "Deep pool", why: "A big token barely notices a $20,000 sale.", mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", sizeUsd: 20000, expect: { refuse: false, minHaircut: 0, maxHaircut: 0.04 } },
  { id: "B", title: "Famous, still thin", why: "Same $20,000 costs several times more on a popular meme coin.", mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", sizeUsd: 20000, expect: { refuse: false, minHaircut: 0.03, maxHaircut: 0.12 } },
  { id: "C", title: "Day-old pool", why: "A new pool prices fine until you try to leave.", mint: "NV2RYH954cTJ3ckFUpvfqaQXU4ARqqDH3562nFSpump", sizeUsd: 20000, expect: { refuse: false, minHaircut: 0.05, maxHaircut: 0.15 } },
  { id: "D", title: "Small bag, thin pool", why: "Even $300 of it loses roughly a tenth on the way out.", mint: "A3H3i6NApqJhuW17dXV6jdfKcJPmrRdz9dyAufWBXqnD", sizeUsd: 300, expect: { refuse: false, minHaircut: 0.04, maxHaircut: 0.2 } },
  { id: "E", title: "Same token, bigger bag", why: "Seven times the size: there is no buyer that deep. We refuse to guess.", mint: "A3H3i6NApqJhuW17dXV6jdfKcJPmrRdz9dyAufWBXqnD", sizeUsd: 2000, expect: { refuse: true } },
  { id: "F", title: "No exit at this size", why: "A $1,000 sale exceeds the pool's safe estimate range, so we refuse.", mint: "7PS3hXEvq7qNJwC6oDUB941cjfkvqiw3MmeHf7isCxGP", sizeUsd: 1000, expect: { refuse: true } },
];

export interface DemoOutcome { pass: boolean; label: string }

export function judge(c: DemoCase, est: { refusal: string | null; haircut: number | null }): DemoOutcome {
  if (c.expect.refuse) return est.refusal ? { pass: true, label: "refused, as expected" } : { pass: false, label: "expected a refusal" };
  if (est.refusal || est.haircut === null) return { pass: false, label: "refused (expected a number)" };
  const { minHaircut, maxHaircut } = c.expect;
  return est.haircut >= minHaircut && est.haircut <= maxHaircut ? { pass: true, label: "in the expected range" } : { pass: false, label: "market moved: outside the usual range" };
}
