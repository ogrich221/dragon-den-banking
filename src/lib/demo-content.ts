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
      text: "24/7 AI assistant, multi-currency accounts, and 23 bill categories now available",
      visible: true,
    },
    heroTitle: "Banking That Moves As Fast As You Do.",
    heroHighlight: "Moves As Fast",
    heroText:
      "Smart, secure, and beautifully simple banking designed around your everyday life. Experience complete financial freedom with D&D Institution.",
    features: [
      { id: "f1", icon: "globe", title: "Digital banking", text: "Manage your accounts seamlessly from any browser, on any screen." },
      { id: "f2", icon: "savings", title: "Savings management", text: "Set dedicated goals, automate deposits, and watch your savings grow." },
      { id: "f3", icon: "bell", title: "Instant notifications", text: "Receive real-time alerts the moment a payment or deposit clears." },
      { id: "f4", icon: "send", title: "Secure transfers", text: "Review every transfer carefully and authorize it with your personal PIN." },
      { id: "f5", icon: "card", title: "Virtual debit cards", text: "Choose your preferred card design and freeze or unfreeze it in one tap." },
      { id: "f6", icon: "landmark", title: "International payments", text: "Send funds across borders with competitive rates and transparent tracking." },
      { id: "f7", icon: "eye", title: "Account monitoring", text: "Automated safeguards flag unusual high-value transactions for extra protection." },
      { id: "f8", icon: "chart", title: "Financial tools", text: "Visualize cash flow trends and plan ahead with built-in financial calculators." },
    ],
    plans: [
      {
        id: "everyday", name: "Everyday Account", monthlyFee: 0, limit: 250_000,
        transferFee: "Free internal transfers", cardFee: "Free virtual Classic card",
        eligibility: "Instant online onboarding",
        benefits: ["Free eligible transfers", "Real-time spending alerts", "Dedicated savings goals", "Zero hidden monthly fees"],
      },
      {
        id: "premium", name: "Premium Account", monthlyFee: 900, limit: 1_000_000,
        transferFee: "Free internal transfers", cardFee: "Premium or Black card included",
        eligibility: "Verified account holders",
        benefits: ["Everything in Everyday", "Higher daily limits", "Priority 24/7 support", "Premium card designs"],
      },
      {
        id: "elite", name: "Elite Account", monthlyFee: 2500, limit: 5_000_000,
        transferFee: "Free internal transfers", cardFee: "Any card, Elite included",
        eligibility: "By invitation or upgrade",
        benefits: ["Everything in Premium", "Highest transaction limits", "Exclusive Elite card", "Dedicated relationship manager"],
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
      { id: "q1", question: "How do I open an account?", answer: "Select Open an Account and complete the four-step digital onboarding process in just a few minutes." },
      { id: "q2", question: "Do I need a PIN to send money?", answer: "Yes. Every outgoing payment requires your personal security PIN for multi-layered protection." },
      { id: "q3", question: "What are the fees?", answer: "Our pricing section outlines all account tiers and transfer conditions transparently with no hidden charges." },
      { id: "q4", question: "Can I manage savings goals?", answer: "Yes. Create dedicated savings goals, track your progress in real time, and transfer funds anytime." },
      { id: "q5", question: "Can I install the banking application?", answer: "Yes. Add D&D Institution directly to your home screen for full-screen mobile and desktop access." },
      { id: "q6", question: "How do I contact customer support?", answer: "Email contactsupport@charteredplatinumcargo.click, or open a support ticket directly from your dashboard." },
      { id: "q7", question: "How do I reset my security PIN?", answer: "Visit Account Settings in your dashboard or contact our 24/7 support team for assistance." },
      { id: "q8", question: "How do I request a bank card?", answer: "Open Cards in your dashboard and select a virtual or physical card design eligible for your account tier." },
    ],
    bills: BILLS.map(([name, icon], index) => ({ id: `b${index + 1}`, name, icon, enabled: true })),
    cards: [
      { id: "classic", name: "D&D Classic Card", enabled: true, features: ["Virtual card on approval", "Real-time spending alerts", "One-tap freeze from dashboard"] },
      { id: "premium", name: "D&D Premium Card", enabled: true, features: ["For Premium and Elite accounts", "Higher payment limits", "Travel-ready global perks"] },
      { id: "black", name: "D&D Black Card", enabled: true, features: ["For Premium and Elite accounts", "Matte black design", "Priority 24/7 support"] },
      { id: "elite", name: "D&D Elite Card", enabled: true, features: ["For Elite accounts only", "Highest payment limits", "Signature emerald design"] },
    ],
  };
}
