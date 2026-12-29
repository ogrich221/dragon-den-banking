import { useState, type FormEvent } from "react";

import { COUNTRIES, Panel, SelectField, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  formatCredits, formatDay, openTicket, patchCustomer, planFor, PRACTICE_PIN, savedTotal, updateProfile,
  type Customer,
} from "@/lib/demo-bank";
import { commit, getBank, now, setBank, useBank } from "@/lib/demo-store";

export function Accounts({ customer }: { customer: Customer }) {
  const bank = useBank();
  const plan = planFor(bank, customer.plan);
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Panel title="Checking">
        <p className="text-3xl font-extrabold">{formatCredits(customer.balance)}</p>
        <p className="mt-2 text-sm text-muted-foreground">{customer.id} (demo number) · {plan?.name}</p>
        <p className="text-sm text-muted-foreground">Limit {formatCredits(plan?.limit ?? 0)} per payment</p>
      </Panel>
      <Panel title="Savings">
        <p className="text-3xl font-extrabold">{formatCredits(savedTotal(bank, customer.id))}</p>
        <p className="mt-2 text-sm text-muted-foreground">Held across your savings goals</p>
      </Panel>
    </div>
  );
}

export function Profile({ customer }: { customer: Customer }) {
  const [name, setName] = useState(customer.name);
  const [country, setCountry] = useState(customer.country);
  function submit(event: FormEvent) {
    event.preventDefault();
    commit(updateProfile(getBank(), customer.id, name, country), "Demo profile saved");
  }
  return (
    <Panel title="Profile settings">
      <form onSubmit={submit} className="max-w-md space-y-4">
        <TextField label="Made-up name" value={name} onChange={setName} />
        <SelectField label="Country" value={country} onChange={setCountry} options={COUNTRIES} />
        <TextField label="Email" value={`${customer.id.toLowerCase()}@example.com`} disabled />
        <TextField label="Phone" value="Not collected in this demo" disabled />
        <p className="text-xs text-muted-foreground">Joined {formatDay(customer.joined)}</p>
        <Button type="submit">Save profile</Button>
      </form>
    </Panel>
  );
}

export function Security({ customer }: { customer: Customer }) {
  return (
    <Panel title="Security settings">
      <p className="rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
        Your practice PIN is <b>{PRACTICE_PIN}</b>. This demo has no passwords and stores no PIN of yours.
      </p>
      <label className="mt-5 flex items-center justify-between gap-4 border-b pb-4 text-sm font-semibold">
        Extra sign-in check (practice switch only)
        <Switch
          checked={customer.extraCheck}
          onCheckedChange={(extraCheck) => setBank(patchCustomer(getBank(), customer.id, { extraCheck }))}
        />
      </label>
      <label className="mt-4 flex items-center justify-between gap-4 text-sm font-semibold">
        Freeze card
        <Switch
          checked={customer.cardFrozen}
          onCheckedChange={(cardFrozen) => setBank(patchCustomer(getBank(), customer.id, { cardFrozen }))}
        />
      </label>
    </Panel>
  );
}

export function Support({ customer }: { customer: Customer }) {
  const bank = useBank();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    if (commit(openTicket(getBank(), customer.id, subject, message, now()), "Demo ticket opened")) {
      setSubject("");
      setMessage("");
    }
  }
  return (
    <div className="space-y-5">
      <Panel title="Customer support">
        <p className="mb-4 text-sm text-muted-foreground">
          Demo tickets stay in this browser tab and are answered from the admin panel. To reach a person, email{" "}
          <a className="underline" href="mailto:contactsupport@charteredplatinumcargo.click">contactsupport@charteredplatinumcargo.click</a>.
        </p>
        <form onSubmit={submit} className="max-w-md space-y-4">
          <TextField label="Subject" value={subject} onChange={(v) => setSubject(v.slice(0, 80))} />
          <TextField label="Message" value={message} onChange={(v) => setMessage(v.slice(0, 500))} multiline />
          <Button type="submit">Open ticket</Button>
        </form>
      </Panel>
      {bank.tickets.filter((t) => t.customerId === customer.id).map((ticket) => (
        <Panel key={ticket.id} title={ticket.subject}>
          <p className="text-sm">{ticket.message}</p>
          <p className="mt-3 rounded-xl bg-muted p-3 text-sm">{ticket.reply || "Waiting for a reply from the demo admin."}</p>
        </Panel>
      ))}
    </div>
  );
}
