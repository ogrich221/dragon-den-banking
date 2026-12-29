import { describe, expect, it } from "vitest";

import { adjustBalance, openAccount, seedBank, sendCredits } from "@/lib/demo-bank";

const at = "2026-12-29T12:00:00Z";
const total = (bank: ReturnType<typeof seedBank>) =>
  bank.customers.reduce((sum, customer) => sum + customer.balance, 0);

describe("fictional balances", () => {
  it("opens a demo account with fictional welcome credits", () => {
    const result = openAccount(seedBank(), "Sam Sample", "violet", at);
    expect(result.ok && result.bank.customers.at(-1)?.balance).toBe(250_000);
  });

  it("moves credits between demo customers without creating or losing any", () => {
    const bank = seedBank();
    const result = sendCredits(bank, { from: "DD-0001", to: "DD-0002", amount: 5_000, note: "" }, at);
    expect(result.ok && total(result.bank)).toBe(total(bank));
  });

  it("never lets a demo balance go below zero or a frozen account send", () => {
    const bank = seedBank();
    const tooMuch = { from: "DD-0001", to: "DD-0002", amount: 482_051, note: "" };
    const frozen = { from: "DD-0003", to: "DD-0001", amount: 100, note: "" };
    expect(sendCredits(bank, tooMuch, at).ok).toBe(false);
    expect(sendCredits(bank, frozen, at).ok).toBe(false);
    expect(adjustBalance(bank, { id: "DD-0001", amount: -482_051, reason: "" }, at).ok).toBe(false);
  });
});
