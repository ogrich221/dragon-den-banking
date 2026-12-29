import { createFileRoute } from "@tanstack/react-router";

import { Accounts, DashboardShowcase, Features, PocketBank } from "@/components/home/accounts";
import { AssistantSection, Cta, Faq, InstallApp, News, Pricing, Testimonials } from "@/components/home/extras";
import { Hero } from "@/components/home/hero";
import { Calculators, Cards, Steps } from "@/components/home/journey";
import { Bills, Gold, Markets, Security } from "@/components/home/markets";

const title = "D&D Institution — Digital banking concept demo";
const description =
  "Demo — not a real bank. Explore accounts, cards, bills, simulated markets and dashboards with fictional balances only.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main>
      <Hero />
      <Features />
      <Accounts />
      <DashboardShowcase />
      <PocketBank />
      <Steps />
      <Cards />
      <Calculators />
      <Markets />
      <Gold />
      <Bills />
      <Security />
      <AssistantSection />
      <Testimonials />
      <Pricing />
      <InstallApp />
      <News />
      <Faq />
      <Cta />
    </main>
  );
}
