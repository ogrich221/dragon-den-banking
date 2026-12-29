import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { AdjustDialog } from "@/components/adjust-dialog";
import { Ledger } from "@/components/ledger";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCredits, setStatus } from "@/lib/demo-bank";
import { getBank, resetBank, setBank, useBank } from "@/lib/demo-store";

const title = "Demo admin panel — D&D Institution";
const description =
  "Demo — not a real bank. Manage fictional customers and balances in a concept admin panel.";

export const Route = createFileRoute("/admin")({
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
  component: Admin,
});

function Admin() {
  const bank = useBank();
  const stats = [
    ["Demo customers", String(bank.customers.length)],
    ["Fictional credits", formatCredits(bank.customers.reduce((sum, c) => sum + c.balance, 0))],
    ["Frozen accounts", String(bank.customers.filter((c) => c.status === "frozen").length)],
  ] as const;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-semibold">Back office</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            An open demo admin panel. Changes affect only the fictional data in this browser tab.
          </p>
        </div>
        <ResetButton />
      </div>

      <dl className="mt-8 grid border-y-2 border-foreground sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="py-5 sm:px-4">
            <dt className="font-mono text-xs uppercase tracking-widest">{label}</dt>
            <dd className="mt-2 break-all font-display text-3xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mb-4 mt-12 font-display text-3xl font-semibold">Customers</h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead className="text-right">Fictional balance</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bank.customers.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell>
                <span className="block font-semibold">{customer.name}</span>
                <span className="font-mono text-xs text-muted-foreground">{customer.id}</span>
              </TableCell>
              <TableCell className="text-right font-mono">
                {formatCredits(customer.balance)}
              </TableCell>
              <TableCell>{customer.status === "frozen" ? "Frozen" : "Active"}</TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <AdjustDialog customer={customer} />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const next = customer.status === "frozen" ? "active" : "frozen";
                      setBank(setStatus(getBank(), customer.id, next));
                      toast.success(`${customer.name} is now ${next}`);
                    }}
                  >
                    {customer.status === "frozen" ? "Unfreeze" : "Freeze"}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <h2 className="mb-4 mt-12 font-display text-3xl font-semibold">All demo activity</h2>
      <Ledger entries={bank.entries} customers={bank.customers} />
    </main>
  );
}

function ResetButton() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Reset demo</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Reset the demo?</AlertDialogTitle>
          <AlertDialogDescription>
            Demo — not a real bank. This removes accounts you opened and restores the sample
            customers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction onClick={resetBank}>Reset</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
