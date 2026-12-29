import { Link } from "@tanstack/react-router";
import { ArrowUp, Menu, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export const DEMO_LABEL = "Demo — not a real bank";

/** Rendered by the document shell so it sits on every page, error pages included. */
export function DemoRibbon() {
  return (
    <div className="sticky top-0 z-[100] bg-amber px-4 py-1.5 text-center text-amber-foreground">
      <p className="text-xs font-bold uppercase tracking-[0.16em]">{DEMO_LABEL}</p>
    </div>
  );
}

const NAV = [
  { hash: "personal", label: "Personal Banking" },
  { hash: "investing", label: "Investing" },
  { hash: "payments", label: "Payments" },
  { hash: "support", label: "Support" },
] as const;

function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("dd-theme") === "dark";
    setDark(saved);
    document.documentElement.classList.toggle("dark", saved);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("dd-theme", next ? "dark" : "light");
  }

  return (
    <Button variant="outline" size="icon" onClick={toggle} aria-label={dark ? "Use light theme" : "Use dark theme"}>
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link to="/" className="text-primary" aria-label="D&D Institution home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden gap-6 text-sm font-medium lg:flex">
          {NAV.map((item) => (
            <Link key={item.hash} to="/" hash={item.hash} className="hover:text-primary">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" className="hidden rounded-full sm:inline-flex">
            <Link to="/dashboard">Login</Link>
          </Button>
          <Button asChild className="hidden rounded-full sm:inline-flex">
            <Link to="/signup">Open an Account</Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent className="pt-14">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
                <SheetDescription>{DEMO_LABEL}</SheetDescription>
              </SheetHeader>
              <nav aria-label="Menu" className="flex flex-col gap-1 px-4 font-medium">
                {NAV.map((item) => (
                  <Link key={item.hash} to="/" hash={item.hash} onClick={close} className="border-b py-3">
                    {item.label}
                  </Link>
                ))}
                <Link to="/dashboard" onClick={close} className="border-b py-3">Login</Link>
                <Link to="/signup" onClick={close} className="border-b py-3">Open an Account</Link>
                <Link to="/admin" onClick={close} className="py-3">Admin panel</Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

type FooterLink = { label: string; to: "/" | "/about" | "/legal" | "/dashboard"; hash?: string };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Personal Banking",
    links: [
      { label: "Checking Accounts", to: "/", hash: "personal" },
      { label: "Savings Accounts", to: "/", hash: "calculators" },
      { label: "Debit Cards", to: "/", hash: "cards" },
      { label: "Payments", to: "/", hash: "payments" },
      { label: "Account Benefits", to: "/", hash: "pricing" },
    ],
  },
  {
    title: "Investing",
    links: [
      { label: "Cryptocurrency", to: "/", hash: "investing" },
      { label: "Stocks", to: "/", hash: "investing" },
      { label: "Gold", to: "/", hash: "gold" },
      { label: "Forex", to: "/", hash: "investing" },
      { label: "Market Information", to: "/", hash: "investing" },
    ],
  },
  {
    title: "Payments",
    links: [
      { label: "Money Transfers", to: "/dashboard" },
      { label: "International Payments", to: "/", hash: "features" },
      { label: "Bill Payments", to: "/", hash: "payments" },
      { label: "Transaction History", to: "/dashboard" },
    ],
  },
  {
    title: "Business",
    links: [
      { label: "Business Banking", to: "/about", hash: "business" },
      { label: "Business Accounts", to: "/about", hash: "business" },
      { label: "Business Payments", to: "/about", hash: "business" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About D&D Institution", to: "/about" },
      { label: "Careers", to: "/about", hash: "careers" },
      { label: "News", to: "/", hash: "news" },
      { label: "Contact", to: "/about", hash: "contact" },
      { label: "Support", to: "/", hash: "support" },
    ],
  },
];

const LEGAL = [
  ["privacy", "Privacy Policy"],
  ["terms", "Terms and Conditions"],
  ["cookies", "Cookie Policy"],
  ["disclosures", "Legal Disclosures"],
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink text-ink-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
        <Logo className="text-on-color" />
        <p className="mt-4 text-sm">Banking that moves as fast as you do.</p>
        <a className="mt-2 block text-sm underline" href="mailto:contactsupport@charteredplatinumcargo.click">
          contactsupport@charteredplatinumcargo.click
        </a>
        <div className="mt-10 grid grid-cols-2 gap-8 md:grid-cols-5">
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className="text-sm font-bold text-on-color">{column.title}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} {...(link.hash ? { hash: link.hash } : {})} className="hover:text-on-color">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-10 text-sm">Social media: no accounts exist for this concept.</p>
        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-ink-foreground/20 pt-6 text-sm">
          {LEGAL.map(([hash, label]) => (
            <Link key={hash} to="/legal" hash={hash} className="underline">
              {label}
            </Link>
          ))}
        </div>
        <p className="mt-4 text-sm">
          © 2026 D&amp;D Institution. {DEMO_LABEL}. It holds no money and has no banking licence or
          deposit insurance.
        </p>
      </div>
    </footer>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!show) return null;
  return (
    <Button
      size="icon"
      aria-label="Back to top"
      className="fixed bottom-4 right-4 z-40 size-11 rounded-full shadow-soft"
      onClick={() => window.scrollTo({ top: 0 })}
    >
      <ArrowUp />
    </Button>
  );
}
