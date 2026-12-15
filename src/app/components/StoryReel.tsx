import { SceneVideo } from "./SceneVideo";

const STEPS: { n: string; title: string; text: string; video: string; label: string }[] = [
  { n: "1", title: "Piles up", text: "Airdrops, old swaps.", video: "accumulation", label: "Illustration: tokens and shapes pour into a wallet" },
  { n: "2", title: "We look", text: "Issuer, holders, pool.", video: "investigation", label: "Illustration: five cards, three lit, two left dark" },
  { n: "3", title: "Five piles", text: "Keep, sell, close, burn, review.", video: "decision", label: "Illustration: five bays labelled keep, review, exit, close and burn" },
  { n: "4", title: "You sign", text: "We hold no keys.", video: "transaction", label: "Illustration: one item moves to the other slot after approval" },
  { n: "5", title: "Receipt", text: "Check it on chain.", video: "receipt", label: "Illustration: a paper receipt unrolls beside the jar" },
  { n: "6", title: "Tidier", text: "A reason on every token.", video: "final-state", label: "Illustration: items sit in neat slots beside a glowing jar" },
  { n: "+", title: "SOL back", text: "Close empty, get rent.", video: "jar-fill", label: "Illustration: a jar fills with layered green" },
];

/** The product story as a short reel. All clips are illustrations: no number on this section is data. */
export function StoryReel() {
  return (
    <section id="how" aria-labelledby="how-h" style={{ marginTop: 40 }}>
      <h2 id="how-h" className="reel-h glitch" data-text="How it works">How it works <span className="reel-tag mono">illustrations</span></h2>
      <div className="reel">
        {STEPS.map((s) => (
          <figure key={s.title} className="reel-item">
            <SceneVideo name={s.video} label={s.label} />
            <figcaption><span className="mono reel-n">{s.n}</span><strong>{s.title}</strong><span className="reel-t">{s.text}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
