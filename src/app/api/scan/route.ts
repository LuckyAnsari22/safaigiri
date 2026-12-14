import { limit } from "@/lib/guard";
import { scanWallet } from "@/lib/scan";

export const maxDuration = 60;

export async function GET(request: Request) {
  const wallet = new URL(request.url).searchParams.get("wallet")?.trim() ?? "";
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(wallet))
    return Response.json({ error: "Enter a valid Solana wallet address." }, { status: 400 });
  const blocked = limit(request, 250); // one scan can make up to about 240 CoinGecko calls
  if (blocked) return Response.json({ error: blocked }, { status: 429 });
  try {
    return Response.json(await scanWallet(wallet));
  } catch (e) {
    // Never echo upstream bodies (they could contain request details); report a short message only.
    const msg = e instanceof Error ? e.message : "Scan failed";
    return Response.json({ error: msg.slice(0, 200) }, { status: 502 });
  }
}
