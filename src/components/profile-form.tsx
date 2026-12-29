import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DesignPicker } from "@/components/design-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile, type Customer } from "@/lib/demo-bank";
import { getBank, setBank } from "@/lib/demo-store";

export function ProfileForm({ customer }: { customer: Customer }) {
  const [name, setName] = useState(customer.name);
  const [design, setDesign] = useState(customer.design);
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = updateProfile(getBank(), customer.id, name, design);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setBank(result.bank);
    setError("");
    toast.success("Demo profile saved");
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-5">
      <div className="space-y-2">
        <Label htmlFor="profile-name">Made-up name</Label>
        <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} />
      </div>
      <DesignPicker value={design} onChange={setDesign} />
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <Button type="submit">Save profile</Button>
    </form>
  );
}
