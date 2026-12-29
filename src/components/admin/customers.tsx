import { useState } from "react";

import { COUNTRIES, Panel, SelectField, TextField } from "@/components/fields";
import { Ledger } from "@/components/ledger";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { adjustBalance, editCustomer, reviewEntry, setStatus } from "@/lib/demo-admin";
import { formatCredits, parseAmount, planFor, STATUSES, type Customer } from "@/lib/demo-bank";
import { PLAN_IDS } from "@/lib/demo-content";
import { commit, getBank, now, useBank } from "@/lib/demo-store";

export function AdminOverview() {
  const bank = useBank();
  const count = (status: Customer["status"]) => bank.customers.filter((c) => c.status === status).length;
  const stats = [
    ["Registered customers", String(bank.customers.length)],
    ["Active accounts", String(count("active"))],
    ["Pending applications", String(count("pending"))],
    ["Suspended accounts", String(count("suspended"))],
    ["Transactions", String(bank.entries.length)],
    ["Flagged", String(bank.entries.filter((e) => e.flagged).length)],
    ["Open tickets", String(bank.tickets.filter((t) => t.open).length)],
    ["Fictional credits", formatCredits(bank.customers.reduce((sum, c) => sum + c.balance, 0))],
  ] as const;
  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-2xl border bg-card p-4">
            <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
            <dd className="mt-1 break-all text-2xl font-extrabold text-primary">{value}</dd>
          </div>
        ))}
      </dl>
      <Panel title="Recent activity">
        <Ledger entries={bank.entries.slice(0, 8)} customers={bank.customers} />
      </Panel>
    </div>
  );
}

function ManageDialog({ customer }: { customer: Customer }) {
  const bank = useBank();
  const [name, setName] = useState(customer.name);
  const [country, setCountry] = useState(customer.country);
  const [plan, setPlan] = useState<string>(customer.plan);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");

  function adjust(direction: 1 | -1) {
    const cents = (parseAmount(amount) ?? 0) * direction;
    if (commit(adjustBalance(getBank(), { id: customer.id, amount: cents, reason }, now()), "Balance updated")) setAmount("");
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">Manage</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage {customer.name}</DialogTitle>
          <DialogDescription>Demo — not a real bank. Fictional balance: {formatCredits(customer.balance)}</DialogDescription>
        </DialogHeader>
        <TextField label="Name" value={name} onChange={setName} />
        <SelectField label="Country" value={country} onChange={setCountry} options={COUNTRIES} />
        <SelectField label="Account type" value={plan} onChange={setPlan} options={bank.content.plans.map((p) => [p.id, p.name] as const)} />
        <Button onClick={() => commit(editCustomer(getBank(), customer.id, { name, country, plan: PLAN_IDS.find((p) => p === plan) ?? customer.plan }, now()), "Profile updated")}>
          Save profile
        </Button>
        <TextField label="Adjust amount (¤)" value={amount} onChange={setAmount} decimal />
        <TextField label="Reason" value={reason} onChange={(v) => setReason(v.slice(0, 60))} />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => adjust(1)}>Add credits</Button>
          <Button variant="outline" onClick={() => adjust(-1)}>Remove credits</Button>
        </div>
        <h3 className="font-bold">Account activity</h3>
        <Ledger entries={bank.entries.filter((e) => e.customerId === customer.id).slice(0, 8)} />
      </DialogContent>
    </Dialog>
  );
}

const change = (customer: Customer, next: Customer["status"]) =>
  commit(setStatus(getBank(), customer.id, next, now()), `${customer.name} is now ${next}`);

export function AdminCustomers() {
  const bank = useBank();
  const [query, setQuery] = useState("");
  const [status, setFilter] = useState("all");
  const shown = bank.customers.filter(
    (c) => `${c.name} ${c.id} ${c.country}`.toLowerCase().includes(query.toLowerCase()) && (status === "all" || c.status === status),
  );
  return (
    <Panel title="Customers and applications">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Search customers" value={query} onChange={setQuery} />
        <SelectField label="Status" value={status} onChange={setFilter} options={[["all", "All statuses"], ...STATUSES.map((s) => [s, s] as const)]} />
      </div>
      <ul className="mt-4 space-y-3">
        {shown.map((customer) => (
          <li key={customer.id} data-testid={`customer-${customer.id}`} className="rounded-xl border p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-bold">{customer.name}</p>
                <p className="text-xs text-muted-foreground">
                  {customer.id} · {customer.country} · {planFor(bank, customer.plan)?.name}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold">{formatCredits(customer.balance)}</p>
                <p className="text-xs font-semibold capitalize text-primary">{customer.status}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {customer.status === "pending" && (
                <>
                  <Button size="sm" onClick={() => change(customer, "active")}>Approve</Button>
                  <Button size="sm" variant="outline" onClick={() => change(customer, "rejected")}>Reject</Button>
                </>
              )}
              {customer.status === "active" && <Button size="sm" variant="outline" onClick={() => change(customer, "suspended")}>Suspend</Button>}
              {(customer.status === "suspended" || customer.status === "rejected") && (
                <Button size="sm" onClick={() => change(customer, "active")}>Reactivate</Button>
              )}
              <ManageDialog customer={customer} />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function AdminTransactions() {
  const bank = useBank();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const shown = bank.entries.filter((entry) => {
    const owner = bank.customers.find((c) => c.id === entry.customerId)?.name ?? "";
    const matches = `${entry.label} ${owner}`.toLowerCase().includes(query.toLowerCase());
    return matches && (kind === "all" || (kind === "flagged" ? entry.flagged : entry.kind === kind));
  });
  return (
    <Panel title="Transactions">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Search transactions" value={query} onChange={setQuery} />
        <SelectField label="Type" value={kind} onChange={setKind} options={[["all", "All"], ["flagged", "Flagged"], ["deposit", "Deposits"], ["withdrawal", "Withdrawals"], ["transfer", "Transfers"], ["bill", "Bills"], ["trade", "Trades"]]} />
      </div>
      <Ledger
        entries={shown}
        customers={bank.customers}
        action={(entry) =>
          entry.flagged && (
            <Button size="sm" variant="outline" onClick={() => commit(reviewEntry(getBank(), entry.id, now()), "Marked as reviewed")}>
              Mark reviewed
            </Button>
          )
        }
      />
    </Panel>
  );
}
