import { createFileRoute } from "@tanstack/react-router";

import { Accounts, DashboardShowcase, Features, PocketBank } from "@/components/home/accounts";
import { AssistantSection, Cta, Faq, InstallApp, News, Pricing, Testimonials } from "@/components/home/extras";
import { Hero } from "@/components/home/hero";
import { Calculators, Cards, Steps } from "@/components/home/journey";
import { Bills, Security } from "@/components/home/markets";

const title = "D&D Institution — Modern International Digital Banking";
const description =
  "Smart, secure, and effortless digital banking. Manage checking and savings accounts, virtual and physical cards, bill payments, and global investments in one place.";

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
