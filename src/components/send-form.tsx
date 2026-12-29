import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCredits, parseAmount, sendCredits, type Customer } from "@/lib/demo-bank";
import { getBank, setBank, useBank } from "@/lib/demo-store";

export function SendForm({ sender }: { sender: Customer }) {
  const bank = useBank();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const others = bank.customers.filter((customer) => customer.id !== sender.id);

  function submit(event: FormEvent) {
    event.preventDefault();
    const cents = parseAmount(amount);
    if (cents === null) {
      setError("Enter an amount such as 25 or 25.50.");
      return;
    }
    const result = sendCredits(
      getBank(),
      { from: sender.id, to, amount: cents, note },
      new Date().toISOString(),
    );
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setBank(result.bank);
    setError("");
    setAmount("");
    setNote("");
    toast.success(`Sent ${formatCredits(cents)} in demo credits`);
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-5">
      <p className="text-sm text-muted-foreground">
        Transfers only move fictional credits between demo customers.
      </p>
      <div className="space-y-2">
        <Label htmlFor="send-to">Send to</Label>
        <Select value={to} onValueChange={setTo}>
          <SelectTrigger id="send-to">
            <SelectValue placeholder="Choose a demo customer" />
          </SelectTrigger>
          <SelectContent>
            {others.map((customer) => (
              <SelectItem key={customer.id} value={customer.id}>
                {customer.name} · {customer.id}
                {customer.status === "frozen" ? " (frozen)" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="send-amount">Amount (¤)</Label>
        <Input
          id="send-amount"
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="send-note">Note (optional)</Label>
        <Input
          id="send-note"
          maxLength={40}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <Button type="submit">Send demo credits</Button>
    </form>
  );
}
