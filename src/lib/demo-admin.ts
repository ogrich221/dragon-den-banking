import { done, fail, findCustomer, formatCredits, patchCustomer, type Bank, type Customer, type Result, type Role } from "./demo-bank";
import type { Content, PlanId } from "./demo-content";

export type Permission = "customers" | "content" | "support" | "security";

const ALLOWED: Record<Role, readonly Permission[]> = {
  Owner: ["customers", "content", "support", "security"],
  Manager: ["customers", "content", "support"],
  Support: ["support"],
  Viewer: [],
};

export function actingStaff(bank: Bank) {
  return bank.staff.find((member) => member.id === bank.settings.actingStaffId);
}

export function can(bank: Bank, permission: Permission): boolean {
  const member = actingStaff(bank);
  return member !== undefined && ALLOWED[member.role].includes(permission);
}

/** Every admin change goes through here: it checks the role and writes the audit record. */
function adminAction(
  bank: Bank,
  permission: Permission,
  action: string,
  at: string,
  change: (bank: Bank) => Result,
): Result {
  const member = actingStaff(bank);
  if (!member || !can(bank, permission)) return fail(`Your demo role (${member?.role ?? "none"}) cannot do that.`);
  const result = change(bank);
  if (!result.ok) return result;
  const record = { id: `AU${bank.serial}-${bank.audit.length}`, actor: `${member.name} (${member.role})`, action, at };
  return done({ ...result.bank, audit: [record, ...result.bank.audit] });
}

export function setStatus(bank: Bank, id: string, status: Customer["status"], at: string): Result {
  const customer = findCustomer(bank, id);
  if (!customer) return fail("That demo customer no longer exists.");
  return adminAction(bank, "customers", `Set ${customer.name} to ${status}`, at, (current) => {
    const next = patchCustomer(current, id, { status });
    // A first approval adds the fictional welcome credits.
    if (customer.status !== "pending" || status !== "active") return done(next);
    const welcome = { id: `W${current.serial}`, customerId: id, amount: 250_000, label: "Welcome demo credits", kind: "deposit" as const, at, flagged: false };
    const funded = patchCustomer(next, id, { balance: customer.balance + 250_000 });
    return done({ ...funded, entries: [welcome, ...funded.entries], serial: current.serial + 1 });
  });
}

export function editCustomer(
  bank: Bank,
  id: string,
  patch: { name: string; country: string; plan: PlanId },
  at: string,
): Result {
  return adminAction(bank, "customers", `Edited ${id}`, at, (current) =>
    patch.name.trim() ? done(patchCustomer(current, id, { ...patch, name: patch.name.trim() })) : fail("Enter a name."),
  );
}

export function adjustBalance(
  bank: Bank,
  change: { id: string; amount: number; reason: string },
  at: string,
): Result {
  const customer = findCustomer(bank, change.id);
  if (!customer) return fail("That demo customer no longer exists.");
  const action = `Adjusted ${customer.name} by ${formatCredits(change.amount)}`;
  return adminAction(bank, "customers", action, at, (current) => {
    if (!Number.isInteger(change.amount) || change.amount === 0) return fail("Enter an amount above zero.");
    if (Math.abs(change.amount) > 100_000_000) return fail("Keep each change to ¤1,000,000 or less.");
    const balance = customer.balance + change.amount;
    if (balance < 0) return fail("A demo balance cannot go below zero.");
    const entry = {
      id: `J${current.serial}`, customerId: customer.id, amount: change.amount, at, flagged: false,
      label: change.reason.trim() || "Demo admin adjustment", kind: "adjustment" as const,
    };
    const next = patchCustomer(current, customer.id, { balance });
    return done({ ...next, entries: [entry, ...next.entries], serial: current.serial + 1 });
  });
}

export function reviewEntry(bank: Bank, entryId: string, at: string): Result {
  return adminAction(bank, "customers", `Reviewed flagged payment ${entryId}`, at, (current) =>
    done({ ...current, entries: current.entries.map((e) => (e.id === entryId ? { ...e, flagged: false } : e)) }),
  );
}

export function editContent(bank: Bank, what: string, patch: Partial<Content>, at: string): Result {
  return adminAction(bank, "content", what, at, (current) =>
    done({ ...current, content: { ...current.content, ...patch } }),
  );
}

export function answerTicket(bank: Bank, ticketId: string, reply: string, at: string): Result {
  return adminAction(bank, "support", `Answered ticket ${ticketId}`, at, (current) =>
    reply.trim()
      ? done({ ...current, tickets: current.tickets.map((t) => (t.id === ticketId ? { ...t, reply: reply.trim(), open: false } : t)) })
      : fail("Write a reply first."),
  );
}

export function setRole(bank: Bank, staffId: string, role: Role, at: string): Result {
  return adminAction(bank, "security", `Changed role of ${staffId} to ${role}`, at, (current) => {
    const staff = current.staff.map((m) => (m.id === staffId ? { ...m, role } : m));
    if (!staff.some((m) => m.role === "Owner")) return fail("Keep at least one Owner.");
    return done({ ...current, staff });
  });
}

export function setFlagThreshold(bank: Bank, flagThreshold: number, at: string): Result {
  return adminAction(bank, "security", `Set review threshold to ${formatCredits(flagThreshold)}`, at, (current) =>
    done({ ...current, settings: { ...current.settings, flagThreshold } }),
  );
}
