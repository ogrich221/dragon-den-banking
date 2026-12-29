import { ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, Receipt } from "lucide-react";
import type { ReactNode } from "react";

import { BankCard } from "@/components/bank-card";
import { ICONS } from "@/components/icons";
import { cn } from "@/lib/utils";

const ACTIONS = [
  ["Deposit", ArrowDownToLine],
  ["Withdraw", ArrowUpFromLine],
  ["Transfer", ArrowLeftRight],
  ["Bills", Receipt],
] as const;

const ACTIVITY = [
  ["Salary — Northwind", "+$4,200.00"],
  ["Grocery market", "−$86.40"],
  ["Electricity bill", "−$120.00"],
  ["Savings deposit", "+$350.00"],
] as const;

function Balance() {
  return (
    <div className="bg-navy-gradient rounded-xl p-3">
      <p className="text-[0.6rem] opacity-80">Total balance</p>
      <p className="text-2xl font-extrabold">$24,860.50</p>
      <div className="mt-3 grid grid-cols-4 gap-1">
        {ACTIONS.map(([label, Glyph]) => (
          <span key={label} className="rounded-md bg-on-color/15 py-1.5 text-center text-[0.5rem]">
            <Glyph aria-hidden="true" className="mx-auto mb-0.5 size-3" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Phone({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[2rem] border-[6px] border-ink bg-card p-2 shadow-soft", className)}>
      <span aria-hidden="true" className="mx-auto mb-2 block h-3 w-16 rounded-full bg-ink" />
      {children}
    </div>
  );
}

/** The browser-window preview of the dashboard. A picture only. */
export function DashboardPreview({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("overflow-hidden rounded-2xl border bg-card shadow-soft", className)}>
      <div className="flex items-center gap-1.5 border-b p-2">
        <span className="size-2 rounded-full bg-negative" />
        <span className="size-2 rounded-full bg-amber" />
        <span className="size-2 rounded-full bg-positive" />
        <span className="ml-2 rounded-md bg-muted px-3 py-0.5 text-[0.6rem] text-muted-foreground">
          D&amp;D dashboard
        </span>
      </div>
      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)]">
        <div className="bg-navy-gradient space-y-3 p-2 text-[0.6rem]">
          <p className="font-bold">D&amp;D</p>
          {["Home", "Activity", "Send", "Cards", "Savings", "Bills", "Support"].map((item) => (
            <p key={item} className="opacity-80">{item}</p>
          ))}
        </div>
        <div className="space-y-2 p-2">
          <Balance />
          <ul className="space-y-1.5 rounded-xl border p-2 text-[0.6rem]">
            {ACTIVITY.map(([label, amount]) => (
              <li key={label} className="flex justify-between gap-2">
                <span className="truncate">{label}</span>
                <span className="font-bold">{amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function PhoneHome({ className }: { className?: string }) {
  return (
    <Phone className={className ?? ""}>
      <Balance />
      <p className="mt-3 text-xs font-bold">My accounts</p>
      {[["Personal checking", "$24,860.50"], ["Savings · Holiday", "$3,240.00"]].map(([name, amount]) => (
        <div key={name} className="mt-2 rounded-lg border p-2 text-[0.65rem]">
          <p className="text-muted-foreground">{name}</p>
          <p className="font-bold">{amount}</p>
        </div>
      ))}
    </Phone>
  );
}

export function PhoneGallery() {
  return (
    <div aria-hidden="true" className="mx-auto grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4">
      <PhoneHome />
      <Phone>
        <p className="text-xs font-bold">My cards</p>
        <BankCard design="classic" className="mt-2 p-2 text-[0.5rem] [&_p]:tracking-normal" />
        <BankCard design="premium" className="mt-2 p-2 text-[0.5rem] [&_p]:tracking-normal" />
      </Phone>
      <Phone>
        <p className="text-xs font-bold">Savings goals</p>
        <p className="text-lg font-extrabold">$3,240.00</p>
        <svg viewBox="0 0 100 60" className="h-24 w-full text-positive">
          <polyline fill="none" stroke="currentColor" strokeWidth="2" points="0,52 12,48 22,42 34,38 46,32 58,26 70,22 82,16 92,12 100,6" />
        </svg>
        <div className="grid grid-cols-2 gap-1 text-center text-xs font-bold text-on-color">
          <span className="rounded-md bg-positive py-1.5">Deposit</span>
          <span className="rounded-md bg-primary py-1.5">Goal</span>
        </div>
      </Phone>
      <Phone>
        <p className="text-xs font-bold">Pay bills</p>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[0.55rem]">
          {(["phone", "power", "water", "router", "tv", "gas", "home", "education", "more"] as const).map((key) => {
            const Glyph = ICONS[key];
            return (
              <span key={key} className="rounded-lg bg-secondary py-3 text-secondary-foreground">
                <Glyph className="mx-auto size-4" />
              </span>
            );
          })}
        </div>
      </Phone>
    </div>
  );
}
