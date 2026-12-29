import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BadgeCheck, IdCard } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { COUNTRIES, SelectField, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { checkName, openApplication, patchCustomer, PRACTICE_PIN } from "@/lib/demo-bank";
import { PLAN_IDS } from "@/lib/demo-content";
import { getBank, setBank, useBank } from "@/lib/demo-store";

const title = "Open a demo account — D&D Institution";
const description = "Demo — not a real bank. Four practice steps with a made-up name. No ID or password is collected.";

export const Route = createFileRoute("/signup")({
  validateSearch: z.object({ plan: z.string().optional() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SignUp,
});

const STEPS = ["Create Your Profile", "Secure Your PIN", "Verify Your Identity", "Start Banking"];

function SignUp() {
  const bank = useBank();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [country, setCountry] = useState("United Kingdom");
  const [plan, setPlan] = useState<string>(search.plan ?? "everyday");
  const [extraCheck, setExtraCheck] = useState(false);
  const [checked, setChecked] = useState(false);
  const chosen = PLAN_IDS.find((id) => id === plan) ?? "everyday";

  function next(event: FormEvent) {
    event.preventDefault();
    const problem = checkName(name.trim());
    if (problem) {
      toast.error(problem);
      return;
    }
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    const result = openApplication(getBank(), { name, country, plan: chosen }, new Date().toISOString());
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    const id = result.bank.currentId;
    setBank(id ? patchCustomer(result.bank, id, { extraCheck }) : result.bank);
    void navigate({ to: "/dashboard" });
  }

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Open an Account in Four Steps.</h1>
      <Progress aria-label="Application progress" value={(step + 1) * 25} className="mt-5" />
      <p className="mt-2 text-sm font-semibold text-muted-foreground">Step {step + 1} of 4 · {STEPS[step]}</p>

      <form onSubmit={next} className="mt-6 space-y-5 rounded-2xl border bg-card p-6 shadow-soft">
        <h2 className="text-xl font-bold">{STEPS[step]}</h2>
        {step === 0 && (
          <>
            <p className="text-sm text-muted-foreground">Invent a name. Please don't type your real details.</p>
            <TextField label="Made-up full name" value={name} onChange={setName} placeholder="Sam Sample" />
            <TextField label="Email" value="demo.customer@example.com" disabled />
            <TextField label="Phone" value="Not collected in this demo" disabled />
            <SelectField label="Country of residence" value={country} onChange={setCountry} options={COUNTRIES} />
            <SelectField label="Account type" value={chosen} onChange={setPlan} options={bank.content.plans.map((p) => [p.id, p.name] as const)} />
          </>
        )}
        {step === 1 && (
          <>
            <p className="rounded-xl bg-secondary p-4 text-center text-secondary-foreground">
              Your practice PIN
              <span className="block text-4xl font-extrabold tracking-[0.4em]">{PRACTICE_PIN}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              It is the same for everyone, so you never have to invent or type a real one.
            </p>
            <label className="flex items-center justify-between gap-4 text-sm font-semibold">
              Add an extra sign-in check (practice only)
              <Switch checked={extraCheck} onCheckedChange={setExtraCheck} />
            </label>
          </>
        )}
        {step === 2 && (
          <div className="text-center">
            {checked ? (
              <BadgeCheck aria-hidden="true" className="mx-auto size-20 text-positive" />
            ) : (
              <IdCard aria-hidden="true" className="mx-auto size-20 text-primary" />
            )}
            <p className="mt-3 text-sm text-muted-foreground">
              {checked ? "Pretend check complete." : "A real bank would check an ID here. This demo never asks for documents or photos."}
            </p>
            <Button type="button" variant="secondary" className="mt-4" onClick={() => setChecked(true)} disabled={checked}>
              Run pretend check
            </Button>
          </div>
        )}
        {step === 3 && (
          <>
            <dl className="space-y-2 text-sm">
              {[["Name", name], ["Country", country], ["Account", bank.content.plans.find((p) => p.id === chosen)?.name ?? chosen]].map(([term, value]) => (
                <div key={term} className="flex justify-between border-b pb-2">
                  <dt className="text-muted-foreground">{term}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-sm text-muted-foreground">Your application waits for approval in the demo admin panel.</p>
          </>
        )}
        <div className="flex gap-3">
          {step > 0 && (
            <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>Back</Button>
          )}
          <Button type="submit" className="flex-1" disabled={step === 2 && !checked}>
            {step === 3 ? "Submit application" : "Continue"}
          </Button>
        </div>
      </form>
    </main>
  );
}
