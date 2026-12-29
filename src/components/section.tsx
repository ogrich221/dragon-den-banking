import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Section({
  id,
  eyebrow,
  title,
  text,
  children,
  className,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  text?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("px-4 py-16 sm:px-8 sm:py-20", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-widest text-secondary-foreground">
            {eyebrow}
          </p>
          <h2 className="mt-4 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
          {text && <p className="mt-4 text-muted-foreground">{text}</p>}
        </div>
        <div className="animate-rise mt-10">{children}</div>
      </div>
    </section>
  );
}
