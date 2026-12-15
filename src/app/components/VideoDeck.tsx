"use client";

import { useEffect, useState } from "react";
import { SceneVideo } from "./SceneVideo";
import { useGame } from "../game/GameProvider";

const CLIPS: { name: string; title: string; text: string; label: string }[] = [
  { name: "ambient-landscape", title: "Quiet hills", text: "Paper hills at dusk. Nothing to do yet.", label: "Illustration: layered green paper hills with glowing discs falling" },
  { name: "accumulation", title: "The pile grows", text: "Swaps, airdrops and experiments fill a wallet.", label: "Illustration: tokens and shapes pour into a wallet" },
  { name: "investigation", title: "One by one", text: "Identity, market, liquidity. Lit up in turn.", label: "Illustration: five cards, three lit, two left dark" },
  { name: "decision", title: "Five bins", text: "Keep, review, exit, close or burn.", label: "Illustration: five bays labelled keep, review, exit, close and burn" },
  { name: "transaction", title: "Your wallet signs", text: "We never do.", label: "Illustration: one item moves to the other slot after approval" },
  { name: "receipt", title: "The receipt", text: "Signature included. Check it on chain.", label: "Illustration: a paper receipt unrolls beside the jar" },
  { name: "final-state", title: "Everything has a place", text: "A decision and a reason for each token.", label: "Illustration: items sit in neat slots beside a glowing jar" },
  { name: "jar-fill", title: "Rent comes back", text: "Closing an empty account returns its deposit.", label: "Illustration: a jar fills with layered green" },
  { name: "paper-wipe", title: "Next page", text: "Clean sheet for the next wallet.", label: "Illustration: a sheet of green paper wipes across the screen" },
];

/** A scene player: one big clip, nine to pick from. It cycles by itself until you pick one (and never under reduced motion or Quiet mode). All clips are illustrations, not data. */
export function VideoDeck() {
  const { game } = useGame();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(false);

  useEffect(() => {
    if (!game || picked || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % CLIPS.length), 7000);
    return () => clearInterval(t);
  }, [game, picked]);

  const c = CLIPS[i];
  return (
    <section className="deck" aria-labelledby="deck-h">
      <h2 id="deck-h" className="reel-h glitch" data-text="Watch it work">Watch it work</h2>
      <p className="muted deck-sub">Nine scenes. Illustrations, no data.</p>
      <div className="deck-main">
        <SceneVideo key={c.name} name={c.name} label={c.label} className="deck-video" rounded={false} />
        <div className="deck-cap" aria-live="polite"><strong>{c.title}</strong><span>{c.text}</span></div>
      </div>
      <div className="deck-strip" role="group" aria-label="Pick a scene">
        {CLIPS.map((x, k) => (
          <button key={x.name} className={`deck-thumb${k === i ? " on" : ""}`} aria-pressed={k === i} onClick={() => { setI(k); setPicked(true); }} title={x.title}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/assets/video/${x.name}.webp`} alt="" width={160} height={90} loading="lazy" decoding="async" />
            <span className="mono">{String(k + 1).padStart(2, "0")}</span>
            <span className="sr-only">{x.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** A wide, short looping clip used as a divider between sections. */
export function VideoBand({ name, label }: { name: string; label: string }) {
  return <SceneVideo name={name} label={label} className="vband" rounded={false} />;
}
