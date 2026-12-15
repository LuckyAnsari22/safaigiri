"use client";

import { useState } from "react";
import { useGame } from "../game/GameProvider";

const QUESTIONS = [
  { q: "You close an empty token account. Where does its deposit (rent) go?", options: ["Back to your wallet", "To Safaigiri", "It is destroyed"], answer: 0 },
  { q: "Can closing an empty account be undone?", options: ["No, never", "Yes: you can open it again, which costs a new deposit", "Only with permission from the token issuer"], answer: 1 },
  { q: "You burn 5,000 units of a token. What happens?", options: ["They go to a recycle bin you can open", "They are gone for good", "They turn into SOL"], answer: 1 },
];

/** A short guide for someone who has never used Solana. Answering all three correctly earns a little XP (retries are free). */
export function Rent101() {
  const { award } = useGame();
  const [picked, setPicked] = useState<(number | null)[]>([null, null, null]);
  const [checked, setChecked] = useState(false);
  const allRight = picked.every((p, i) => p === QUESTIONS[i].answer);

  function check() {
    setChecked(true);
    if (allRight) award("rent_101");
  }

  return (
    <details id="rent101" className="card" style={{ marginTop: 12 }}>
      <summary>New to Solana? A 60-second guide (and a 3-question check)</summary>
      <ul style={{ margin: "8px 0 8px 18px", fontSize: 14, lineHeight: 1.5 }}>
        <li>Every token you hold lives in its own <strong>token account</strong>. Opening one costs a small deposit, called <strong>rent</strong>: about 0.002 SOL. Safaigiri reads the exact amount from each account.</li>
        <li>When a token account is <strong>empty</strong>, you can <strong>close</strong> it and the deposit comes back to you. Nothing is lost, and you can re-open it later.</li>
        <li><strong>Burning</strong> destroys tokens. It cannot be undone. Safaigiri never burns without your hold-to-confirm.</li>
        <li>When Safaigiri cannot work out what a token would sell for, it says so. That is not the same as worthless.</li>
      </ul>
      <p className="muted" style={{ fontSize: 13 }}>Hinglish: khali account band karoge to uska deposit (rent) wapas aapke wallet me aata hai. Burn karne se token hamesha ke liye khatam ho jata hai.</p>
      {QUESTIONS.map((x, i) => (
        <fieldset key={x.q} style={{ border: 0, padding: 0, margin: "10px 0" }}>
          <legend style={{ fontSize: 14, fontWeight: 600 }}>{i + 1}. {x.q}</legend>
          {x.options.map((o, k) => (
            <label key={o} style={{ display: "block", fontSize: 14 }}>
              <input type="radio" name={`rent-q${i}`} checked={picked[i] === k} onChange={() => { setChecked(false); setPicked((p) => p.map((v, j) => (j === i ? k : v))); }} /> {o}
            </label>
          ))}
        </fieldset>
      ))}
      <button className="btn ghost" onClick={check} disabled={picked.some((p) => p === null)}>Check my answers</button>
      {checked && <p role="status" style={{ marginTop: 8 }}>{allRight ? "All three right. Good: you know what the next screens do." : "Not quite. Re-read the guide above and try again; there is no penalty."}</p>}
    </details>
  );
}
