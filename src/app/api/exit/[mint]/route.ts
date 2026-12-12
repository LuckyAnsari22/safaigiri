import { estimateExit } from "@/lib/engine/exit";
import { getExitPayload } from "@/lib/exitservice";

export async function GET(request: Request, { params }: { params: Promise<{ mint: string }> }) {
  const { mint } = await params;
  const size = Number(new URL(request.url).searchParams.get("size") ?? "");
  try {
    const payload = await getExitPayload(mint);
    const at = Number.isFinite(size) && size > 0 ? estimateExit({ token: payload.token, pools: payload.pools, sizeUsd: size }) : null;
    return Response.json({ ...payload, estimateAtSize: at });
  } catch (e) {
    return Response.json({ error: (e instanceof Error ? e.message : "Lookup failed").slice(0, 200) }, { status: 502 });
  }
}
