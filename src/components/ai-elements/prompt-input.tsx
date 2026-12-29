// Trimmed from AI Elements' prompt-input: a text-only composer (no attachments or menus).
import type { ChatStatus } from "ai";
import { CornerDownLeftIcon, SquareIcon } from "lucide-react";
import type { ComponentProps, FormEvent } from "react";

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export function PromptInput({ onSubmit, children, ...props }: Omit<ComponentProps<"form">, "onSubmit"> & { onSubmit: () => void }) {
  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }
  return (
    <form onSubmit={submit} {...props}>
      <InputGroup className="overflow-hidden">{children}</InputGroup>
    </form>
  );
}

export function PromptInputTextarea({ className, ...props }: ComponentProps<typeof InputGroupTextarea>) {
  return (
    <InputGroupTextarea
      aria-label="Message"
      className={cn("field-sizing-content max-h-32 min-h-12", className)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.currentTarget.form?.requestSubmit();
      }}
      {...props}
    />
  );
}

export function PromptInputFooter({ className, ...props }: Omit<ComponentProps<typeof InputGroupAddon>, "align">) {
  return <InputGroupAddon align="block-end" className={cn("justify-between gap-1", className)} {...props} />;
}

export function PromptInputSubmit({ status, onStop }: { status: ChatStatus; onStop: () => void }) {
  const busy = status === "submitted" || status === "streaming";
  return (
    <InputGroupButton
      aria-label={busy ? "Stop" : "Submit"}
      variant="default"
      size="icon-sm"
      type={busy ? "button" : "submit"}
      onClick={(event) => {
        if (!busy) return;
        event.preventDefault();
        onStop();
      }}
    >
      {status === "submitted" ? <Spinner /> : status === "streaming" ? <SquareIcon className="size-4" /> : <CornerDownLeftIcon className="size-4" />}
    </InputGroupButton>
  );
}
