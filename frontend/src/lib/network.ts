export const DEFAULT_SECONDS_PER_LEDGER = 5;

/**
 * Parses a seconds-per-ledger override. Only finite numbers greater than zero are
 * accepted; anything else (empty, malformed, zero, negative, Infinity) falls back to
 * DEFAULT_SECONDS_PER_LEDGER so date estimates and poll intervals stay sane.
 */
export function parseSecondsPerLedger(raw: string | undefined | null): number {
  if (raw === undefined || raw === null || raw.trim() === "") {
    return DEFAULT_SECONDS_PER_LEDGER;
  }
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_SECONDS_PER_LEDGER;
}

export const SECONDS_PER_LEDGER = parseSecondsPerLedger(
  typeof process !== "undefined" ? process.env?.NEXT_PUBLIC_SECONDS_PER_LEDGER : undefined,
);

export const NETWORK_PASSPHRASE =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE) ||
  "Test SDF Network ; September 2015";

export const STELLAR_RPC_URL =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_STELLAR_RPC_URL) ||
  "https://soroban-testnet.stellar.org";

export const VAULT_CONTRACT_ID =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_VAULT_CONTRACT_ID) || "";

export const STREAM_CONTRACT_ID =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_STREAM_CONTRACT_ID) || "";

export const DCA_CONTRACT_ID =
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_DCA_CONTRACT_ID) || "";
