import { Link } from "@tanstack/react-router";
import { ArrowRight, Bot, FileCheck2, Lock, ShieldCheck, Smartphone, X } from "lucide-react";
import { useState } from "react";

import { DashboardPreview, PhoneHome } from "@/components/mockups";
import { Button } from "@/components/ui/button";
import { useBank } from "@/lib/demo-store";

function Announcement() {
  const { content } = useBank();
  const [closed, setClosed] = useState(false);
  if (closed || !content.banner.visible) return null;
  return (
    <div className="bg-navy-gradient flex items-center justify-center gap-3 px-4 py-2 text-sm">
      <span className="rounded-full bg-amber px-2 py-0.5 text-[0.65rem] font-bold text-amber-foreground">NEW</span>
      <p>
        {content.banner.text} —{" "}
        <Link to="/" hash="app" className="font-bold underline">get the app</Link>
      </p>
      <button type="button" aria-label="Dismiss announcement" onClick={() => setClosed(true)}>
        <X className="size-4" />
      </button>
    </div>
  );
}

function Title() {
  const { heroTitle, heroHighlight } = useBank().content;
  const start = heroHighlight ? heroTitle.indexOf(heroHighlight) : -1;
  return (
    <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
      {start < 0 ? (
        heroTitle
      ) : (
        <>
          {heroTitle.slice(0, start)}
          <span className="text-highlight">{heroHighlight}</span>
          {heroTitle.slice(start + heroHighlight.length)}
        </>
      )}
    </h1>
  );
}

const TRUST = [
  [Lock, "PIN-protected payments"],
  [ShieldCheck, "Real-time transfer monitoring"],
  [FileCheck2, "Streamlined digital onboarding"],
  [Bot, "24/7 AI financial assistant"],
] as const;

const STATS = [
  ["2.4M+", "Customers served", "Trusted across global markets"],
  ["99.4%", "Customer satisfaction", "Verified client feedback"],
  ["45+", "Supported countries", "Seamless cross-border access"],
  ["256-bit", "Account protection", "Bank-grade encryption & security"],
] as const;

export function Hero() {
  const { content } = useBank();
  return (
    <>
      <Announcement />
      <section className="bg-hero px-4 pb-14 pt-10 sm:px-8 sm:pt-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-4 text-sm font-bold text-primary">Premium International Digital Banking</p>
            <Title />
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">{content.heroText}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full shadow-soft">
                <Link to="/signup">Open Free Account <ArrowRight /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link to="/" hash="app"><Smartphone /> Get the App</Link>
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span aria-hidden="true" className="flex -space-x-2">
                {[["A", "card-classic"], ["J", "card-premium"], ["T", "tone-gold"], ["M", "card-elite"]].map(([letter, tone]) => (
                  <span key={letter} className={`${tone} grid size-8 place-items-center rounded-full border-2 border-card text-xs font-bold`}>
                    {letter}
                  </span>
                ))}
              </span>
              <span>Trusted by individuals and businesses worldwide</span>
            </div>
          </div>
          <div className="relative pb-6 pr-10">
            <DashboardPreview />
            <PhoneHome className="absolute -right-1 top-8 w-44 rotate-3 sm:w-52" />
          </div>
        </div>
      </section>

      <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3 border-b bg-card px-4 py-5 text-sm font-semibold text-muted-foreground">
        {TRUST.map(([Glyph, label]) => (
          <li key={label} className="flex items-center gap-2">
            <Glyph aria-hidden="true" className="size-4" /> {label}
          </li>
        ))}
      </ul>

      <section aria-label="Statistics" className="px-4 py-10 sm:px-8">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map(([value, label, note]) => (
            <div key={label} className="animate-rise rounded-2xl border bg-card p-5 text-center shadow-soft">
              <dt className="sr-only">{label}</dt>
              <dd>
                <span className="block text-3xl font-extrabold text-primary">{value}</span>
                <span className="mt-1 block text-sm font-semibold">{label}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
