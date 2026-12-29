import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adjustBalance, formatCredits, parseAmount, type Customer } from "@/lib/demo-bank";
import { getBank, setBank } from "@/lib/demo-store";

export function AdjustDialog({ customer }: { customer: Customer }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  function apply(direction: 1 | -1) {
    const cents = parseAmount(amount);
    if (cents === null) {
      setError("Enter an amount such as 100 or 100.50.");
      return;
    }
    const result = adjustBalance(
      getBank(),
      { id: customer.id, amount: cents * direction, reason },
      new Date().toISOString(),
    );
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setBank(result.bank);
    setOpen(false);
    setAmount("");
    setReason("");
    setError("");
    toast.success(`${customer.name}'s fictional balance updated`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Adjust balance
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adjust {customer.name}</DialogTitle>
          <DialogDescription>
            Demo — not a real bank. Fictional balance: {formatCredits(customer.balance)}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="adjust-amount">Amount (¤)</Label>
          <Input
            id="adjust-amount"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="adjust-reason">Reason (optional)</Label>
          <Input
            id="adjust-reason"
            maxLength={60}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => apply(1)}>Add credits</Button>
          <Button variant="outline" onClick={() => apply(-1)}>
            Remove credits
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
