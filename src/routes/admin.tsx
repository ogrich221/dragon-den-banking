import { createFileRoute } from "@tanstack/react-router";
import { FileText, Gauge, LifeBuoy, List, Lock, SlidersHorizontal, Tags, Users } from "lucide-react";
import { z } from "zod";

import { AdminContent, AdminPlans } from "@/components/admin/content";
import { AdminCustomers, AdminOverview, AdminTransactions } from "@/components/admin/customers";
import { AdminSecurity, AdminServices, AdminSupport } from "@/components/admin/system";
import { SideNav, type NavItem } from "@/components/side-nav";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { actingStaff } from "@/lib/demo-admin";
import { resetBank, useBank } from "@/lib/demo-store";

const title = "Demo admin panel — D&D Institution";
const description = "Demo — not a real bank. Manage fictional customers, balances and content in a concept admin panel.";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({ view: z.string().optional() }),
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

const ITEMS: readonly NavItem[] = [
  ["dashboard", "Overview", Gauge],
  ["customers", "Customers", Users],
  ["transactions", "Transactions", List],
  ["content", "Website", FileText],
  ["accounts", "Account types", Tags],
  ["services", "Cards & bills", SlidersHorizontal],
  ["support", "Support", LifeBuoy],
  ["security", "Roles & security", Lock],
];

const VIEWS: Record<string, () => React.ReactNode> = {
  dashboard: AdminOverview,
  customers: AdminCustomers,
  transactions: AdminTransactions,
  content: AdminContent,
  accounts: AdminPlans,
  services: AdminServices,
  support: AdminSupport,
  security: AdminSecurity,
};

function Admin() {
  const bank = useBank();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const view = ITEMS.find(([id]) => id === search.view)?.[0] ?? "dashboard";
  const View = VIEWS[view] ?? AdminOverview;
  const staff = actingStaff(bank);

  return (
    <main className="mx-auto flex w-full max-w-6xl gap-6 px-4 pb-24 pt-6 sm:px-8 lg:pb-10">
      <SideNav title="Back office" items={ITEMS} active={view} onSelect={(id) => void navigate({ search: { view: id } })} />
      <div className="min-w-0 flex-1">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Admin panel</h1>
            <p className="text-sm text-muted-foreground">
              Open demo panel · acting as {staff?.name} ({staff?.role})
            </p>
          </div>
          <ResetButton />
        </div>
        <View />
      </div>
    </main>
  );
}

function ResetButton() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm">Reset demo</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Reset the demo?</AlertDialogTitle>
          <AlertDialogDescription>
            Demo — not a real bank. This removes your changes and restores the sample data.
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
