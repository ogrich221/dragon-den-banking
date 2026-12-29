import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <img src="/favicon.svg" alt="" width={36} height={36} className="size-9" />
      <span className="leading-none">
        <span className="block text-lg font-extrabold tracking-tight">D&amp;D</span>
        <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.22em]">Institution</span>
      </span>
    </span>
  );
}
