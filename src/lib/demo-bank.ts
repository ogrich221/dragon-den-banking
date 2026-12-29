import { z } from "zod";

/** Every amount is a whole number of hundredths of a fictional "demo credit" (¤). */
export const STARTING_CREDITS = 250_000;
export const MAX_ADJUSTMENT = 100_000_000;

export const NOTE_DESIGNS = ["verdant", "violet", "ochre"] as const;
export type NoteDesign = (typeof NOTE_DESIGNS)[number];

const customerSchema = z.object({
  id: z.string(),
  name: z.string(),
  balance: z.number().int().nonnegative(),
  status: z.enum(["active", "frozen"]),
  design: z.enum(NOTE_DESIGNS),
});
const entrySchema = z.object({
  id: z.string(),
  customerId: z.string(),
  amount: z.number().int(),
  label: z.string(),
  at: z.string(),
});
export const bankSchema = z.object({
  customers: z.array(customerSchema),
  entries: z.array(entrySchema),
  currentId: z.string().nullable(),
  serial: z.number().int(),
});

export type Customer = z.infer<typeof customerSchema>;
export type Entry = z.infer<typeof entrySchema>;
export type Bank = z.infer<typeof bankSchema>;
export type Result = { ok: true; bank: Bank } | { ok: false; error: string };

const fail = (error: string): Result => ({ ok: false, error });

export function accountId(serial: number): string {
  return `DD-${String(serial).padStart(4, "0")}`;
}

export function seedBank(): Bank {
  return {
    customers: [
      { id: "DD-0001", name: "Pip Marlowe", balance: 482_050, status: "active", design: "verdant" },
      { id: "DD-0002", name: "Juniper Vale", balance: 1_265_000, status: "active", design: "violet" },
      { id: "DD-0003", name: "Otto Fennel", balance: 73_425, status: "frozen", design: "ochre" },
      { id: "DD-0004", name: "Nia Larkspur", balance: 311_890, status: "active", design: "verdant" },
    ],
    entries: [
      entry("S6", "DD-0001", -4_200, "Imaginary bakery", "2026-12-28T09:10:00Z"),
      entry("S5", "DD-0002", 250_000, "Pretend payday", "2026-12-27T08:00:00Z"),
      entry("S4", "DD-0001", -12_500, "Make-believe rail pass", "2026-12-22T17:45:00Z"),
      entry("S3", "DD-0004", -8_110, "Invented book shop", "2026-12-19T13:20:00Z"),
      entry("S2", "DD-0001", 180_000, "Pretend payday", "2026-12-15T08:00:00Z"),
      entry("S1", "DD-0003", -26_575, "Fictional hardware store", "2026-12-11T11:05:00Z"),
    ],
    currentId: null,
    serial: 5,
  };
}

function entry(id: string, customerId: string, amount: number, label: string, at: string): Entry {
  return { id, customerId, amount, label, at };
}

function findCustomer(bank: Bank, id: string): Customer | undefined {
  return bank.customers.find((customer) => customer.id === id);
}

function patchCustomer(bank: Bank, id: string, patch: Partial<Customer>): Customer[] {
  return bank.customers.map((customer) =>
    customer.id === id ? { ...customer, ...patch } : customer,
  );
}

function checkName(name: string): string | null {
  if (name.length < 2 || name.length > 32) return "Use a made-up name of 2 to 32 characters.";
  if (!/^[\p{L}][\p{L} .'-]*$/u.test(name)) return "Use letters only. No numbers or email addresses.";
  return null;
}

export function openAccount(bank: Bank, rawName: string, design: NoteDesign, at: string): Result {
  const name = rawName.trim();
  const problem = checkName(name);
  if (problem) return fail(problem);
  const id = accountId(bank.serial);
  return {
    ok: true,
    bank: {
      customers: [
        ...bank.customers,
        { id, name, design, balance: STARTING_CREDITS, status: "active" },
      ],
      entries: [
        entry(`E${bank.serial}`, id, STARTING_CREDITS, "Welcome demo credits", at),
        ...bank.entries,
      ],
      currentId: id,
      serial: bank.serial + 1,
    },
  };
}

export function updateProfile(
  bank: Bank,
  id: string,
  rawName: string,
  design: NoteDesign,
): Result {
  const name = rawName.trim();
  const problem = checkName(name);
  if (problem) return fail(problem);
  return { ok: true, bank: { ...bank, customers: patchCustomer(bank, id, { name, design }) } };
}

export function signInAs(bank: Bank, id: string | null): Bank {
  return { ...bank, currentId: id };
}

export function setStatus(bank: Bank, id: string, status: Customer["status"]): Bank {
  return { ...bank, customers: patchCustomer(bank, id, { status }) };
}

export function sendCredits(
  bank: Bank,
  transfer: { from: string; to: string; amount: number; note: string },
  at: string,
): Result {
  const sender = findCustomer(bank, transfer.from);
  const recipient = findCustomer(bank, transfer.to);
  if (!sender || !recipient) return fail("Choose a demo customer to send to.");
  if (sender.id === recipient.id) return fail("Choose someone other than yourself.");
  if (sender.status === "frozen") return fail("This account is frozen. The demo admin can unfreeze it.");
  if (recipient.status === "frozen") return fail(`${recipient.name}'s account is frozen.`);
  if (!Number.isInteger(transfer.amount) || transfer.amount <= 0) return fail("Enter an amount above zero.");
  if (transfer.amount > sender.balance) return fail("That is more than the demo balance.");

  const note = transfer.note.trim();
  const suffix = note ? ` · ${note}` : "";
  const debited = patchCustomer(bank, sender.id, { balance: sender.balance - transfer.amount });
  const customers = patchCustomer({ ...bank, customers: debited }, recipient.id, {
    balance: recipient.balance + transfer.amount,
  });
  return {
    ok: true,
    bank: {
      ...bank,
      customers,
      entries: [
        entry(`E${bank.serial}a`, sender.id, -transfer.amount, `To ${recipient.name}${suffix}`, at),
        entry(`E${bank.serial}b`, recipient.id, transfer.amount, `From ${sender.name}${suffix}`, at),
        ...bank.entries,
      ],
      serial: bank.serial + 1,
    },
  };
}

/** Demo admin only: add (positive) or remove (negative) fictional credits. */
export function adjustBalance(
  bank: Bank,
  change: { id: string; amount: number; reason: string },
  at: string,
): Result {
  const customer = findCustomer(bank, change.id);
  if (!customer) return fail("That demo customer no longer exists.");
  if (!Number.isInteger(change.amount) || change.amount === 0) return fail("Enter an amount above zero.");
  if (Math.abs(change.amount) > MAX_ADJUSTMENT) return fail("Keep each change to ¤1,000,000 or less.");
  const balance = customer.balance + change.amount;
  if (balance < 0) return fail("A demo balance cannot go below zero.");
  const reason = change.reason.trim() || "Demo admin adjustment";
  return {
    ok: true,
    bank: {
      ...bank,
      customers: patchCustomer(bank, customer.id, { balance }),
      entries: [entry(`E${bank.serial}`, customer.id, change.amount, reason, at), ...bank.entries],
      serial: bank.serial + 1,
    },
  };
}

/** Turns "1,250.5" into 125050. Returns null for anything that is not a positive amount. */
export function parseAmount(text: string): number | null {
  const cleaned = text.replaceAll(",", "").trim();
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(cleaned)) return null;
  const cents = Math.round(Number(cleaned) * 100);
  return cents > 0 ? cents : null;
}

const creditFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCredits(cents: number): string {
  return `${cents < 0 ? "−" : ""}¤${creditFormat.format(Math.abs(cents) / 100)}`;
}

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

export function formatDay(iso: string): string {
  return dayFormat.format(new Date(iso));
}
