import { createFileRoute } from "@tanstack/react-router";

const title = "Legal — D&D Institution demo";
const description = "Demo — not a real bank. Privacy, terms, cookies and disclosures for the D&D Institution concept.";

export const Route = createFileRoute("/legal")({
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
  component: Legal,
});

const PARTS = [
  ["disclosures", "Legal Disclosures", ["This website is a demo and not a bank. It has no banking licence, regulator or deposit insurance.", "Balances, customers, quotes, articles' dates and market prices are invented. Nothing here is an offer, financial advice or a payment service."]],
  ["terms", "Terms and Conditions", ["Use the site only to explore the concept. Do not send money, cryptocurrency or gift cards to anyone claiming to act for it.", "Do not enter real personal, identity or payment details."]],
  ["privacy", "Privacy Policy", ["Demo accounts and changes are kept in your own browser tab and are cleared when you close it. They are not sent to us.", "Messages you type to the assistant are sent to an AI service to produce a reply, so keep personal details out of them. Voice input uses your browser's own speech service."]],
  ["cookies", "Cookie Policy", ["This site sets no advertising cookies. It uses browser storage to keep the demo's data and your light or dark theme choice."]],
] as const;

function Legal() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <h1 className="text-4xl font-extrabold tracking-tight">Legal</h1>
      {PARTS.map(([id, heading, paragraphs]) => (
        <section key={id} id={id} className="mt-8">
          <h2 className="text-2xl font-bold">{heading}</h2>
          {paragraphs.map((text) => (
            <p key={text} className="mt-3 text-muted-foreground">{text}</p>
          ))}
        </section>
      ))}
    </main>
  );
}
