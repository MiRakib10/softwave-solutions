"use client";

import { createContext, useContext, useState } from "react";
import type { Currency } from "@/lib/db/constants";

interface CurrencyCtx {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (usd: number, bdt?: number) => string;
}

const CurrencyContext = createContext<CurrencyCtx>({
  currency: "USD",
  setCurrency: () => {},
  formatPrice: (usd) => `$${usd.toLocaleString("en-US")}`,
});

export function CurrencyProvider({
  children,
  bdtPerUsdRate = 120,
}: {
  children: React.ReactNode;
  bdtPerUsdRate?: number;
}) {
  const [currency, setCurrency] = useState<Currency>("USD");

  const formatPrice = (usd: number, bdt?: number) => {
    if (currency === "BDT") {
      const val = bdt ?? Math.round(usd * bdtPerUsdRate);
      return `৳${val.toLocaleString("en-US")}`;
    }
    return `$${usd.toLocaleString("en-US")}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
