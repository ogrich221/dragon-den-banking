import { formatCredits, formatDay, type Customer, type Entry } from "@/lib/demo-bank";
import { cn } from "@/lib/utils";

/** Statement lines. Pass customers to show whose line each one is. */
export function Ledger({
  entries,
  customers,
  action,
}: {
  entries: Entry[];
  customers?: Customer[];
  action?: (entry: Entry) => React.ReactNode;
}) {
  if (entries.length === 0) {
    return <p className="py-6 text-sm text-muted-foreground">No demo activity to show.</p>;
  }
  return (
    <ul>
      {entries.map((item) => (
        <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b py-3 text-sm last:border-0">
          <div className="min-w-0">
            <p className="break-words font-medium">
              {customers && <b>{customers.find((c) => c.id === item.customerId)?.name} · </b>}
              {item.label}
            </p>
            <p className="text-xs capitalize text-muted-foreground">
              {formatDay(item.at)} · {item.kind}
              {item.flagged && <span className="ml-2 font-bold text-negative">Flagged for review</span>}
            </p>
          </div>
          <div className="text-right">
            <p className={cn("font-bold tabular-nums", item.amount > 0 && "text-positive")}>
              {item.amount > 0 ? "+" : ""}
              {formatCredits(item.amount)}
            </p>
            {action?.(item)}
          </div>
        </li>
      ))}
    </ul>
  );
}
