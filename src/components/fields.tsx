import { useId } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function TextField({
  label,
  value,
  onChange,
  multiline = false,
  decimal = false,
  placeholder = "",
  disabled = false,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  multiline?: boolean;
  decimal?: boolean;
  placeholder?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const shared = {
    id,
    value,
    placeholder,
    disabled,
    autoComplete: "off",
    onChange: (event: { target: { value: string } }) => onChange?.(event.target.value),
  };
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? <Textarea rows={3} {...shared} /> : <Input inputMode={decimal ? "decimal" : "text"} {...shared} />}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Choose",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: ReadonlyArray<readonly [string, string]>;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map(([key, text]) => (
            <SelectItem key={key} value={key}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export const COUNTRIES = [
  "Australia", "Brazil", "Canada", "France", "Germany", "Ghana", "India", "Kenya", "Nigeria",
  "South Africa", "United Arab Emirates", "United Kingdom", "United States",
].map((name) => [name, name] as const);

export function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-soft">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}
