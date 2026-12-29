import { describe, expect, it } from "vitest";

import { adjustBalance, setStatus } from "@/lib/demo-admin";
import { canUseCard, openApplication, seedBank, transfer, withdraw } from "@/lib/demo-bank";

const at = "2026-12-29T12:00:00Z";
const total = (bank: ReturnType<typeof seedBank>) =>
  bank.customers.reduce((sum, customer) => sum + customer.balance, 0);

describe("fictional balances", () => {
  it("moves credits between demo customers without creating or losing any", () => {
    const bank = seedBank();
    const result = transfer(bank, { from: "DD-0001", to: "DD-0002", amount: 5000, note: "" }, at);
    expect(result.ok && total(result.bank)).toBe(total(bank));
  });

  it("never lets a demo balance go below zero", () => {
    expect(withdraw(seedBank(), "DD-0004", 311_891, at).ok).toBe(false);
    expect(adjustBalance(seedBank(), { id: "DD-0004", amount: -311_891, reason: "" }, at).ok).toBe(false);
  });
});

describe("account rules", () => {
  it("opens the dashboard's money actions only after approval", () => {
    const applied = openApplication(seedBank(), { name: "Sam Sample", country: "Canada", plan: "everyday" }, at);
    if (!applied.ok) throw new Error(applied.error);
    expect(withdraw(applied.bank, "DD-0006", 100, at).ok).toBe(false);
    const approved = setStatus(applied.bank, "DD-0006", "active", at);
    expect(approved.ok && withdraw(approved.bank, "DD-0006", 100, at).ok).toBe(true);
  });

  it("enforces the account limit and card eligibility", () => {
    expect(withdraw(seedBank(), "DD-0004", 250_001, at).ok).toBe(false);
    expect(canUseCard("everyday", "black")).toBe(false);
    expect(canUseCard("elite", "elite")).toBe(true);
  });

  it("requires authorisation for admin actions and records them", () => {
    const bank = seedBank();
    const viewer = { ...bank, settings: { ...bank.settings, actingStaffId: "A4" } };
    expect(setStatus(viewer, "DD-0004", "suspended", at).ok).toBe(false);
    const done = setStatus(bank, "DD-0004", "suspended", at);
    expect(done.ok && done.bank.audit).toHaveLength(1);
  });
});
