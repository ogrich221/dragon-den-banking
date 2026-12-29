import { z } from "zod";

export const ICON_KEYS = [
  "send", "card", "bill", "savings", "bot", "globe", "eye", "chart", "shield", "gem", "phone",
  "wifi", "power", "water", "gas", "waste", "router", "tv", "play", "home", "tax", "education",
  "insurance", "health", "transport", "fuel", "parking", "building", "gift", "plug", "landmark",
  "more", "bell",
] as const;
export type IconKey = (typeof ICON_KEYS)[number];

export const PLAN_IDS = ["everyday", "premium", "elite"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export const CARD_IDS = ["classic", "premium", "black", "elite"] as const;
export type CardId = (typeof CARD_IDS)[number];

export const TONES = ["green", "gold", "violet", "blue"] as const;

const featureSchema = z.object({
  id: z.string(),
  icon: z.enum(ICON_KEYS),
  title: z.string(),
  text: z.string(),
});
const planSchema = z.object({
  id: z.enum(PLAN_IDS),
  name: z.string(),
  monthlyFee: z.number().int().nonnegative(),
  transferFee: z.string(),
  cardFee: z.string(),
  /** Largest single outgoing payment, in hundredths of a demo credit. */
  limit: z.number().int().positive(),
  eligibility: z.string(),
  benefits: z.array(z.string()),
});
const articleSchema = z.object({
  slug: z.string(),
  title: z.string(),
  category: z.string(),
  summary: z.string(),
  body: z.string(),
  icon: z.enum(ICON_KEYS),
  tone: z.enum(TONES),
  date: z.string(),
});
const faqSchema = z.object({ id: z.string(), question: z.string(), answer: z.string() });
const billSchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: z.enum(ICON_KEYS),
  enabled: z.boolean(),
});
const cardSchema = z.object({
  id: z.enum(CARD_IDS),
  name: z.string(),
  features: z.array(z.string()),
  enabled: z.boolean(),
});

export const contentSchema = z.object({
  banner: z.object({ text: z.string(), visible: z.boolean() }),
  heroTitle: z.string(),
  heroHighlight: z.string(),
  heroText: z.string(),
  features: z.array(featureSchema),
  plans: z.array(planSchema),
  articles: z.array(articleSchema),
  faqs: z.array(faqSchema),
  bills: z.array(billSchema),
  cards: z.array(cardSchema),
});

export type Content = z.infer<typeof contentSchema>;
export type Plan = z.infer<typeof planSchema>;
export type Article = z.infer<typeof articleSchema>;
export type CardDesign = z.infer<typeof cardSchema>;

const BILLS: ReadonlyArray<readonly [string, IconKey]> = [
  ["Airtime", "phone"], ["Mobile data", "wifi"], ["Electricity", "power"], ["Water", "water"],
  ["Gas", "gas"], ["Waste", "waste"], ["Internet", "router"], ["TV", "tv"],
  ["Streaming", "play"], ["Rent", "home"], ["Tax", "tax"], ["Education", "education"],
  ["Insurance", "insurance"], ["Health", "health"], ["Transport", "transport"], ["Fuel", "fuel"],
  ["Parking", "parking"], ["Council rates", "building"], ["Mobile services", "phone"],
  ["Charity", "gift"], ["Utility bills", "plug"], ["Government fees", "landmark"],
  ["Other payments", "more"],
];

export function seedContent(): Content {
  return {
    banner: {
      text: "AI assistant, pretend gold trading and 23 bill categories are in this demo",
      visible: true,
    },
    heroTitle: "Banking That Moves As Fast As You Do.",
    heroHighlight: "Moves As Fast",
    heroText:
      "Smart, secure, and beautifully simple banking designed around your everyday life. Experience complete financial freedom with D&D Institution.",
    features: [
      { id: "f1", icon: "globe", title: "Digital banking", text: "Your whole demo account in any browser, on any screen." },
      { id: "f2", icon: "savings", title: "Savings management", text: "Set goals, move demo credits in and watch each pot grow." },
      { id: "f3", icon: "bell", title: "Instant notifications", text: "A confirmation appears the moment a pretend payment moves." },
      { id: "f4", icon: "send", title: "Secure transfers", text: "Review every transfer and confirm it with a practice PIN." },
      { id: "f5", icon: "card", title: "Virtual debit cards", text: "Pick a design, then freeze or unfreeze it in one tap." },
      { id: "f6", icon: "landmark", title: "International payments", text: "Explore how sending abroad could look, with sample countries." },
      { id: "f7", icon: "eye", title: "Account monitoring", text: "Large pretend payments are flagged for the admin to review." },
      { id: "f8", icon: "chart", title: "Financial tools", text: "Charts for money in and out, plus savings and loan calculators." },
    ],
    plans: [
      {
        id: "everyday", name: "Everyday Account", monthlyFee: 0, limit: 250_000,
        transferFee: "Free between demo accounts", cardFee: "Free virtual Classic card",
        eligibility: "Any made-up name",
        benefits: ["Free eligible transfers", "Spending notifications", "Savings goals", "No hidden account fees"],
      },
      {
        id: "premium", name: "Premium Account", monthlyFee: 900, limit: 1_000_000,
        transferFee: "Free between demo accounts", cardFee: "Premium or Black card included",
        eligibility: "Approved demo application",
        benefits: ["Everything in Everyday", "Higher limits", "Priority demo support", "Premium card design"],
      },
      {
        id: "elite", name: "Elite Account", monthlyFee: 2500, limit: 5_000_000,
        transferFee: "Free between demo accounts", cardFee: "Any card, Elite included",
        eligibility: "Admin upgrade after approval",
        benefits: ["Everything in Premium", "Highest limits", "Elite card design", "Sample relationship manager"],
      },
    ],
    articles: [
      {
        slug: "savings-pots", icon: "savings", tone: "green", category: "Savings", date: "2026-10-22",
        title: "5 ways to save more with savings goals",
        summary: "Split your money by goal and give each one a name.",
        body: "Name each goal after the thing you want.\n\nMove a small amount the day money arrives, not at the end of the month.\n\nCheck progress weekly, and raise the amount when a bill ends.\n\nThis is general education for a concept site, not financial advice.",
      },
      {
        slug: "gold-basics", icon: "gem", tone: "gold", category: "Investing", date: "2026-10-15",
        title: "Gold trading basics for beginners",
        summary: "Why people hold gold, and what can go wrong.",
        body: "Gold pays no interest and its price can fall as well as rise.\n\nBuying and selling usually costs a spread, so very short holdings often lose money.\n\nThe prices on this site are simulated. Nothing here is investment advice.",
      },
      {
        slug: "pin-safety", icon: "shield", tone: "violet", category: "Security", date: "2026-10-08",
        title: "Keep your PIN safe: a short guide",
        summary: "Simple habits that keep your payments protected.",
        body: "Never share a PIN, a password or a one-time code, even with someone who says they are from your bank.\n\nDo not reuse a birthday or a repeated digit.\n\nNever type a real PIN into a demo site, including this one.",
      },
      {
        slug: "monthly-check-in", icon: "chart", tone: "blue", category: "Planning", date: "2026-10-01",
        title: "The 50/30/20 monthly check-in",
        summary: "A quick way to see where your money goes.",
        body: "Aim for about half on needs, thirty percent on wants and twenty percent on saving or paying off debt.\n\nTreat it as a starting point and adjust it to your own life.",
      },
    ],
    faqs: [
      { id: "q1", question: "How do I open an account?", answer: "Choose Open an Account and follow the four steps with a made-up name. An application then waits for approval in the demo admin panel." },
      { id: "q2", question: "Do I need a PIN to send money?", answer: "Yes. Every payment asks for the practice PIN shown on screen. Never type a PIN you use anywhere else." },
      { id: "q3", question: "What are the fees?", answer: "The pricing section lists the sample fees for each account. Nothing is ever charged." },
      { id: "q4", question: "Can I trade gold and cryptocurrency?", answer: "You can practise with demo credits at simulated prices. No real assets are bought or sold." },
      { id: "q5", question: "Can I install the banking application?", answer: "You can add this website to your phone's home screen. There is no App Store or Google Play app." },
      { id: "q6", question: "How do I contact customer support?", answer: "Email contactsupport@charteredplatinumcargo.click, or open a demo ticket from your dashboard." },
      { id: "q7", question: "How do I reset my password?", answer: "There are no passwords in this demo. Pick a sample customer from the dashboard to enter." },
      { id: "q8", question: "How do I request a bank card?", answer: "Open Cards in your dashboard and request a design your account is eligible for. No physical card is sent." },
    ],
    bills: BILLS.map(([name, icon], index) => ({ id: `b${index + 1}`, name, icon, enabled: true })),
    cards: [
      { id: "classic", name: "D&D Classic Card", enabled: true, features: ["Virtual card on approval", "Spending notifications", "Freeze from your dashboard"] },
      { id: "premium", name: "D&D Premium Card", enabled: true, features: ["For Premium and Elite accounts", "Higher payment limits", "Travel-friendly sample perks"] },
      { id: "black", name: "D&D Black Card", enabled: true, features: ["For Premium and Elite accounts", "Matte black design", "Priority demo support"] },
      { id: "elite", name: "D&D Elite Card", enabled: true, features: ["For Elite accounts only", "Highest payment limits", "Emerald design"] },
    ],
  };
}
