"use client";

import { useCurrency } from "./CurrencyContext";

export function PriceBadge({ usd, bdt }: { usd: number; bdt?: number }) {
  const { formatPrice } = useCurrency();
  return <span>From {formatPrice(usd, bdt)}</span>;
}
