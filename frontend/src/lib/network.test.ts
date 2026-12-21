import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SECONDS_PER_LEDGER, parseSecondsPerLedger } from "./network";

describe("parseSecondsPerLedger", () => {
  it("keeps valid positive overrides", () => {
    expect(parseSecondsPerLedger("6")).toBe(6);
    expect(parseSecondsPerLedger("5.5")).toBe(5.5);
    expect(parseSecondsPerLedger(" 7 ")).toBe(7);
  });

  it("rejects zero", () => {
    expect(parseSecondsPerLedger("0")).toBe(DEFAULT_SECONDS_PER_LEDGER);
    expect(parseSecondsPerLedger("-0")).toBe(DEFAULT_SECONDS_PER_LEDGER);
  });

  it("rejects negative values", () => {
    expect(parseSecondsPerLedger("-5")).toBe(DEFAULT_SECONDS_PER_LEDGER);
    expect(parseSecondsPerLedger("-0.1")).toBe(DEFAULT_SECONDS_PER_LEDGER);
  });

  it("rejects malformed and non-finite values", () => {
    for (const raw of ["abc", "5s", "NaN", "Infinity", "-Infinity", "1e400"]) {
      expect(parseSecondsPerLedger(raw)).toBe(DEFAULT_SECONDS_PER_LEDGER);
    }
  });

  it("falls back when the override is missing or blank", () => {
    expect(parseSecondsPerLedger(undefined)).toBe(DEFAULT_SECONDS_PER_LEDGER);
    expect(parseSecondsPerLedger(null)).toBe(DEFAULT_SECONDS_PER_LEDGER);
    expect(parseSecondsPerLedger("")).toBe(DEFAULT_SECONDS_PER_LEDGER);
    expect(parseSecondsPerLedger("   ")).toBe(DEFAULT_SECONDS_PER_LEDGER);
  });
});

describe("SECONDS_PER_LEDGER", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("ignores a negative NEXT_PUBLIC_SECONDS_PER_LEDGER", async () => {
    vi.stubEnv("NEXT_PUBLIC_SECONDS_PER_LEDGER", "-5");
    vi.resetModules();
    const { SECONDS_PER_LEDGER } = await import("./network");
    expect(SECONDS_PER_LEDGER).toBe(DEFAULT_SECONDS_PER_LEDGER);
  });

  it("uses a valid NEXT_PUBLIC_SECONDS_PER_LEDGER", async () => {
    vi.stubEnv("NEXT_PUBLIC_SECONDS_PER_LEDGER", "6");
    vi.resetModules();
    const { SECONDS_PER_LEDGER } = await import("./network");
    expect(SECONDS_PER_LEDGER).toBe(6);
  });
});
