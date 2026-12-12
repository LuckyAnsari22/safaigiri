import { TopBar } from "../../components/TopBar";
import { Suspense } from "react";
import { ExitCheck } from "../../components/ExitCheck";

async function Body({ params }: { params: Promise<{ mint: string }> }) {
  const { mint } = await params;
  return <ExitCheck mint={mint} />;
}

export default function TokenPage({ params }: { params: Promise<{ mint: string }> }) {
  return (
    <main className="wrap" id="main">
      <TopBar />
      <hr className="tear" />
      <Suspense fallback={<p className="muted">Loading…</p>}>
        <Body params={params} />
      </Suspense>
    </main>
  );
}
