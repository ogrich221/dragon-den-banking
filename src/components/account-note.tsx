import { Rosette } from "@/components/guilloche";
import { formatCredits, type Customer, type NoteDesign } from "@/lib/demo-bank";
import { cn } from "@/lib/utils";

export const DESIGN_STYLES: Record<NoteDesign, { label: string; surface: string }> = {
  verdant: { label: "Verdant", surface: "bg-note-verdant" },
  violet: { label: "Violet", surface: "bg-note-violet" },
  ochre: { label: "Ochre", surface: "bg-note-ochre" },
};

/** A customer's balance drawn as a specimen banknote. */
export function AccountNote({ customer }: { customer: Customer }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden p-2 text-note-foreground",
        DESIGN_STYLES[customer.design].surface,
      )}
    >
      <Rosette className="pointer-events-none absolute -right-16 -top-20 size-80 opacity-30" />
      <div className="relative border border-note-foreground/50 p-5 sm:p-8">
        <div className="flex flex-wrap justify-between gap-2 font-mono text-xs uppercase tracking-widest">
          <span>Fictional balance</span>
          <span>No. {customer.id}</span>
        </div>
        <p className="mt-6 break-all font-display text-5xl font-semibold sm:text-7xl">
          {formatCredits(customer.balance)}
        </p>
        <p className="mt-2 text-sm">demo credits · worth nothing outside this page</p>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-2">
          <p className="font-display text-2xl italic">{customer.name}</p>
          <p className="border border-note-foreground px-2 py-1 font-mono text-xs uppercase tracking-widest">
            {customer.status === "frozen" ? "Frozen" : "Specimen"}
          </p>
        </div>
      </div>
    </div>
  );
}
