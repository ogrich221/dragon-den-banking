import { Ellipsis, type LucideIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export type NavItem = readonly [id: string, label: string, icon: LucideIcon];

/** Sidebar on wide screens; on phones, a bottom bar with the first four items and "More". */
export function SideNav({
  title,
  items,
  active,
  onSelect,
}: {
  title: string;
  items: readonly NavItem[];
  active: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const button = ([id, label, Glyph]: NavItem) => (
    <button
      key={id}
      type="button"
      aria-current={active === id ? "page" : undefined}
      onClick={() => {
        onSelect(id);
        setOpen(false);
      }}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
    >
      <Glyph aria-hidden="true" className="size-4 shrink-0" /> {label}
    </button>
  );
  return (
    <>
      <nav aria-label={title} className="hidden w-56 shrink-0 space-y-1 lg:block">
        <p className="px-3 pb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">{title}</p>
        {items.map(button)}
      </nav>
      <nav aria-label={`${title} quick links`} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card lg:hidden">
        {items.slice(0, 4).map(([id, label, Glyph]) => (
          <button key={id} type="button" aria-current={active === id ? "page" : undefined} onClick={() => onSelect(id)} className="py-2 text-[0.65rem] font-semibold aria-[current=page]:text-primary">
            <Glyph aria-hidden="true" className="mx-auto mb-1 size-5" />
            {label}
          </button>
        ))}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" className="h-auto flex-col gap-1 rounded-none py-2 text-[0.65rem]">
              <Ellipsis /> More
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[75vh] overflow-y-auto pb-6">
            <SheetHeader>
              <SheetTitle>{title}</SheetTitle>
              <SheetDescription>Demo — not a real bank</SheetDescription>
            </SheetHeader>
            <div className="space-y-1 px-4">{items.map(button)}</div>
          </SheetContent>
        </Sheet>
      </nav>
    </>
  );
}
