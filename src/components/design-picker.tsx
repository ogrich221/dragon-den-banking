import { DESIGN_STYLES } from "@/components/account-note";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { NOTE_DESIGNS, type NoteDesign } from "@/lib/demo-bank";
import { cn } from "@/lib/utils";

export function DesignPicker({
  value,
  onChange,
}: {
  value: NoteDesign;
  onChange: (design: NoteDesign) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Note colour</legend>
      <RadioGroup
        value={value}
        onValueChange={(next) => {
          const design = NOTE_DESIGNS.find((item) => item === next);
          if (design) onChange(design);
        }}
        className="grid grid-cols-3 gap-3"
      >
        {NOTE_DESIGNS.map((design) => (
          <Label
            key={design}
            htmlFor={`design-${design}`}
            className={cn(
              "cursor-pointer border-2 p-2",
              value === design ? "border-foreground" : "border-transparent",
            )}
          >
            <span className={cn("mb-2 block h-12", DESIGN_STYLES[design].surface)} />
            <span className="flex items-center gap-2">
              <RadioGroupItem id={`design-${design}`} value={design} />
              {DESIGN_STYLES[design].label}
            </span>
          </Label>
        ))}
      </RadioGroup>
    </fieldset>
  );
}
