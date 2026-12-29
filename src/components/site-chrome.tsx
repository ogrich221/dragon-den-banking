import { Link } from "@tanstack/react-router";

export const DEMO_LABEL = "Demo — not a real bank";

/** Rendered by the document shell so it sits on every page, error pages included. */
export function DemoRibbon() {
  return (
    <div className="sticky top-0 z-[100] bg-overprint px-4 py-2 text-center text-overprint-foreground">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em]">{DEMO_LABEL}</p>
    </div>
  );
}

const NAV = [
  { to: "/signup", label: "Sign up" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/admin", label: "Admin" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-foreground/20">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 sm:px-8">
        <Link to="/" className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" width={36} height={36} className="size-9" />
          <span className="font-display text-xl font-semibold">D&amp;D Institution</span>
        </Link>
        <nav aria-label="Main" className="flex gap-5 text-sm font-medium">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="border-b-2 border-transparent py-1 hover:border-foreground/40"
              activeProps={{ className: "border-foreground!" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-foreground/20">
      <div className="mx-auto max-w-6xl space-y-2 px-4 py-8 text-sm text-muted-foreground sm:px-8">
        <p className="font-medium text-foreground">{DEMO_LABEL}.</p>
        <p>
          D&amp;D Institution is a design concept. It holds no money, has no banking licence or
          deposit insurance, and every balance is fictional.
        </p>
        <p>
          Questions about this demo:{" "}
          <a className="underline" href="mailto:contactsupport@charteredplatinumcargo.click">
            contactsupport@charteredplatinumcargo.click
          </a>
        </p>
      </div>
    </footer>
  );
}
