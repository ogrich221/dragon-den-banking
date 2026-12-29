import { Wifi } from "lucide-react";

import type { CardId } from "@/lib/demo-content";
import { cn } from "@/lib/utils";

export const CARD_STYLE: Record<CardId, { surface: string; last4: string; label: string }> = {
  classic: { surface: "card-classic", last4: "4821", label: "Classic" },
  premium: { surface: "card-premium", last4: "3095", label: "Premium" },
  black: { surface: "card-black", last4: "7710", label: "Black" },
  elite: { surface: "card-elite", last4: "5562", label: "Elite" },
};

export function BankCard({
  design,
  holder = "Alex Morgan",
  frozen = false,
  className,
}: {
  design: CardId;
  holder?: string;
  frozen?: boolean;
  className?: string;
}) {
  const style = CARD_STYLE[design];
  return (
    <div
      className={cn(
        "relative aspect-[8/5] w-full max-w-xs overflow-hidden rounded-2xl p-5 shadow-soft transition-transform duration-300 hover:-translate-y-1",
        style.surface,
        frozen && "grayscale",
        className,
      )}
    >
      <span aria-hidden="true" className="absolute -right-16 -top-20 size-56 rounded-full bg-on-color/10" />
      <div className="relative flex h-full flex-col justify-between">
        <div className="flex justify-between text-xs font-bold">
          <span>D&amp;D {style.label}</span>
          <span>{frozen ? "FROZEN" : "DEMO"}</span>
        </div>
        <div>
          <Wifi aria-hidden="true" className="mb-1 size-4 rotate-90" />
          <span aria-hidden="true" className="block h-7 w-10 rounded-md bg-amber" />
        </div>
        <p className="font-semibold tracking-[0.2em]">•••• •••• •••• {style.last4}</p>
        <div className="flex justify-between text-xs uppercase">
          <span>
            {holder}
            <br />
            09/29
          </span>
          <span className="self-end font-bold">Not a payment card</span>
        </div>
      </div>
    </div>
  );
}
