import { createFileRoute } from "@tanstack/react-router";

const title = "About — D&D Institution demo";
const description = "Demo — not a real bank. About the D&D Institution concept, business banking, careers and contact.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: About,
});

const PARTS = [
  ["about", "About D&D Institution", "D&D Institution is a design concept for a premium international digital bank. It is not a company offering financial services, holds no money and has no banking licence."],
  ["business", "Business banking", "The concept imagines business accounts, team cards and supplier payments. None of this is available, and no business applications are accepted."],
  ["careers", "Careers", "There are no open roles. This concept is not hiring and will never ask an applicant for a fee."],
  ["contact", "Contact", "Questions about this demo: contactsupport@charteredplatinumcargo.click"],
] as const;

function About() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <h1 className="text-4xl font-extrabold tracking-tight">About the concept</h1>
      {PARTS.map(([id, heading, text]) => (
        <section key={id} id={id} className="mt-8 rounded-2xl border bg-card p-6">
          <h2 className="text-xl font-bold">{heading}</h2>
          <p className="mt-2 break-words text-muted-foreground">{text}</p>
        </section>
      ))}
    </main>
  );
}
