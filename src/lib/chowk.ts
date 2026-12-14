// Safai Chowk: the small, honest checkers behind the stations. Everything here runs in the browser, uploads nothing,
// and says "no flags" rather than "safe". Rules are plain and listed so a person can argue with them.

// ---- Thagi desk: scam-pattern check ------------------------------------------------------------------------------
export interface Flag { id: string; severity: "stop" | "careful"; why: string }

const SEED = /\b(seed|recovery|secret)\s+(phrase|words)\b|\bprivate\s+key\b/i;
const URGENT = /\b(urgent|immediately|within\s+\d+\s*(hours?|minutes?)|last\s+chance|act\s+now|account\s+(will\s+be\s+)?(suspended|locked|closed))\b/i;
const CLAIM = /\b(claim|airdrop|reward|bonus|giveaway|free\s+(sol|tokens?|nft))\b/i;
const CONNECT = /\b(connect|verify|validate|sync|restore)\s+(your\s+)?wallet\b/i;
const FAMILY = /\b(family\s+emergency|i\s+am\s+in\s+(jail|hospital|trouble)|new\s+number|don'?t\s+tell\s+anyone)\b/i;
const SEND = /\b(send|transfer)\s+(me\s+)?(some\s+)?(sol|usdc|usdt|crypto|money)\b/i;
const BRANDS = ["phantom", "solflare", "backpack", "jupiter", "raydium", "coingecko", "solana", "binance", "coinbase", "wazirx"];
const RISKY_TLD = /\.(zip|mov|click|top|xyz|gq|tk|ml|cf|ga|work|support)$/i;

export function urlFlags(raw: string): Flag[] {
  const out: Flag[] = [];
  const m = raw.match(/https?:\/\/[^\s/]+|(?<![\w@.])[a-z0-9-]+(?:\.[a-z0-9-]+)+(?=[/\s]|$)/gi) ?? [];
  for (const u of m) {
    const host = u.replace(/^https?:\/\//i, "").toLowerCase();
    const labels = host.split(".");
    const root = labels.slice(-2).join(".");
    if (host.includes("xn--")) out.push({ id: "punycode", severity: "stop", why: `${host} uses look-alike characters (xn--). Real sites rarely do.` });
    if (RISKY_TLD.test(host)) out.push({ id: "tld", severity: "careful", why: `${host} ends in a domain type that is often used for throwaway sites.` });
    for (const b of BRANDS) if (host.includes(b) && !new RegExp(`(^|\\.)${b}\\.(com|io|app|org|so|ag)$`).test(host) && labels.length >= 2)
      out.push({ id: "brand", severity: "stop", why: `${host} contains "${b}" but its real domain is ${root}. Look-alike sites copy brand names.` });
    if ((host.match(/-/g) ?? []).length >= 3) out.push({ id: "hyphens", severity: "careful", why: `${host} has many hyphens, a common sign of a made-up address.` });
  }
  return out;
}

export function textFlags(text: string): Flag[] {
  const out: Flag[] = [];
  if (SEED.test(text)) out.push({ id: "seed", severity: "stop", why: "It mentions your seed phrase or private key. No real service, wallet or person ever needs it." });
  if (CONNECT.test(text)) out.push({ id: "connect", severity: "stop", why: "It asks you to connect or verify your wallet on a page it chose. Open your wallet or the official site yourself instead." });
  if (CLAIM.test(text)) out.push({ id: "claim", severity: "careful", why: "Free claims and airdrops are the most common bait. Never connect a wallet to claim something you did not ask for." });
  if (URGENT.test(text)) out.push({ id: "urgent", severity: "careful", why: "It pushes you to hurry. Scams create panic so you skip checking." });
  if (FAMILY.test(text)) out.push({ id: "family", severity: "stop", why: "This matches the 'family emergency' voice-clone and new-number scam. Hang up and call the person back on the number you already have." });
  if (SEND.test(text)) out.push({ id: "send", severity: "careful", why: "It asks you to send crypto. Confirm by a second channel first." });
  return [...out, ...urlFlags(text)];
}

export function verdictLine(flags: Flag[]): string {
  if (flags.some((f) => f.severity === "stop")) return "Stop. This matches a known scam pattern.";
  if (flags.length) return "Be careful. Some patterns match; check before you act.";
  return "No known pattern matched. That does not make it safe: we only check a short list of patterns.";
}

// ---- Private-data check (never leaves the page) ---------------------------------------------------------------------
const D = [[0,1,2,3,4,5,6,7,8,9],[1,2,3,4,0,6,7,8,9,5],[2,3,4,0,1,7,8,9,5,6],[3,4,0,1,2,8,9,5,6,7],[4,0,1,2,3,9,5,6,7,8],[5,9,8,7,6,0,4,3,2,1],[6,5,9,8,7,1,0,4,3,2],[7,6,5,9,8,2,1,0,4,3],[8,7,6,5,9,3,2,1,0,4],[9,8,7,6,5,4,3,2,1,0]];
const P = [[0,1,2,3,4,5,6,7,8,9],[1,5,7,6,2,8,3,0,9,4],[5,8,0,3,7,9,6,1,4,2],[8,9,1,6,0,4,3,5,2,7],[9,4,5,3,1,2,6,8,7,0],[4,2,8,6,5,7,3,9,0,1],[2,7,9,3,8,0,6,4,1,5],[7,0,4,6,9,1,3,2,5,8]];
/** Verhoeff checksum, which real Aadhaar numbers satisfy. Cuts false alarms on random 12-digit numbers. */
export function verhoeff(num: string): boolean {
  let c = 0;
  [...num].reverse().forEach((ch, i) => { c = D[c][P[i % 8][Number(ch)]]; });
  return c === 0;
}

export interface Found { kind: "aadhaar" | "pan" | "phone" | "email" | "seed" | "solana-key"; count: number }

export function findPrivate(text: string): Found[] {
  const found: Found[] = [];
  const add = (kind: Found["kind"], n: number) => { if (n > 0) found.push({ kind, count: n }); };
  add("aadhaar", (text.match(/\b\d{4}\s?\d{4}\s?\d{4}\b/g) ?? []).filter((s) => verhoeff(s.replace(/\s/g, ""))).length);
  add("pan", (text.match(/\b[A-Z]{5}\d{4}[A-Z]\b/g) ?? []).length);
  add("phone", (text.match(/(?<!\d)(?:\+91[\s-]?)?[6-9]\d{9}(?!\d)/g) ?? []).length);
  add("email", (text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) ?? []).length);
  const words = text.trim().split(/\s+/);
  if ((words.length === 12 || words.length === 24) && words.every((w) => /^[a-z]{3,8}$/.test(w))) add("seed", 1);
  add("solana-key", (text.match(/\b[1-9A-HJ-NP-Za-km-z]{86,88}\b/g) ?? []).length);
  return found;
}

export const PRIVATE_LABEL: Record<Found["kind"], string> = {
  aadhaar: "an Aadhaar-style number (passes the checksum)", pan: "a PAN-style number", phone: "an Indian mobile number", email: "an email address",
  seed: "what looks like a seed phrase (12 or 24 plain words). Never type or paste this anywhere", "solana-key": "what looks like a Solana private key. Never paste this anywhere",
};

// ---- Pehchaan: who is this address? (honest labels only) ----------------------------------------------------------
const PROGRAMS: Record<string, string> = {
  "11111111111111111111111111111111": "System Program",
  TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA: "SPL Token program",
  TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb: "Token-2022 program",
  ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL: "Associated Token Account program",
  ComputeBudget111111111111111111111111111111: "Compute Budget program",
  MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr: "Memo program",
  JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4: "Jupiter aggregator v6",
  "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8": "Raydium AMM v4",
  whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc: "Orca Whirlpools",
  metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s: "Metaplex Token Metadata",
};
export function labelAddress(a: string): { known: boolean; name: string } {
  const n = PROGRAMS[a];
  return n ? { known: true, name: n } : { known: false, name: "unlabelled wallet or program (we only label a short list of well-known programs, never exchanges or people)" };
}

// ---- Dust desk: combine real signals, show every reason -------------------------------------------------------------
export interface DustInput { unsolicited: boolean | null; valueUsd: number | null; hasPool: boolean | null; name: string | null; symbol: string | null }
export function dustReasons(x: DustInput): string[] {
  const r: string[] = [];
  if (x.unsolicited === true) r.push("arrived in a transaction you did not sign");
  if (x.valueUsd === null) r.push("has no market price");
  else if (x.valueUsd < 0.01) r.push("is worth under one cent");
  if (x.hasPool === false) r.push("has no trading pool");
  const t = textFlags(`${x.name ?? ""} ${x.symbol ?? ""}`);
  if (t.some((f) => f.id === "claim" || f.id === "connect" || f.id === "urgent" || f.id === "brand")) r.push("its name reads like bait (claim, reward, connect, or a brand look-alike)");
  if (/https?:|\.(com|io|xyz|app|site|top)\b/i.test(`${x.name ?? ""} ${x.symbol ?? ""}`)) r.push("its name contains a web address");
  return r;
}
/** Three or more independent reasons, one of them being the unsigned arrival, is what we call a suspect airdrop. */
export const isSuspectAirdrop = (reasons: string[]) => reasons.length >= 3 && reasons[0].startsWith("arrived");

// ---- Muhar: tamper-evident log (hash chain) ---------------------------------------------------------------------------
export interface SealEntry { i: number; at: string; label: string; hash: string; prev: string; chain: string }
export async function sha256Hex(data: ArrayBuffer | string): Promise<string> {
  const buf = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const d = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export const GENESIS = "0".repeat(64);
export async function addSeal(log: SealEntry[], label: string, hash: string, at = new Date().toISOString()): Promise<SealEntry[]> {
  const prev = log.length ? log[log.length - 1].chain : GENESIS;
  const chain = await sha256Hex(`${prev}|${log.length}|${at}|${label}|${hash}`);
  return [...log, { i: log.length, at, label, hash, prev, chain }];
}
/** Returns the index of the first broken entry, or -1 if the whole chain is intact. */
export async function firstBroken(log: SealEntry[]): Promise<number> {
  let prev = GENESIS;
  for (const e of log) {
    if (e.prev !== prev || e.chain !== (await sha256Hex(`${prev}|${e.i}|${e.at}|${e.label}|${e.hash}`))) return e.i;
    prev = e.chain;
  }
  return -1;
}

// ---- Attestation: a message signed by the wallet, checkable by anyone --------------------------------------------------
export interface Attestation { app: "safaigiri"; address: string; message: string; signatureBase64: string }
