import { ClientOnly, Link } from "@tanstack/react-router";
import { CircleCheck, Download, Mic, ShieldCheck, Smartphone } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { lazy, Suspense, useEffect, useState } from "react";

import { Icon } from "@/components/icons";
import { Section } from "@/components/section";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { formatCredits } from "@/lib/demo-bank";
import { useBank } from "@/lib/demo-store";
import { cn } from "@/lib/utils";

const Assistant = lazy(() => import("@/components/assistant"));
const assistantLoading = <div className="h-[32rem] rounded-2xl border bg-card" />;

export function AssistantSection() {
  return (
    <section id="support" className="px-4 py-16 sm:px-8">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-widest text-secondary-foreground">AI assistant</p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Ask, or Just Call.</h2>
          <p className="mt-4 text-muted-foreground">
            Chat about accounts, fees, cards and how things work. It cannot see any account and can never move money.
          </p>
          <ul className="mt-5 space-y-3 text-sm">
            <li className="flex gap-2"><Mic aria-hidden="true" className="size-5 shrink-0 text-primary" /> Speak your question where your browser supports it</li>
            <li className="flex gap-2"><CircleCheck aria-hidden="true" className="size-5 shrink-0 text-positive" /> Have replies read aloud</li>
            <li className="flex gap-2"><ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-primary" /> Never authorises a payment</li>
          </ul>
        </div>
        <ClientOnly fallback={assistantLoading}>
          <Suspense fallback={assistantLoading}>
            <Assistant />
          </Suspense>
        </ClientOnly>
      </div>
    </section>
  );
}

const QUOTES = [
  ["Paying my monthly utilities and recurring bills takes less than a minute now.", "Elena R. · Personal Checking"],
  ["Tracking my dedicated savings goals makes it effortless to stay ahead of every milestone.", "Marcus T. · Premium Account"],
  ["Being able to freeze and unfreeze my card in a single tap gives me complete peace of mind.", "Sophia K. · Elite Account"],
] as const;

export function Testimonials() {
  return (
    <Section eyebrow="Client stories" title="Trusted by customers worldwide" text="Hear how D&D Institution helps people and teams manage their money with confidence.">
      <ul className="grid gap-4 md:grid-cols-3">
        {QUOTES.map(([quote, who]) => (
          <li key={quote} className="rounded-2xl border bg-card p-6 shadow-soft">
            <p className="font-semibold">“{quote}”</p>
            <p className="mt-3 text-sm text-muted-foreground">{who}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Pricing() {
  const { plans } = useBank().content;
  return (
    <Section id="pricing" eyebrow="Simple pricing" title="No Surprises, Ever." text="Transparent pricing with every fee and limit clearly outlined before you open your account." className="bg-card">
      <ul className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <li key={plan.id} className={cn("relative flex flex-col rounded-2xl border bg-card p-6", plan.id === "premium" && "border-2 border-primary shadow-soft")}>
            {plan.id === "premium" && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber px-3 py-1 text-[0.65rem] font-bold uppercase text-amber-foreground">Best value</span>
            )}
            <h3 className="font-bold">{plan.name}</h3>
            <p className="mt-2 text-4xl font-extrabold">
              {formatCredits(plan.monthlyFee)} <span className="text-sm font-normal text-muted-foreground">per month</span>
            </p>
            <dl className="mt-4 space-y-2 text-sm">
              {[["Transfer fees", plan.transferFee], ["Card fees", plan.cardFee], ["Account limit", `Up to ${formatCredits(plan.limit)} per payment`], ["Eligibility", plan.eligibility]].map(([term, detail]) => (
                <div key={term} className="border-b pb-2">
                  <dt className="text-xs text-muted-foreground">{term}</dt>
                  <dd className="font-medium">{detail}</dd>
                </div>
              ))}
            </dl>
            <ul className="my-5 space-y-2 text-sm">
              {plan.benefits.map((benefit) => (
                <li key={benefit} className="flex gap-2"><CircleCheck aria-hidden="true" className="size-5 shrink-0 text-positive" /> {benefit}</li>
              ))}
            </ul>
            <Button asChild variant={plan.id === "premium" ? "default" : "outline"} className="mt-auto rounded-full">
              <Link to="/signup" search={{ plan: plan.id }}>Choose {plan.name}</Link>
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  );
}

type InstallPrompt = Event & { prompt: () => Promise<void> };

declare global {
  interface WindowEventMap {
    beforeinstallprompt: InstallPrompt;
  }
}

export function InstallApp() {
  const [address, setAddress] = useState("");
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    setAddress(window.location.origin);
    const keep = (event: InstallPrompt) => {
      event.preventDefault();
      setPrompt(event);
    };
    window.addEventListener("beforeinstallprompt", keep);
    return () => window.removeEventListener("beforeinstallprompt", keep);
  }, []);

  function install() {
    if (prompt) void prompt.prompt();
    else setHelp(true);
  }

  return (
    <section id="app" className="px-4 py-16 sm:px-8">
      <div className="bg-navy-gradient mx-auto grid max-w-6xl items-center gap-8 rounded-3xl p-7 sm:p-12 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <p className="inline-block rounded-full bg-on-color/15 px-3 py-1 text-xs font-bold uppercase tracking-widest">Install app</p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Banking Made Easier, Wherever You Go.</h2>
          <p className="mt-3 opacity-85">Add D&D Institution to your home screen. It opens full screen on Android, iPhone, Windows and Mac.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" variant="secondary" className="rounded-full" onClick={install}><Download /> Install now</Button>
            <Button size="lg" variant="ghost" className="rounded-full border border-on-color/50" onClick={() => setHelp(!help)}>How it works</Button>
          </div>
          <ul className={cn("mt-6 space-y-2 text-sm", help && "rounded-xl bg-on-color/15 p-4")}>
            <li><b>Android / Chrome:</b> open the menu, then tap Install app or Add to Home screen.</li>
            <li><b>iPhone / Safari:</b> tap Share, then Add to Home Screen.</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            {["App Store", "Google Play"].map((store) => (
              <span key={store} className="flex items-center gap-2 rounded-lg border border-on-color/30 bg-ink px-4 py-2">
                <Smartphone aria-hidden="true" className="size-4" />
                <span><span className="block text-[0.65rem] opacity-70">Available on</span><b>{store}</b></span>
              </span>
            ))}
          </div>
        </div>
        <div className="justify-self-center text-center">
          <div className="grid size-44 place-items-center rounded-2xl bg-on-color p-3 text-ink">
            {address && <QRCodeSVG value={address} size={152} bgColor="transparent" fgColor="currentColor" title="QR code for this website" />}
          </div>
          <p className="mt-3 text-sm opacity-80">Scan on your phone</p>
        </div>
      </div>
    </section>
  );
}

export function News() {
  const { articles } = useBank().content;
  return (
    <Section id="news" eyebrow="From the blog" title="Money Tips and Product News.">
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {articles.map((article) => (
          <li key={article.slug} className="overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-soft">
            <div className={`tone-${article.tone} grid h-40 place-items-center`}>
              <Icon name={article.icon} className="size-12" />
            </div>
            <div className="p-5">
              <p className="text-xs text-muted-foreground">{article.date} · {article.category}</p>
              <h3 className="mt-2 font-bold">{article.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{article.summary}</p>
              <Link to="/articles/$slug" params={{ slug: article.slug }} className="mt-3 inline-block text-sm font-semibold text-primary">
                Read more
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Faq() {
  const { faqs } = useBank().content;
  return (
    <Section id="faq" eyebrow="FAQ" title="Questions, answered." text="Can't find what you need? The assistant is a tap away." className="bg-card">
      <div className="mx-auto max-w-2xl">
        <div className="flex justify-center gap-3">
          <Button asChild className="rounded-full"><Link to="/" hash="support">Ask the assistant</Link></Button>
          <Button asChild variant="outline" className="rounded-full">
            <a href="mailto:contactsupport@charteredplatinumcargo.click">Contact Support</a>
          </Button>
        </div>
        <Accordion type="single" collapsible className="mt-8 space-y-3">
          {faqs.map((faq) => (
            <AccordionItem key={faq.id} value={faq.id} className="rounded-xl border px-4 data-[state=open]:bg-secondary">
              <AccordionTrigger className="text-left font-bold">{faq.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  );
}

export function Cta() {
  return (
    <section className="bg-navy-gradient px-4 py-14 text-center">
      <h2 className="text-3xl font-extrabold tracking-tight">Ready to bank the modern way?</h2>
      <p className="mt-2 opacity-85">Open your account in minutes and take full control of your finances.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" variant="secondary" className="rounded-full"><Link to="/signup">Open account</Link></Button>
        <Button asChild size="lg" variant="ghost" className="rounded-full border border-on-color/50">
          <Link to="/" hash="app"><Smartphone /> Get the app</Link>
        </Button>
      </div>
    </section>
  );
}
