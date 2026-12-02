import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { addConfirmedAmount, getCollective, type CollectiveTotals } from "../lib/api/collective.functions";
import { PROGRESS } from "../data/progress";
import { ReceiptFlow } from "../components/flow/receipt-flow";
import { CollectiveSheet } from "../components/progress/collective-progress";
import { Closing } from "../components/sections/closing";
import { AboutSos, OperationExplainer } from "../components/sections/info-sections";
import { getDonationTrace } from "../lib/api/trace.functions";
import { MoneyExplorer } from "../components/impact/money-explorer";
import { SosGallery, SosProjects, VillageMap } from "../components/sections/sos-live";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [collective, trace] = await Promise.all([getCollective(), getDonationTrace()]);
    return { collective, trace };
  },
  component: Index,
});

function Index() {
  const { collective: initial, trace } = Route.useLoaderData();
  const [collective, setCollective] = useState<CollectiveTotals>(initial);
  const totalMillimes = PROGRESS.baseMillimes + collective.confirmedMillimes;

  async function onConfirm(amountMillimes: number): Promise<boolean> {
    try {
      const r = await addConfirmedAmount({ data: { amountMillimes } });
      if (r.saved) {
        setCollective({ confirmedMillimes: r.confirmedMillimes, confirmedCount: r.confirmedCount, live: true });
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    // Shared counter unavailable: still reflect the gesture on this page.
    setCollective((c) => ({
      ...c,
      confirmedMillimes: c.confirmedMillimes + amountMillimes,
      confirmedCount: c.confirmedCount + 1,
    }));
    return false;
  }

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <ReceiptFlow totalMillimes={totalMillimes} confirmedCount={collective.confirmedCount} trace={trace} onConfirm={onConfirm} />
      <OperationExplainer />
      <section id="feuille" aria-labelledby="feuille-title" className="band band--white perf-top">
        <div className="band__inner">
          <CollectiveSheet totalMillimes={totalMillimes} confirmedCount={collective.confirmedCount} headingId="feuille-title" />
        </div>
      </section>
      <SosProjects />
      <MoneyExplorer trace={trace} />
      <VillageMap />
      <SosGallery />
      <AboutSos />
      <Closing />
    </main>
  );
}
