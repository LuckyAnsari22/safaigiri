import { limit } from "@/lib/guard";
import { getTokenCheck } from "@/lib/tokencheckservice";

export async function GET(request: Request, { params }: { params: Promise<{ mint: string }> }) {
  const { mint } = await params;
  const blocked = limit(request, 1, 60, "check");
  if (blocked) return Response.json({ error: blocked }, { status: 429 });
  try {
    return Response.json(await getTokenCheck(mint));
  } catch (e) {
    return Response.json({ error: (e instanceof Error ? e.message : "Lookup failed").slice(0, 200) }, { status: 502 });
  }
}
