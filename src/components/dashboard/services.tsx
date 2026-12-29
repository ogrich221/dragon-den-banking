import { useState, type FormEvent } from "react";

import { BankCard } from "@/components/bank-card";
import { Panel, SelectField, TextField } from "@/components/fields";
import { Icon } from "@/components/icons";
import { PriceChart } from "@/components/price-chart";
import { useReviewed } from "@/components/reviewed";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  addGoal, canUseCard, formatCredits, moveToGoal, parseAmount, patchCustomer, payBill, requestCard,
  trade, unitsHeld, type Customer,
} from "@/lib/demo-bank";
import { ASSETS, findAsset, priceSeries } from "@/lib/demo-market";
import { commit, getBank, now, setBank, useBank } from "@/lib/demo-store";

export function BillCentre({ customer, initial }: { customer: Customer; initial: string }) {
  const { bills } = useBank().content;
  const [billId, setBillId] = useState(initial);
  const [reference, setReference] = useState("");
  const [amount, setAmount] = useState("");
  const { review, dialog } = useReviewed();
  const selected = bills.find((b) => b.id === billId && b.enabled);

  function submit(event: FormEvent) {
    event.preventDefault();
    const cents = parseAmount(amount) ?? 0;
    review({
      summary: `Pay ${formatCredits(cents)} for ${selected?.name ?? "a bill"}, reference ${reference}.`,
      success: "Pretend bill paid",
      run: (bank) => payBill(bank, { customerId: customer.id, billId, reference, amount: cents }, now()),
      after: () => {
        setAmount("");
        setReference("");
      },
    });
  }

  return (
    <div className="space-y-5">
      {selected && (
        <Panel title={`Pay ${selected.name}`}>
          <form onSubmit={submit} className="max-w-md space-y-4">
            <TextField label="Made-up reference" value={reference} onChange={(v) => setReference(v.slice(0, 30))} placeholder="DEMO-123" />
            <TextField label="Amount ($)" value={amount} onChange={setAmount} decimal />
            <Button type="submit">Review payment</Button>
          </form>
        </Panel>
      )}
      <Panel title="Choose a category">
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {bills.filter((b) => b.enabled).map((bill) => (
            <li key={bill.id}>
              <button type="button" aria-pressed={bill.id === billId} onClick={() => setBillId(bill.id)} className="w-full rounded-xl border p-3 text-xs font-semibold aria-pressed:border-primary aria-pressed:bg-secondary">
                <Icon name={bill.icon} className="mx-auto mb-2 size-5 text-primary" />
                {bill.name}
              </button>
            </li>
          ))}
        </ul>
      </Panel>
      {dialog}
    </div>
  );
}

const holdingValue = (id: string, units: number) => Math.round(units * (findAsset(id)?.price ?? 0) * 100);

export function Invest({ customer, initialAsset, initialSide }: { customer: Customer; initialAsset: string; initialSide: "buy" | "sell" }) {
  const bank = useBank();
  const [assetId, setAssetId] = useState(findAsset(initialAsset) ? initialAsset : "xau");
  const [side, setSide] = useState(initialSide);
  const [amount, setAmount] = useState("");
  const { review, dialog } = useReviewed();
  const asset = findAsset(assetId);
  const holdings = bank.holdings.filter((h) => h.customerId === customer.id && h.units > 0.000001);
  const portfolio = holdings.reduce((sum, h) => sum + holdingValue(h.assetId, h.units), 0);

  function submit(event: FormEvent) {
    event.preventDefault();
    const cents = parseAmount(amount) ?? 0;
    review({
      summary: `${side === "buy" ? "Buy" : "Sell"} ${formatCredits(cents)} of ${asset?.name ?? "an asset"} at a simulated price.`,
      success: "Simulated trade done",
      run: (current) => trade(current, { customerId: customer.id, assetId, side, amount: cents }, now()),
      after: () => setAmount(""),
    });
  }

  return (
    <div className="space-y-5">
      <Panel title="Portfolio">
        <p className="text-3xl font-extrabold">{formatCredits(portfolio)}</p>
        <p className="text-xs text-muted-foreground">Simulated value, not live market data</p>
        <ul className="mt-3 text-sm">
          {holdings.map((h) => (
            <li key={h.assetId} className="flex justify-between border-b py-2 last:border-0">
              <span className="font-semibold">{findAsset(h.assetId)?.name}</span>
              <span>{h.units.toFixed(4)} · {formatCredits(holdingValue(h.assetId, h.units))}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Trade">
        <div className="grid gap-5 lg:grid-cols-2">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant={side === "buy" ? "default" : "outline"} onClick={() => setSide("buy")}>Buy</Button>
              <Button type="button" variant={side === "sell" ? "default" : "outline"} onClick={() => setSide("sell")}>Sell</Button>
            </div>
            <SelectField label="Asset" value={assetId} onChange={setAssetId} options={ASSETS.map((a) => [a.id, `${a.name} · $${a.price.toLocaleString("en-US")}`] as const)} />
            <TextField label="Amount ($)" value={amount} onChange={setAmount} decimal />
            {asset && <p className="text-xs text-muted-foreground">You hold {unitsHeld(bank, customer.id, asset.id).toFixed(4)} {asset.symbol}</p>}
            <Button type="submit" className="w-full">Review {side === "buy" ? "purchase" : "sale"}</Button>
          </form>
          {asset && <PriceChart points={priceSeries(asset, "1M")} label={`${asset.name} simulated price`} />}
        </div>
      </Panel>
      {dialog}
    </div>
  );
}

export function CardManager({ customer }: { customer: Customer }) {
  const { cards } = useBank().content;
  return (
    <div className="space-y-5">
      <Panel title="Your virtual card">
        <BankCard design={customer.card} holder={customer.name} frozen={customer.cardFrozen} />
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => setBank(patchCustomer(getBank(), customer.id, { cardFrozen: !customer.cardFrozen }))}
        >
          {customer.cardFrozen ? "Unfreeze card" : "Freeze card"}
        </Button>
      </Panel>
      <Panel title="Request a design">
        <ul className="grid gap-5 sm:grid-cols-2">
          {cards.filter((c) => c.enabled).map((card) => (
            <li key={card.id} className="space-y-3">
              <BankCard design={card.id} holder={customer.name} />
              <p className="text-sm text-muted-foreground">{card.features.join(" · ")}</p>
              <Button
                size="sm"
                variant="secondary"
                disabled={card.id === customer.card || !canUseCard(customer.plan, card.id)}
                onClick={() => commit(requestCard(getBank(), customer.id, card.id), `${card.name} is now your demo card`)}
              >
                {card.id === customer.card ? "Current card" : canUseCard(customer.plan, card.id) ? `Request ${card.name}` : "Not eligible"}
              </Button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

export function Savings({ customer }: { customer: Customer }) {
  const bank = useBank();
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [amounts, setAmounts] = useState<Record<string, string>>({});

  function create(event: FormEvent) {
    event.preventDefault();
    if (commit(addGoal(getBank(), customer.id, name, parseAmount(target) ?? 0), "Goal created")) {
      setName("");
      setTarget("");
    }
  }

  function shift(goalId: string, direction: 1 | -1) {
    const cents = parseAmount(amounts[goalId] ?? "") ?? 0;
    if (commit(moveToGoal(getBank(), goalId, cents * direction, now()), "Goal updated")) {
      setAmounts({ ...amounts, [goalId]: "" });
    }
  }

  return (
    <div className="space-y-5">
      {bank.goals.filter((g) => g.customerId === customer.id).map((goal) => (
        <Panel key={goal.id} title={goal.name}>
          <p className="mb-2 text-sm">{formatCredits(goal.saved)} of {formatCredits(goal.target)}</p>
          <Progress aria-label={`${goal.name} progress`} value={Math.min(100, (goal.saved / goal.target) * 100)} />
          <div className="mt-4 flex max-w-md flex-wrap items-end gap-2">
            <TextField label="Amount ($)" value={amounts[goal.id] ?? ""} onChange={(v) => setAmounts({ ...amounts, [goal.id]: v })} decimal />
            <Button onClick={() => shift(goal.id, 1)}>Add</Button>
            <Button variant="outline" onClick={() => shift(goal.id, -1)}>Take out</Button>
          </div>
        </Panel>
      ))}
      <Panel title="New savings goal">
        <form onSubmit={create} className="max-w-md space-y-4">
          <TextField label="Goal name" value={name} onChange={(v) => setName(v.slice(0, 30))} />
          <TextField label="Target ($)" value={target} onChange={setTarget} decimal />
          <Button type="submit">Create goal</Button>
        </form>
      </Panel>
    </div>
  );
}
