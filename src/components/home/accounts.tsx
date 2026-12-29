import { Link } from "@tanstack/react-router";
import { ArrowRight, CircleCheck, Download, Gauge, Moon, PanelRight } from "lucide-react";

import { BankCard } from "@/components/bank-card";
import { Icon } from "@/components/icons";
import { DashboardPreview, PhoneGallery, PhoneHome } from "@/components/mockups";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBank } from "@/lib/demo-store";

export function Features() {
  const { features } = useBank().content;
  return (
    <Section
      id="features"
      eyebrow="Why D&D"
      title="Everything money does, in one place"
      text="Consolidate your finances into one intuitive, secure platform built for modern life."
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <li key={feature.id} className="rounded-2xl border bg-card p-6 transition-shadow hover:shadow-soft">
            <span className="grid size-11 place-items-center rounded-xl bg-secondary text-secondary-foreground">
              <Icon name={feature.icon} className="size-5" />
            </span>
            <h3 className="mt-4 font-bold">{feature.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{feature.text}</p>
            <Link to="/signup" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Get started <ArrowRight className="size-3" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

const ACCOUNTS = [
  {
    id: "checking", label: "Checking", title: "Checking Built for Daily Life.",
    text: "Everything you need to manage your money, conveniently and confidently.",
    points: ["No hidden account fees", "Free eligible transfers", "Spending notifications", "Flexible savings goals", "Convenient account management", "Secure online banking"],
  },
  {
    id: "savings", label: "Savings", title: "Savings with a purpose",
    text: "Set dedicated savings targets and watch your wealth grow with automated tracking.",
    points: ["Custom savings goals with targets", "Flexible deposits and withdrawals anytime", "Interactive savings growth calculator", "Real-time progress tracking"],
  },
  {
    id: "credit", label: "Credit", title: "Transparent borrowing",
    text: "Clear, upfront terms with zero hidden fees so you always know the exact cost before you borrow.",
    points: ["Interactive loan calculator", "Monthly payments shown upfront", "Total interest calculated clearly", "Flexible repayment terms"],
  },
  {
    id: "business", label: "Business", title: "Built for modern teams",
    text: "Streamlined business banking designed to help growing companies manage cash flow effortlessly.",
    points: ["Multi-user team cards", "Automated supplier payments", "Exportable financial records", "Granular role-based access"],
  },
] as const;

export function Accounts() {
  return (
    <Section id="personal" eyebrow="Accounts" title="An account for every goal" className="bg-card">
      <Tabs defaultValue="checking">
        <TabsList className="mx-auto flex h-auto w-max max-w-full flex-wrap justify-center rounded-full">
          {ACCOUNTS.map((account) => (
            <TabsTrigger key={account.id} value={account.id} className="rounded-full px-4 py-2">
              {account.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {ACCOUNTS.map((account) => (
          <TabsContent key={account.id} value={account.id}>
            <div className="mt-8 grid items-center gap-10 lg:grid-cols-2">
              <div>
                <h3 className="text-3xl font-extrabold tracking-tight">{account.title}</h3>
                <p className="mt-3 text-muted-foreground">{account.text}</p>
                <ul className="mt-5 space-y-3">
                  {account.points.map((point) => (
                    <li key={point} className="flex gap-2 text-sm">
                      <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-positive" /> {point}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button asChild className="rounded-full">
                    <Link to="/" hash="pricing">Explore {account.label}</Link>
                  </Button>
                  <Button asChild variant="outline" className="rounded-full">
                    <Link to="/signup">Open Account</Link>
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-center gap-4">
                <BankCard design="classic" className="max-w-64" />
                <PhoneHome className="hidden w-52 sm:block" />
              </div>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </Section>
  );
}

export function DashboardShowcase() {
  return (
    <Section
      eyebrow="Web dashboard"
      title="A command centre for your money"
      text="A comprehensive dashboard featuring intuitive navigation, real-time balances, interactive analytics, and streamlined payment panels."
    >
      <DashboardPreview className="mx-auto max-w-3xl" />
      <ul className="mx-auto mt-6 grid max-w-3xl gap-4 sm:grid-cols-3">
        {([[PanelRight, "Side-panel flows"], [Gauge, "Instant balances"], [Moon, "Light & dark themes"]] as const).map(([Glyph, label]) => (
          <li key={label} className="rounded-2xl border bg-card p-5 text-center font-bold">
            <Glyph aria-hidden="true" className="mx-auto mb-3 size-6 text-primary" />
            {label}
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function PocketBank() {
  return (
    <Section
      eyebrow="Mobile app"
      title="Your whole bank in your pocket"
      text="Add it to your home screen straight from the browser. No app store needed."
      className="bg-secondary"
    >
      <PhoneGallery />
      <div className="mt-8 text-center">
        <Button asChild size="lg" className="rounded-full">
          <Link to="/" hash="app"><Download /> Install the app</Link>
        </Button>
      </div>
    </Section>
  );
}
