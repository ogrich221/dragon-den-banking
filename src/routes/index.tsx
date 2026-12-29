import { createFileRoute, Link } from "@tanstack/react-router";

import { Rosette } from "@/components/guilloche";
import { Button } from "@/components/ui/button";

const title = "D&D Institution — Banking concept demo";
const description =
  "Demo — not a real bank. Explore a banking concept with a customer dashboard and admin panel, using only fictional balances.";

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

const FACTS = [
  ["The money", "Imaginary demo credits (¤). They cannot be bought, withdrawn or exchanged."],
  ["Your account", "A made-up name. No email, password, ID or card number is asked for."],
  ["Transfers", "Only between demo customers, inside this browser tab."],
  ["Licence and insurance", "None. D&D Institution is a concept, not a bank."],
] as const;

function Index() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-8 sm:pt-20">
        <h1 className="max-w-4xl font-display text-5xl font-semibold leading-[0.95] sm:text-8xl">
          Money that admits it is <em className="text-overprint">pretend.</em>
        </h1>

        <div className="relative mt-10 overflow-hidden bg-note-verdant p-2 text-note-foreground sm:mt-14 sm:p-3">
          <div className="relative grid gap-6 border border-note-foreground/50 p-5 sm:p-10 md:grid-cols-[minmax(0,1fr)_18rem] md:items-center">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em]">
                D&amp;D Institution · Specimen · No. DD-0000
              </p>
              <p className="mt-6 font-display text-6xl font-semibold sm:text-8xl">¤1,000</p>
              <p className="mt-3 max-w-md text-base sm:text-lg">
                This note promises to pay nobody anything. Use it to try how a calm, clear bank
                could feel.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" variant="secondary">
                  <Link to="/signup">Open a demo account</Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="border border-note-foreground/60">
                  <Link to="/dashboard">Try a sample customer</Link>
                </Button>
              </div>
            </div>
            <Rosette className="mx-auto w-full max-w-72 opacity-70" />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl px-4 py-16 sm:px-8 md:grid-cols-2">
        <div className="border-foreground/50 pb-10 md:border-r-2 md:border-dashed md:pb-0 md:pr-12">
          <p className="font-mono text-xs uppercase tracking-widest">Counterfoil A</p>
          <h2 className="mt-3 font-display text-4xl font-semibold">The customer desk</h2>
          <p className="mt-4 text-muted-foreground">
            Read a fictional balance, send demo credits to another customer, check the statement and
            change your note colour.
          </p>
          <Link to="/dashboard" className="mt-5 inline-block font-semibold underline">
            Go to the dashboard
          </Link>
        </div>
        <div className="border-t-2 border-dashed border-foreground/50 pt-10 md:border-t-0 md:pl-12 md:pt-0">
          <p className="font-mono text-xs uppercase tracking-widest">Counterfoil B</p>
          <h2 className="mt-3 font-display text-4xl font-semibold">The back office</h2>
          <p className="mt-4 text-muted-foreground">
            See every demo customer, add or remove fictional credits, freeze an account and review
            all activity.
          </p>
          <Link to="/admin" className="mt-5 inline-block font-semibold underline">
            Open the admin panel
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-8">
        <h2 className="font-display text-3xl font-semibold">The small print, in large print</h2>
        <dl className="mt-6 border-t-2 border-foreground">
          {FACTS.map(([term, detail]) => (
            <div
              key={term}
              className="grid gap-1 border-b border-foreground/30 py-5 sm:grid-cols-[16rem_minmax(0,1fr)]"
            >
              <dt className="font-mono text-sm font-semibold uppercase tracking-wider">{term}</dt>
              <dd className="text-lg">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
