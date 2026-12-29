import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PRACTICE_PIN, type Bank, type Result } from "@/lib/demo-bank";
import { commit, getBank } from "@/lib/demo-store";

type Request = {
  summary: string;
  success: string;
  run: (bank: Bank) => Result;
  after?: () => void;
};

/** Every money move goes: check it, show what will happen, confirm with the practice PIN. */
export function useReviewed() {
  const [request, setRequest] = useState<Request | null>(null);
  const [pin, setPin] = useState("");

  function review(next: Request) {
    const preview = next.run(getBank());
    if (!preview.ok) {
      toast.error(preview.error);
      return;
    }
    setPin("");
    setRequest(next);
  }

  function confirm(event: FormEvent) {
    event.preventDefault();
    if (!request) return;
    if (pin !== PRACTICE_PIN) {
      toast.error(`Use the practice PIN ${PRACTICE_PIN}.`);
      return;
    }
    if (commit(request.run(getBank()), request.success)) request.after?.();
    setRequest(null);
  }

  const dialog = (
    <Dialog open={request !== null} onOpenChange={(open) => !open && setRequest(null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review and confirm</DialogTitle>
          <DialogDescription>Demo — not a real bank. {request?.summary}</DialogDescription>
        </DialogHeader>
        <form onSubmit={confirm} className="space-y-4">
          <p className="rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
            Practice PIN: <b>{PRACTICE_PIN}</b>. Never type a PIN you use anywhere else.
          </p>
          <TextField label="Practice PIN" value={pin} onChange={setPin} decimal />
          <Button type="submit" className="w-full">Confirm</Button>
        </form>
      </DialogContent>
    </Dialog>
  );

  return { review, dialog };
}
