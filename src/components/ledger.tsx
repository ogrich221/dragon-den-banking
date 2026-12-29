import { formatCredits, formatDay, type Customer, type Entry } from "@/lib/demo-bank";
import { cn } from "@/lib/utils";

/** Statement lines. Pass customers to show whose line each one is. */
export function Ledger({ entries, customers }: { entries: Entry[]; customers?: Customer[] }) {
  if (entries.length === 0) {
    return <p className="border-y py-6 text-sm text-muted-foreground">No demo activity yet.</p>;
  }
  return (
    <ul className="border-t border-foreground/40">
      {entries.map((item) => (
        <li
          key={item.id}
          className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-baseline gap-3 border-b border-dashed border-foreground/30 py-3 text-sm"
        >
          <span className="font-mono text-xs text-muted-foreground">{formatDay(item.at)}</span>
          <span className="min-w-0 break-words">
            {customers && (
              <span className="font-semibold">
                {customers.find((customer) => customer.id === item.customerId)?.name} ·{" "}
              </span>
            )}
            {item.label}
          </span>
          <span
            className={cn("font-mono tabular-nums", item.amount > 0 && "font-semibold text-positive")}
          >
            {item.amount > 0 ? "+" : ""}
            {formatCredits(item.amount)}
          </span>
        </li>
      ))}
    </ul>
  );
}
