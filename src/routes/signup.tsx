import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { AccountNote } from "@/components/account-note";
import { DesignPicker } from "@/components/design-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { accountId, openAccount, STARTING_CREDITS, type NoteDesign } from "@/lib/demo-bank";
import { getBank, setBank, useBank } from "@/lib/demo-store";

const title = "Open a demo account — D&D Institution";
const description =
  "Demo — not a real bank. Pick a made-up name and receive fictional demo credits.";

export const Route = createFileRoute("/signup")({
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
  component: SignUp,
});

function SignUp() {
  const bank = useBank();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [design, setDesign] = useState<NoteDesign>("verdant");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = openAccount(getBank(), name, design, new Date().toISOString());
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setBank(result.bank);
    void navigate({ to: "/dashboard" });
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-4 py-12 sm:px-8 lg:grid-cols-2">
      <div>
        <h1 className="font-display text-5xl font-semibold">Open a demo account</h1>
        <p className="mt-4 max-w-md text-muted-foreground">
          Invent a name. Please don't type your real details: this is not a real bank and there is
          nothing to verify.
        </p>
        <form onSubmit={submit} className="mt-8 max-w-md space-y-6">
          <div className="space-y-2">
            <Label htmlFor="signup-name">Made-up name</Label>
            <Input
              id="signup-name"
              autoComplete="off"
              placeholder="Sam Sample"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <DesignPicker value={design} onChange={setDesign} />
          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg">
            Open demo account
          </Button>
        </form>
      </div>
      <div className="self-center">
        <p className="mb-3 font-mono text-xs uppercase tracking-widest">Your note, before issue</p>
        <AccountNote
          customer={{
            id: accountId(bank.serial),
            name: name.trim() || "Sam Sample",
            balance: STARTING_CREDITS,
            status: "active",
            design,
          }}
        />
      </div>
    </main>
  );
}
