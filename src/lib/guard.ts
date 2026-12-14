// Best-effort protection for the paid CoinGecko quota. State lives in server memory, so on serverless hosting each
// warm instance keeps its own counters: this slows abuse down, it does not guarantee a hard global limit.
// For a hard limit, back these counters with a shared store (for example Upstash Redis).
const hits = new Map<string, number[]>();
let day = "";
let used = 0;

const PER_MIN = Number(process.env.RATE_PER_IP_PER_MIN ?? 8);
const DAILY_CAP = Number(process.env.CG_DAILY_CALL_CAP ?? 3000); // weighted calls to CoinGecko per instance per UTC day

/** Returns null when allowed, or a short message when the caller should wait. `weight` ~ CoinGecko calls this request may make. */
export function limit(request: Request, weight: number, perMin = PER_MIN, bucket = "scan"): string | null {
  if (process.env.DEMO_MODE === "1" || !process.env.COINGECKO_API_KEY) return null; // fixtures cost nothing
  const ip = bucket + ":" + (request.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= perMin) return "Too many requests. Wait a minute and try again.";
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.delete(hits.keys().next().value as string);

  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; used = 0; }
  if (used + weight > DAILY_CAP) return "The daily data allowance is used up. Try the recorded examples, or come back tomorrow.";
  used += weight;
  return null;
}
