import { SceneVideo } from "./SceneVideo";

const STEPS: { n: string; title: string; text: string; video: string; label: string }[] = [
  { n: "1", title: "The accumulation", text: "Swaps, airdrops, experiments, forgotten positions. A wallet fills up. More assets is not more understanding.", video: "accumulation", label: "Illustration: tokens and shapes pour into a wallet" },
  { n: "2", title: "The investigation", text: "Each token is checked for identity, market and liquidity. Provenance and holders stay dark when we cannot establish them, and we say so.", video: "investigation", label: "Illustration: five cards, three lit, two left dark" },
  { n: "3", title: "The decision", text: "Keep, exit, close, burn or review. Review is the safest answer when the evidence is thin or conflicting.", video: "decision", label: "Illustration: five bays labelled keep, review, exit, close and burn" },
  { n: "4", title: "The transaction", text: "You see exactly what will change. Your own wallet approves it. We never hold keys and never sign for you.", video: "transaction", label: "Illustration: one item moves to the other slot after approval" },
  { n: "5", title: "The receipt", text: "A receipt with the signature, checkable against the chain by anyone, not just by us.", video: "receipt", label: "Illustration: a paper receipt unrolls beside the jar" },
  { n: "6", title: "The outcome", text: "The same wallet, now with a decision and a reason for every item. Clarity and control, not a promise of profit.", video: "final-state", label: "Illustration: items sit in neat slots beside a glowing jar" },
  { n: "+", title: "What closing returns", text: "Closing an empty token account gives its rent deposit back to you. That is the SOL the jar collects.", video: "jar-fill", label: "Illustration: a jar fills with layered green" },
];

/** The product story as a short reel. All clips are illustrations: no number on this section is data. */
export function StoryReel() {
  return (
    <section id="how" aria-labelledby="how-h" style={{ marginTop: 40 }}>
      <h2 id="how-h" className="reel-h">How it works</h2>
      <p className="muted" style={{ maxWidth: 560 }}>Every asset gets a decision, every decision gets evidence, and every action gets verified. The pictures below are illustrations, not live data.</p>
      <div className="reel">
        {STEPS.map((s) => (
          <figure key={s.title} className="glass reel-item">
            <SceneVideo name={s.video} label={s.label} />
            <figcaption><span className="mono reel-n">{s.n}</span><strong>{s.title}</strong><span className="reel-t">{s.text}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
