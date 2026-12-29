const STEPS = 240;

function rosettePath(radius: number, depth: number, waves: number, phase: number): string {
  const points = Array.from({ length: STEPS }, (_, step) => {
    const angle = (step / STEPS) * Math.PI * 2;
    const r = radius + depth * Math.sin(waves * angle + phase);
    return `${(100 + r * Math.cos(angle)).toFixed(1)} ${(100 + r * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

const RINGS = [
  { radius: 82, depth: 13, waves: 16 },
  { radius: 54, depth: 11, waves: 11 },
  { radius: 29, depth: 8, waves: 7 },
];

const PATHS = RINGS.flatMap((ring) =>
  [0, 1.05, 2.1, 3.15].map((phase) => rosettePath(ring.radius, ring.depth, ring.waves, phase)),
);

/** Banknote-style engraved rosette. Decorative only. */
export function Rosette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      {PATHS.map((d) => (
        <path
          key={d.slice(0, 40)}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
