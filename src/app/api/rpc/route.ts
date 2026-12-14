// Same-origin Solana RPC relay. Browsers are blocked (HTTP 403) by the free public Solana endpoint, and a keyed RPC URL
// must not be shipped to the browser, so the page talks to this route and the server holds SOLANA_RPC.
// Only the read and send methods the app needs are allowed; everything else is refused.
import { limit } from "@/lib/guard";

const UPSTREAM = process.env.SOLANA_RPC ?? "https://api.mainnet-beta.solana.com";
const ALLOWED = new Set([
  "getLatestBlockhash", "getBlockHeight", "getSlot", "getBalance", "getAccountInfo", "getMultipleAccounts",
  "simulateTransaction", "sendTransaction", "getTransaction", "getSignatureStatuses", "getFeeForMessage",
  "isBlockhashValid", "getMinimumBalanceForRentExemption", "getSignaturesForAddress",
]);

export async function POST(request: Request) {
  const blocked = limit(request, 0, 240, "rpc");
  if (blocked) return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32005, message: blocked } }, { status: 429 });
  const text = await request.text();
  if (text.length > 20_000) return Response.json({ error: "Request too large." }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(text); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }
  const calls = Array.isArray(body) ? body : [body];
  if (calls.length === 0 || calls.length > 20 || calls.some((c) => !c || typeof c.method !== "string" || !ALLOWED.has(c.method)))
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32601, message: "Method not allowed here." } }, { status: 403 });
  try {
    const up = await fetch(UPSTREAM, { method: "POST", headers: { "content-type": "application/json" }, body: text, cache: "no-store", signal: AbortSignal.timeout(20_000) });
    return new Response(await up.text(), { status: up.status, headers: { "content-type": "application/json" } });
  } catch {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "The Solana network did not answer. Nothing was changed." } }, { status: 502 });
  }
}
