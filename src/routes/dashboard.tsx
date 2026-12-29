import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import {
  ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, CreditCard, House, LifeBuoy, List, LogOut, PiggyBank,
  Receipt, Shield, TrendingUp, User, Wallet,
} from "lucide-react";
import { z } from "zod";

import { Accounts, Profile, Security, Support } from "@/components/dashboard/account";
import { CashForm, Overview, Transactions, TransferForm } from "@/components/dashboard/money";
import { BillCentre, CardManager, Invest, Savings } from "@/components/dashboard/services";
import { SideNav, type NavItem } from "@/components/side-nav";
import { Button } from "@/components/ui/button";
import { formatCredits, signInAs, type Customer } from "@/lib/demo-bank";
import { getBank, setBank, useBank } from "@/lib/demo-store";

const title = "Customer dashboard — D&D Institution";
const description = "Demo — not a real bank. A customer dashboard with fictional balances and pretend payments.";

export const Route = createFileRoute("/dashboard")({
  validateSearch: z.object({
    view: z.string().optional(),
    asset: z.string().optional(),
    side: z.string().optional(),
    bill: z.string().optional(),
  }),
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
  component: Dashboard,
});

const ITEMS: readonly NavItem[] = [
  ["overview", "Home", House],
  ["transfer", "Transfer", ArrowLeftRight],
  ["cards", "Cards", CreditCard],
  ["bills", "Pay Bills", Receipt],
  ["deposit", "Deposit", ArrowDownToLine],
  ["withdraw", "Withdraw", ArrowUpFromLine],
  ["accounts", "My Accounts", Wallet],
  ["transactions", "Transactions", List],
  ["savings", "Savings Goals", PiggyBank],
  ["invest", "Investments", TrendingUp],
  ["profile", "Profile Settings", User],
  ["security", "Security Settings", Shield],
  ["support", "Customer Support", LifeBuoy],
];

function Dashboard() {
  const bank = useBank();
  const hydrated = useHydrated();
  const customer = bank.customers.find((item) => item.id === bank.currentId);

  if (!hydrated) return <main className="p-8 text-muted-foreground">Opening the demo…</main>;
  if (!customer) return <ChooseCustomer customers={bank.customers} />;
  if (customer.status !== "active") return <Waiting customer={customer} />;
  return <Desk key={customer.id} customer={customer} />;
}

const leave = () => setBank(signInAs(getBank(), null));

function ChooseCustomer({ customers }: { customers: Customer[] }) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-muted-foreground">No passwords here. Pick a sample customer, or open a demo account.</p>
      <ul className="mt-6 space-y-3">
        {customers.map((customer) => (
          <li key={customer.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card p-4">
            <div className="min-w-0">
              <p className="font-bold">{customer.name}</p>
              <p className="text-xs text-muted-foreground">
                {customer.id} · {formatCredits(customer.balance)} · {customer.status}
              </p>
            </div>
            <Button variant="outline" onClick={() => setBank(signInAs(getBank(), customer.id))}>
              Enter as {customer.name.split(" ")[0]}
            </Button>
          </li>
        ))}
      </ul>
      <Button asChild className="mt-6 w-full">
        <Link to="/signup">Open a demo account</Link>
      </Button>
    </main>
  );
}

function Waiting({ customer }: { customer: Customer }) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-16 text-center">
      <h1 className="text-3xl font-extrabold tracking-tight">
        {customer.status === "pending" ? "Application under review" : `Account ${customer.status}`}
      </h1>
      <p className="mt-3 text-muted-foreground">
        {customer.status === "pending"
          ? `Thanks, ${customer.name}. Approve the application in the demo admin panel to start banking.`
          : "The demo admin panel can change this account's status."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to="/admin" search={{ view: "customers" }}>Open the admin panel</Link>
        </Button>
        <Button variant="outline" onClick={leave}>Choose another customer</Button>
      </div>
    </main>
  );
}

function Desk({ customer }: { customer: Customer }) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const view = ITEMS.find(([id]) => id === search.view)?.[0] ?? "overview";

  return (
    <main className="mx-auto flex w-full max-w-6xl gap-6 px-4 pb-24 pt-6 sm:px-8 lg:pb-10">
      <SideNav title="My banking" items={ITEMS} active={view} onSelect={(id) => void navigate({ search: { view: id } })} />
      <div className="min-w-0 flex-1">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight">Welcome, {customer.name}</h1>
          <Button variant="outline" size="sm" onClick={leave}>
            <LogOut /> Log out
          </Button>
        </div>
        <View key={`${view}-${search.asset ?? ""}-${search.side ?? ""}-${search.bill ?? ""}`} view={view} customer={customer} />
      </div>
    </main>
  );
}

function View({ view, customer }: { view: string; customer: Customer }) {
  const search = Route.useSearch();
  switch (view) {
    case "transfer":
      return <TransferForm customer={customer} />;
    case "cards":
      return <CardManager customer={customer} />;
    case "bills":
      return <BillCentre customer={customer} initial={search.bill ?? ""} />;
    case "deposit":
      return <CashForm customer={customer} mode="deposit" />;
    case "withdraw":
      return <CashForm customer={customer} mode="withdraw" />;
    case "accounts":
      return <Accounts customer={customer} />;
    case "transactions":
      return <Transactions customer={customer} />;
    case "savings":
      return <Savings customer={customer} />;
    case "invest":
      return <Invest customer={customer} initialAsset={search.asset ?? "xau"} initialSide={search.side === "sell" ? "sell" : "buy"} />;
    case "profile":
      return <Profile customer={customer} />;
    case "security":
      return <Security customer={customer} />;
    case "support":
      return <Support customer={customer} />;
    default:
      return <Overview customer={customer} />;
  }
}
