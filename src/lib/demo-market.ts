/** Simulated prices in demo credits. They are generated from a formula and are not market data. */
export type Asset = {
  id: string;
  symbol: string;
  name: string;
  kind: "Crypto" | "Stock" | "Metal" | "Forex";
  price: number;
  /** Simulated change over the period, as a percentage. */
  drift: number;
};

export const ASSETS: readonly Asset[] = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", kind: "Crypto", price: 59_639, drift: -1.4 },
  { id: "eth", symbol: "ETH", name: "Ethereum", kind: "Crypto", price: 1666.25, drift: -2.1 },
  { id: "sol", symbol: "SOL", name: "Solana", kind: "Crypto", price: 72.28, drift: 1.2 },
  { id: "xau", symbol: "XAU", name: "Gold", kind: "Metal", price: 2418.6, drift: 1.84 },
  { id: "xag", symbol: "XAG", name: "Silver", kind: "Metal", price: 28.92, drift: 0.9 },
  { id: "orch", symbol: "ORCH", name: "Orchard Devices (made-up stock)", kind: "Stock", price: 214.3, drift: 2.6 },
  { id: "nwnd", symbol: "NWND", name: "Northwind Foods (made-up stock)", kind: "Stock", price: 48.75, drift: -0.7 },
  { id: "eur", symbol: "EUR", name: "Euro / US dollar", kind: "Forex", price: 1.08, drift: 0.3 },
  { id: "gbp", symbol: "GBP", name: "Pound / US dollar", kind: "Forex", price: 1.27, drift: -0.2 },
];

export const RANGES = { "1H": 12, "1D": 24, "1W": 40, "1M": 60 } as const;
export type Range = keyof typeof RANGES;

export function findAsset(id: string): Asset | undefined {
  return ASSETS.find((asset) => asset.id === id);
}

/** A repeatable wiggly line that ends on the asset's current simulated price. */
export function priceSeries(asset: Asset, range: Range = "1D"): number[] {
  const count = RANGES[range];
  const seed = asset.price % 7 + count / 10;
  return Array.from({ length: count }, (_, index) => {
    const left = (count - 1 - index) / (count - 1);
    const wobble = Math.sin(index * 0.9 + seed) * 0.006 + Math.sin(index * 0.31 + seed * 3) * 0.009;
    return asset.price * (1 - (asset.drift / 100) * left + wobble * Math.min(1, left * 4));
  });
}

export function savingsFutureValue(start: number, monthly: number, yearlyRate: number, years: number): number {
  const months = years * 12;
  const r = yearlyRate / 100 / 12;
  if (r === 0) return start + monthly * months;
  const growth = (1 + r) ** months;
  return start * growth + monthly * ((growth - 1) / r) * (1 + r);
}

export function loanPayment(amount: number, yearlyRate: number, months: number): number {
  const r = yearlyRate / 100 / 12;
  if (r === 0) return amount / months;
  return (amount * r) / (1 - (1 + r) ** -months);
}
