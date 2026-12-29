import { Link } from "@tanstack/react-router";
import { BadgeCheck, CircleCheck, Rocket, ShieldCheck, UserPlus } from "lucide-react";
import { useState } from "react";

import { BankCard, CARD_STYLE } from "@/components/bank-card";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { formatCredits } from "@/lib/demo-bank";
import { loanPayment, savingsFutureValue } from "@/lib/demo-market";
import { useBank } from "@/lib/demo-store";
import type { CardId } from "@/lib/demo-content";

const STEPS = [
  [UserPlus, "Create your profile", "Enter your basic details and country of residence in under two minutes."],
  [ShieldCheck, "Secure your PIN", "Set up your personal security PIN and enable two-factor verification."],
  [BadgeCheck, "Verify your identity", "Complete a quick, encrypted identity check to unlock full account access."],
  [Rocket, "Start banking", "Access your dashboard immediately to manage funds, cards, and payments."],
] as const;

export function Steps() {
  return (
    <Section id="steps" eyebrow="Get started" title="Open an Account in Four Steps." className="bg-card">
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(([Glyph, title, text], index) => (
          <li key={title} className="relative rounded-2xl border bg-card p-6 transition-shadow hover:shadow-soft">
            <span aria-hidden="true" className="absolute right-4 top-2 text-6xl font-extrabold text-secondary">{index + 1}</span>
            <span className="grid size-11 place-items-center rounded-xl bg-secondary text-secondary-foreground">
              <Glyph aria-hidden="true" className="size-5" />
            </span>
            <h3 className="mt-4 font-bold">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8 text-center">
        <Button asChild size="lg" className="rounded-full">
          <Link to="/signup">Start your application</Link>
        </Button>
      </div>
    </Section>
  );
}

export function Cards() {
  const { cards } = useBank().content;
  const available = cards.filter((card) => card.enabled);
  const [picked, setPicked] = useState<CardId>("classic");
  const current = available.find((card) => card.id === picked) ?? available[0];
  return (
    <Section id="cards" eyebrow="Cards" title="Pick a Card That Fits Your Style." text="Choose from virtual or physical cards tailored to your lifestyle. Select a card to explore its benefits.">
      <div className="grid justify-items-center gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {available.map((card) => (
          <button
            key={card.id}
            type="button"
            aria-pressed={current?.id === card.id}
            aria-label={card.name}
            onClick={() => setPicked(card.id)}
            className="w-full max-w-xs rounded-2xl border-2 border-transparent p-1 text-left aria-pressed:border-primary"
          >
            <BankCard design={card.id} />
          </button>
        ))}
      </div>
      {current && (
        <div className="mx-auto mt-8 max-w-md rounded-2xl border bg-card p-6 text-center shadow-soft">
          <h3 className="text-lg font-bold">{current.name}</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {current.features.map((feature) => (
              <li key={feature} className="flex justify-center gap-2">
                <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-positive" /> {feature}
              </li>
            ))}
          </ul>
          <Button asChild className="mt-5 rounded-full">
            <Link to="/dashboard" search={{ view: "cards" }}>Request this {CARD_STYLE[current.id].label} card</Link>
          </Button>
        </div>
      )}
    </Section>
  );
}

function Range({ label, value, shown, min, max, step, onChange }: {
  label: string; value: number; shown: string; min: number; max: number; step: number; onChange: (value: number) => void;
}) {
  return (
    <div className="mt-5">
      <div className="mb-2 flex justify-between text-sm font-semibold">
        <Label>{label}</Label>
        <span className="text-primary">{shown}</span>
      </div>
      <Slider aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={(next) => onChange(next[0] ?? value)} />
    </div>
  );
}

function Outcome({ items }: { items: [string, number][] }) {
  return (
    <dl className="bg-navy-gradient mt-6 grid grid-cols-2 gap-3 rounded-xl p-4">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs opacity-80">{label}</dt>
          <dd className="text-xl font-extrabold">{formatCredits(Math.round(value) * 100)}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Calculators() {
  const [start, setStart] = useState(5000);
  const [monthly, setMonthly] = useState(400);
  const [rate, setRate] = useState(4.5);
  const [years, setYears] = useState(10);
  const [loan, setLoan] = useState(15_000);
  const [apr, setApr] = useState(9.5);
  const [months, setMonths] = useState(36);
  const future = savingsFutureValue(start, monthly, rate, years);
  const payment = loanPayment(loan, apr, months);
  return (
    <Section id="calculators" eyebrow="Plan ahead" title="See what your money can do" text="Model your savings growth and estimate monthly loan repayments with our interactive planning tools." className="bg-card">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border p-6 shadow-soft">
          <h3 className="text-lg font-bold">Savings calculator</h3>
          <Range label="Starting amount" value={start} shown={`$${start.toLocaleString("en-US")}`} min={0} max={50_000} step={500} onChange={setStart} />
          <Range label="Monthly deposit" value={monthly} shown={`$${monthly}`} min={0} max={3000} step={50} onChange={setMonthly} />
          <Range label="Interest rate" value={rate} shown={`${rate}%`} min={0} max={10} step={0.5} onChange={setRate} />
          <Range label="Years" value={years} shown={String(years)} min={1} max={30} step={1} onChange={setYears} />
          <Outcome items={[["Future value", future], ["Interest earned", future - start - monthly * years * 12]]} />
        </div>
        <div className="rounded-2xl border p-6 shadow-soft">
          <h3 className="text-lg font-bold">Loan calculator</h3>
          <Range label="Loan amount" value={loan} shown={`$${loan.toLocaleString("en-US")}`} min={1000} max={100_000} step={1000} onChange={setLoan} />
          <Range label="Loan interest rate" value={apr} shown={`${apr}%`} min={1} max={30} step={0.5} onChange={setApr} />
          <Range label="Term (months)" value={months} shown={String(months)} min={6} max={120} step={6} onChange={setMonths} />
          <Outcome items={[["Monthly payment", payment], ["Total interest", payment * months - loan]]} />
        </div>
      </div>
    </Section>
  );
}
