import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { z } from "zod";

import { AccountNote } from "@/components/account-note";
import { Ledger } from "@/components/ledger";
import { ProfileForm } from "@/components/profile-form";
import { SendForm } from "@/components/send-form";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCredits, signInAs, type Customer } from "@/lib/demo-bank";
import { getBank, setBank, useBank } from "@/lib/demo-store";

const title = "Customer dashboard — D&D Institution";
const description =
  "Demo — not a real bank. A customer dashboard with fictional balances and pretend transfers.";

export const Route = createFileRoute("/dashboard")({
  validateSearch: z.object({ tab: z.string().optional() }),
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

function Dashboard() {
  const bank = useBank();
  const hydrated = useHydrated();
  const customer = bank.customers.find((item) => item.id === bank.currentId);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-8">
      {!hydrated && <p className="text-muted-foreground">Opening the demo…</p>}
      {hydrated && !customer && <ChooseCustomer customers={bank.customers} />}
      {hydrated && customer && <CustomerDesk key={customer.id} customer={customer} />}
    </main>
  );
}

function ChooseCustomer({ customers }: { customers: Customer[] }) {
  return (
    <>
      <h1 className="font-display text-5xl font-semibold">Who is visiting the desk?</h1>
      <p className="mt-4 text-muted-foreground">
        Pick a fictional customer, or open a demo account of your own.
      </p>
      <ul className="mt-8 border-t-2 border-foreground">
        {customers.map((customer) => (
          <li
            key={customer.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-foreground/30 py-4"
          >
            <div className="min-w-0">
              <p className="font-display text-xl font-semibold">{customer.name}</p>
              <p className="font-mono text-xs text-muted-foreground">
                {customer.id} · {formatCredits(customer.balance)}
                {customer.status === "frozen" ? " · frozen" : ""}
              </p>
            </div>
            <Button variant="outline" onClick={() => setBank(signInAs(getBank(), customer.id))}>
              Enter as {customer.name.split(" ")[0]}
            </Button>
          </li>
        ))}
      </ul>
      <Button asChild className="mt-8">
        <Link to="/signup">Open a demo account</Link>
      </Button>
    </>
  );
}

function CustomerDesk({ customer }: { customer: Customer }) {
  const bank = useBank();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const active = tab === "send" || tab === "profile" ? tab : "statement";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-semibold">Hello, {customer.name}</h1>
        <Button variant="outline" onClick={() => setBank(signInAs(getBank(), null))}>
          Leave the desk
        </Button>
      </div>
      <AccountNote customer={customer} />
      <Tabs
        value={active}
        onValueChange={(next) => void navigate({ search: { tab: next }, replace: true })}
        className="mt-10"
      >
        <TabsList>
          <TabsTrigger value="statement">Statement</TabsTrigger>
          <TabsTrigger value="send">Send</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>
        <TabsContent value="statement" className="pt-4">
          <Ledger entries={bank.entries.filter((item) => item.customerId === customer.id)} />
        </TabsContent>
        <TabsContent value="send" className="pt-4">
          <SendForm sender={customer} />
        </TabsContent>
        <TabsContent value="profile" className="pt-4">
          <ProfileForm customer={customer} />
        </TabsContent>
      </Tabs>
    </>
  );
}
