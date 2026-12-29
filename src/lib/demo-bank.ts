import { z } from "zod";

import { CARD_IDS, contentSchema, PLAN_IDS, seedContent, type CardId, type PlanId } from "./demo-content";
import { findAsset } from "./demo-market";

/** Every amount is a whole number of hundredths of a fictional "demo credit" (¤). */
export const STARTING_CREDITS = 250_000;
export const MAX_DEPOSIT = 1_000_000;
/** Shown on screen. It is not a secret and is never chosen by the visitor. */
export const PRACTICE_PIN = "2468";

export const STATUSES = ["pending", "active", "suspended", "rejected"] as const;
export const ROLES = ["Owner", "Manager", "Support", "Viewer"] as const;
const KINDS = ["deposit", "withdrawal", "transfer", "bill", "trade", "savings", "adjustment"] as const;

const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  country: z.string(),
  plan: z.enum(PLAN_IDS),
  status: z.enum(STATUSES),
  balance: z.number().int().nonnegative(),
  card: z.enum(CARD_IDS),
  cardFrozen: z.boolean(),
  extraCheck: z.boolean(),
  joined: z.string(),
});
const entrySchema = z.object({
  id: z.string(),
  customerId: z.string(),
  amount: z.number().int(),
  label: z.string(),
  kind: z.enum(KINDS),
  at: z.string(),
  flagged: z.boolean(),
});
const goalSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  name: z.string(),
  target: z.number().int().positive(),
  saved: z.number().int().nonnegative(),
});
const holdingSchema = z.object({ customerId: z.string(), assetId: z.string(), units: z.number().nonnegative() });
const ticketSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  subject: z.string(),
  message: z.string(),
  reply: z.string(),
  open: z.boolean(),
  at: z.string(),
});
const auditSchema = z.object({ id: z.string(), actor: z.string(), action: z.string(), at: z.string() });
const staffSchema = z.object({ id: z.string(), name: z.string(), role: z.enum(ROLES) });

export const bankSchema = z.object({
  customers: z.array(customerSchema),
  entries: z.array(entrySchema),
  goals: z.array(goalSchema),
  holdings: z.array(holdingSchema),
  tickets: z.array(ticketSchema),
  audit: z.array(auditSchema),
  staff: z.array(staffSchema),
  settings: z.object({ actingStaffId: z.string(), flagThreshold: z.number().int().positive() }),
  content: contentSchema,
  currentId: z.string().nullable(),
  serial: z.number().int(),
});

export type Bank = z.infer<typeof bankSchema>;
export type Customer = z.infer<typeof customerSchema>;
export type Entry = z.infer<typeof entrySchema>;
export type Goal = z.infer<typeof goalSchema>;
export type Ticket = z.infer<typeof ticketSchema>;
export type Role = (typeof ROLES)[number];
export type Result = { ok: true; bank: Bank } | { ok: false; error: string };

export const fail = (error: string): Result => ({ ok: false, error });
export const done = (bank: Bank): Result => ({ ok: true, bank });

export function accountId(serial: number): string {
  return `DD-${String(serial).padStart(4, "0")}`;
}

function sample(id: string, name: string, country: string, plan: PlanId, balance: number, card: CardId, status: Customer["status"]): Customer {
  return { id, name, country, plan, balance, card, status, cardFrozen: false, extraCheck: false, joined: "2026-11-02T10:00:00Z" };
}

function line(id: string, customerId: string, amount: number, label: string, kind: Entry["kind"], at: string): Entry {
  return { id, customerId, amount, label, kind, at, flagged: false };
}

export function seedBank(): Bank {
  return {
    customers: [
      sample("DD-0001", "Alex Morgan", "United Kingdom", "premium", 2_486_050, "premium", "active"),
      sample("DD-0002", "Juniper Vale", "Canada", "elite", 1_265_000, "elite", "active"),
      sample("DD-0003", "Otto Fennel", "Germany", "everyday", 73_425, "classic", "suspended"),
      sample("DD-0004", "Nia Larkspur", "Nigeria", "everyday", 311_890, "classic", "active"),
      sample("DD-0005", "Pip Marlowe", "United States", "everyday", 0, "classic", "pending"),
    ],
    entries: [
      line("S1", "DD-0001", 420_000, "Salary — Northwind (made up)", "deposit", "2026-12-28T09:10:00Z"),
      line("S2", "DD-0001", -8640, "Grocery market", "withdrawal", "2026-12-27T17:45:00Z"),
      line("S3", "DD-0001", -12_000, "Electricity bill", "bill", "2026-12-22T13:20:00Z"),
      line("S4", "DD-0001", -31_025, "Gold trade · XAU", "trade", "2026-12-18T08:00:00Z"),
      line("S5", "DD-0001", 398_000, "Salary — Northwind (made up)", "deposit", "2026-11-28T09:10:00Z"),
      line("S6", "DD-0001", -265_000, "Rent (pretend)", "bill", "2026-11-25T09:10:00Z"),
      line("S7", "DD-0002", 250_000, "Pretend payday", "deposit", "2026-12-15T08:00:00Z"),
      { ...line("S8", "DD-0002", -620_000, "Transfer to savings partner (made up)", "transfer", "2026-12-12T11:05:00Z"), flagged: true },
    ],
    goals: [{ id: "G1", customerId: "DD-0001", name: "Holiday", target: 500_000, saved: 324_000 }],
    holdings: [{ customerId: "DD-0001", assetId: "xau", units: 0.5 }],
    tickets: [
      { id: "T1", customerId: "DD-0004", subject: "Card design", message: "Can I switch to the Black card?", reply: "", open: true, at: "2026-12-26T10:00:00Z" },
    ],
    audit: [],
    staff: [
      { id: "A1", name: "Robin Demo", role: "Owner" },
      { id: "A2", name: "Casey Sample", role: "Manager" },
      { id: "A3", name: "Jordan Placeholder", role: "Support" },
      { id: "A4", name: "Sky Example", role: "Viewer" },
    ],
    settings: { actingStaffId: "A1", flagThreshold: 500_000 },
    content: seedContent(),
    currentId: null,
    serial: 6,
  };
}

export function findCustomer(bank: Bank, id: string): Customer | undefined {
  return bank.customers.find((customer) => customer.id === id);
}

export function patchCustomer(bank: Bank, id: string, patch: Partial<Customer>): Bank {
  return { ...bank, customers: bank.customers.map((c) => (c.id === id ? { ...c, ...patch } : c)) };
}

export function planFor(bank: Bank, plan: PlanId) {
  return bank.content.plans.find((item) => item.id === plan);
}

export function savedTotal(bank: Bank, customerId: string): number {
  return bank.goals.filter((g) => g.customerId === customerId).reduce((sum, g) => sum + g.saved, 0);
}

export function canUseCard(plan: PlanId, card: CardId): boolean {
  if (card === "classic") return true;
  if (card === "elite") return plan === "elite";
  return plan !== "everyday";
}

export function checkName(name: string): string | null {
  if (name.length < 2 || name.length > 40) return "Use a made-up name of 2 to 40 characters.";
  if (!/^\p{L}[\p{L} .'-]*$/u.test(name)) return "Use letters only. No numbers or email addresses.";
  return null;
}

export function openApplication(
  bank: Bank,
  form: { name: string; country: string; plan: PlanId },
  at: string,
): Result {
  const name = form.name.trim();
  const problem = checkName(name);
  if (problem) return fail(problem);
  const id = accountId(bank.serial);
  const customer = { ...sample(id, name, form.country, form.plan, 0, "classic", "pending"), joined: at };
  return done({ ...bank, customers: [...bank.customers, customer], currentId: id, serial: bank.serial + 1 });
}

export function signInAs(bank: Bank, id: string | null): Bank {
  return { ...bank, currentId: id };
}

type Movement = { amount: number; label: string; kind: Entry["kind"]; at: string };

/** The one place a balance changes for a customer action. Negative amounts are outgoing. */
function move(bank: Bank, customerId: string, movement: Movement, limited = true): Result {
  const customer = findCustomer(bank, customerId);
  if (!customer) return fail("That demo customer no longer exists.");
  if (customer.status !== "active") return fail("Only approved, active demo accounts can move credits.");
  const { amount } = movement;
  if (!Number.isInteger(amount) || amount === 0) return fail("Enter an amount above zero.");
  const limit = planFor(bank, customer.plan)?.limit;
  if (limited && amount < 0 && limit !== undefined && -amount > limit) {
    return fail(`Your account's limit is ${formatCredits(limit)} per payment.`);
  }
  const balance = customer.balance + amount;
  if (balance < 0) return fail("That is more than your available demo balance.");
  const entry = {
    ...line(`E${bank.serial}-${customerId}`, customerId, amount, movement.label, movement.kind, movement.at),
    flagged: Math.abs(amount) >= bank.settings.flagThreshold,
  };
  const next = patchCustomer(bank, customerId, { balance });
  return done({ ...next, entries: [entry, ...next.entries], serial: bank.serial + 1 });
}

export function deposit(bank: Bank, id: string, amount: number, at: string): Result {
  if (amount > MAX_DEPOSIT) return fail(`A practice deposit is at most ${formatCredits(MAX_DEPOSIT)}.`);
  return move(bank, id, { amount, label: "Practice deposit", kind: "deposit", at });
}

export function withdraw(bank: Bank, id: string, amount: number, at: string): Result {
  return move(bank, id, { amount: -amount, label: "Practice withdrawal", kind: "withdrawal", at });
}

export function transfer(
  bank: Bank,
  form: { from: string; to: string; amount: number; note: string },
  at: string,
): Result {
  const sender = findCustomer(bank, form.from);
  const recipient = findCustomer(bank, form.to);
  if (!sender || !recipient) return fail("Choose a demo customer to send to.");
  if (sender.id === recipient.id) return fail("Choose someone other than yourself.");
  if (recipient.status !== "active") return fail(`${recipient.name}'s account cannot receive right now.`);
  const note = form.note.trim() ? ` · ${form.note.trim()}` : "";
  const sent = move(bank, sender.id, { amount: -form.amount, label: `To ${recipient.name}${note}`, kind: "transfer", at });
  if (!sent.ok) return sent;
  return move(sent.bank, recipient.id, { amount: form.amount, label: `From ${sender.name}${note}`, kind: "transfer", at }, false);
}

export function payBill(
  bank: Bank,
  form: { customerId: string; billId: string; reference: string; amount: number },
  at: string,
): Result {
  const bill = bank.content.bills.find((item) => item.id === form.billId && item.enabled);
  if (!bill) return fail("That bill category is not available.");
  const reference = form.reference.trim();
  if (!reference) return fail("Enter a made-up reference.");
  return move(bank, form.customerId, { amount: -form.amount, label: `${bill.name} · ${reference}`, kind: "bill", at });
}

export function unitsHeld(bank: Bank, customerId: string, assetId: string): number {
  return bank.holdings.find((h) => h.customerId === customerId && h.assetId === assetId)?.units ?? 0;
}

/** Buy or sell a simulated asset. `amount` is the value in hundredths of a demo credit. */
export function trade(
  bank: Bank,
  form: { customerId: string; assetId: string; side: "buy" | "sell"; amount: number },
  at: string,
): Result {
  const asset = findAsset(form.assetId);
  if (!asset) return fail("Choose an asset.");
  const held = unitsHeld(bank, form.customerId, asset.id);
  const units = form.amount / 100 / asset.price;
  if (form.side === "sell" && units > held * 1.000001) return fail(`You do not hold that much ${asset.symbol}.`);
  const sign = form.side === "buy" ? -1 : 1;
  const moved = move(bank, form.customerId, {
    amount: sign * form.amount,
    label: `${form.side === "buy" ? "Bought" : "Sold"} ${asset.symbol} (simulated)`,
    kind: "trade",
    at,
  });
  if (!moved.ok) return moved;
  const nextUnits = form.side === "buy" ? held + units : Math.max(0, held - units);
  const others = moved.bank.holdings.filter((h) => !(h.customerId === form.customerId && h.assetId === asset.id));
  return done({ ...moved.bank, holdings: [...others, { customerId: form.customerId, assetId: asset.id, units: nextUnits }] });
}

export function addGoal(bank: Bank, customerId: string, rawName: string, target: number): Result {
  const name = rawName.trim();
  if (!name) return fail("Give the goal a name.");
  if (!Number.isInteger(target) || target <= 0) return fail("Enter a target above zero.");
  const goal = { id: `G${bank.serial}`, customerId, name, target, saved: 0 };
  return done({ ...bank, goals: [...bank.goals, goal], serial: bank.serial + 1 });
}

/** Positive puts credits into the goal, negative takes them back out. */
export function moveToGoal(bank: Bank, goalId: string, amount: number, at: string): Result {
  const goal = bank.goals.find((item) => item.id === goalId);
  if (!goal) return fail("That goal no longer exists.");
  if (goal.saved + amount < 0) return fail("That goal does not hold that much.");
  const label = amount > 0 ? `Saved to ${goal.name}` : `Taken from ${goal.name}`;
  const moved = move(bank, goal.customerId, { amount: -amount, label, kind: "savings", at }, false);
  if (!moved.ok) return moved;
  return done({
    ...moved.bank,
    goals: moved.bank.goals.map((g) => (g.id === goalId ? { ...g, saved: g.saved + amount } : g)),
  });
}

export function updateProfile(bank: Bank, id: string, rawName: string, country: string): Result {
  const name = rawName.trim();
  const problem = checkName(name);
  if (problem) return fail(problem);
  return done(patchCustomer(bank, id, { name, country }));
}

export function requestCard(bank: Bank, id: string, card: CardId): Result {
  const customer = findCustomer(bank, id);
  if (!customer || customer.status !== "active") return fail("Cards are available once the account is approved.");
  const design = bank.content.cards.find((item) => item.id === card);
  if (!design?.enabled) return fail("That card design is not available.");
  if (!canUseCard(customer.plan, card)) return fail("Your account type is not eligible for that card.");
  return done(patchCustomer(bank, id, { card, cardFrozen: false }));
}

export function openTicket(bank: Bank, customerId: string, subject: string, message: string, at: string): Result {
  if (!subject.trim() || !message.trim()) return fail("Add a subject and a message.");
  const ticket = { id: `T${bank.serial}`, customerId, subject: subject.trim(), message: message.trim(), reply: "", open: true, at };
  return done({ ...bank, tickets: [ticket, ...bank.tickets], serial: bank.serial + 1 });
}

/** Turns "1,250.5" into 125050. Returns null for anything that is not a positive amount. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replaceAll(",", "").trim();
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(Number(cleaned) * 100);
  return cents > 0 ? cents : null;
}

const creditFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatCredits(cents: number): string {
  return `${cents < 0 ? "−" : ""}¤${creditFormat.format(Math.abs(cents) / 100)}`;
}

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export function formatDay(iso: string): string {
  return dayFormat.format(new Date(iso));
}
