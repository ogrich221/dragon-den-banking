import { useState, type PointerEvent } from "react";

import { formatCredits } from "@/lib/demo-bank";
import { cn } from "@/lib/utils";

/** A small line chart. Drag or hover to read a point. */
export function PriceChart({ points, label, className }: { points: number[]; label: string; className?: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const min = Math.min(...points);
  const span = Math.max(...points) - min || 1;
  const x = (i: number) => (i / (points.length - 1)) * 100;
  const y = (value: number) => 38 - ((value - min) / span) * 34;
  const path = points.map((value, i) => `${x(i).toFixed(2)},${y(value).toFixed(2)}`).join(" ");
  const up = (points.at(-1) ?? 0) >= (points[0] ?? 0);
  const shown = index === null ? points.at(-1) : points[index];

  function read(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    setIndex(Math.max(0, Math.min(points.length - 1, Math.round(share * (points.length - 1)))));
  }

  return (
    <figure className={cn(up ? "text-positive" : "text-negative", className)}>
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        role="img"
        aria-label={label}
        className="h-28 w-full touch-pan-y"
        onPointerMove={read}
        onPointerDown={read}
        onPointerLeave={() => setIndex(null)}
      >
        <polygon points={`0,40 ${path} 100,40`} className="fill-current opacity-10" />
        <polyline points={path} fill="none" stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        {index !== null && (
          <line x1={x(index)} x2={x(index)} y1={0} y2={40} stroke="currentColor" vectorEffect="non-scaling-stroke" />
        )}
      </svg>
      <figcaption className="text-xs text-muted-foreground">
        {formatCredits(Math.round((shown ?? 0) * 100))} · simulated, not live
      </figcaption>
    </figure>
  );
}
