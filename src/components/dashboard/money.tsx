import { Link } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, CreditCard, Receipt, TrendingDown, TrendingUp } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Panel, SelectField, TextField } from "@/components/fields";
import { Ledger } from "@/components/ledger";
import { useReviewed } from "@/components/reviewed";
import { Button } from "@/components/ui/button";
import { deposit, formatCredits, parseAmount, planFor, savedTotal, transfer, withdraw, type Customer } from "@/lib/demo-bank";
import { now, useBank } from "@/lib/demo-store";

const QUICK = [
  ["Deposit", ArrowDownToLine, { view: "deposit" }],
  ["Withdraw", ArrowUpFromLine, { view: "withdraw" }],
  ["Transfer", ArrowLeftRight, { view: "transfer" }],
  ["Pay Bills", Receipt, { view: "bills" }],
  ["Buy", TrendingUp, { view: "invest", side: "buy" }],
  ["Sell", TrendingDown, { view: "invest", side: "sell" }],
  ["Cards", CreditCard, { view: "cards" }],
] as const;

function monthly(entries: { amount: number; at: string; kind: string }[]) {
  const months = new Map<string, { income: number; spent: number }>();
  for (const entry of entries) {
    if (entry.kind === "savings") continue;
    const key = entry.at.slice(0, 7);
    const row = months.get(key) ?? { income: 0, spent: 0 };
    if (entry.amount > 0) row.income += entry.amount;
    else row.spent -= entry.amount;
    months.set(key, row);
  }
  return [...months].toSorted(([a], [b]) => a.localeCompare(b)).slice(-6);
}

export function Overview({ customer }: { customer: Customer }) {
  const bank = useBank();
  const entries = bank.entries.filter((entry) => entry.customerId === customer.id);
  const months = monthly(entries);
  const top = Math.max(1, ...months.flatMap(([, row]) => [row.income, row.spent]));
  return (
    <div className="space-y-5">
      <div className="bg-navy-gradient rounded-2xl p-6 shadow-soft">
        <p className="text-sm opacity-80">Total balance (fictional)</p>
        <p className="break-all text-4xl font-extrabold">{formatCredits(customer.balance + savedTotal(bank, customer.id))}</p>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
          {[["Available balance", formatCredits(customer.balance)], ["Account number", `${customer.id} (demo)`], ["Account type", planFor(bank, customer.plan)?.name ?? customer.plan]].map(([term, value]) => (
            <div key={term}>
              <dt className="text-xs opacity-75">{term}</dt>
              <dd className="font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {QUICK.map(([label, Glyph, search]) => (
          <li key={label}>
            <Link to="/dashboard" search={search} className="block rounded-xl border bg-card py-3 text-center text-xs font-semibold hover:shadow-soft">
              <Glyph aria-hidden="true" className="mx-auto mb-1 size-5 text-primary" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <Panel title="Monthly overview">
        {months.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity yet.</p>
        ) : (
          <>
            <div className="flex h-40 items-end gap-4">
              {months.map(([month, row]) => (
                <div key={month} className="flex h-full flex-1 flex-col justify-end text-center">
                  <div className="flex flex-1 items-end justify-center gap-1">
                    <span title={`Income ${formatCredits(row.income)}`} className="w-4 rounded-t bg-positive" style={{ height: `${(row.income / top) * 100}%` }} />
                    <span title={`Spent ${formatCredits(row.spent)}`} className="w-4 rounded-t bg-negative" style={{ height: `${(row.spent / top) * 100}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{month}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              <span className="font-bold text-positive">Green</span> income · <span className="font-bold text-negative">red</span> spending
            </p>
          </>
        )}
      </Panel>
      <Panel title="Recent transactions">
        <Ledger entries={entries.slice(0, 6)} />
      </Panel>
    </div>
  );
}

export function Transactions({ customer }: { customer: Customer }) {
  const bank = useBank();
  const [query, setQuery] = useState("");
  const [direction, setDirection] = useState("all");
  const entries = bank.entries.filter(
    (entry) =>
      entry.customerId === customer.id &&
      entry.label.toLowerCase().includes(query.toLowerCase()) &&
      (direction === "all" || (direction === "in") === entry.amount > 0),
  );
  return (
    <Panel title="Transaction history">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Search" value={query} onChange={setQuery} />
        <SelectField label="Show" value={direction} onChange={setDirection} options={[["all", "Everything"], ["in", "Money in"], ["out", "Money out"]]} />
      </div>
      <Ledger entries={entries} />
    </Panel>
  );
}

export function CashForm({ customer, mode }: { customer: Customer; mode: "deposit" | "withdraw" }) {
  const [amount, setAmount] = useState("");
  const { review, dialog } = useReviewed();
  const label = mode === "deposit" ? "Deposit" : "Withdraw";

  function submit(event: FormEvent) {
    event.preventDefault();
    const cents = parseAmount(amount) ?? 0;
    const operation = mode === "deposit" ? deposit : withdraw;
    review({
      summary: `${label} ${formatCredits(cents)} of fictional credits.`,
      success: `${label} complete`,
      run: (bank) => operation(bank, customer.id, cents, now()),
      after: () => setAmount(""),
    });
  }

  return (
    <Panel title={`Practice ${mode === "deposit" ? "deposit" : "withdrawal"}`}>
      <p className="mb-4 text-sm text-muted-foreground">
        This only changes your fictional balance. No card, bank transfer, crypto or cash is involved.
      </p>
      <form onSubmit={submit} className="max-w-md space-y-4">
        <TextField label="Amount ($)" value={amount} onChange={setAmount} decimal />
        <Button type="submit">{label}</Button>
      </form>
      {dialog}
    </Panel>
  );
}

export function TransferForm({ customer }: { customer: Customer }) {
  const bank = useBank();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const { review, dialog } = useReviewed();
  const others = bank.customers.filter((c) => c.id !== customer.id && c.status === "active");

  function submit(event: FormEvent) {
    event.preventDefault();
    const cents = parseAmount(amount) ?? 0;
    const name = others.find((c) => c.id === to)?.name ?? "a demo customer";
    review({
      summary: `Send ${formatCredits(cents)} to ${name}.`,
      success: "Transfer sent",
      run: (current) => transfer(current, { from: customer.id, to, amount: cents, note }, now()),
      after: () => {
        setAmount("");
        setNote("");
      },
    });
  }

  return (
    <Panel title="Transfer">
      <p className="mb-4 text-sm text-muted-foreground">Transfers only move fictional credits between demo customers.</p>
      <form onSubmit={submit} className="max-w-md space-y-4">
        <SelectField label="Send to" value={to} onChange={setTo} options={others.map((c) => [c.id, `${c.name} · ${c.country}`] as const)} />
        <TextField label="Amount ($)" value={amount} onChange={setAmount} decimal />
        <TextField label="Note (optional)" value={note} onChange={(value) => setNote(value.slice(0, 40))} />
        <Button type="submit">Review transfer</Button>
      </form>
      {dialog}
    </Panel>
  );
}
