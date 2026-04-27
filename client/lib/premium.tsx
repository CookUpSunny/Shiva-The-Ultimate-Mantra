import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest } from "@/lib/query-client";
import { useStripePayment } from "@/lib/stripe-provider";

const PREMIUM_STORAGE_KEY = "@shiva_premium_status";

export type PremiumTier = "monthly" | "annual" | "lifetime" | null;

export interface PremiumStatus {
  isPremium: boolean;
  tier: PremiumTier;
  purchaseDate: string | null;
  expiryDate: string | null;
}

interface PremiumContextType {
  isPremium: boolean;
  tier: PremiumTier;
  loading: boolean;
  purchaseMonthly: () => Promise<boolean>;
  purchaseAnnual: () => Promise<boolean>;
  purchaseLifetime: () => Promise<boolean>;
  restorePurchases: () => Promise<boolean>;
}

const DEFAULT_STATUS: PremiumStatus = {
  isPremium: false,
  tier: null,
  purchaseDate: null,
  expiryDate: null,
};

const PremiumContext = createContext<PremiumContextType>({
  isPremium: false,
  tier: null,
  loading: true,
  purchaseMonthly: async () => false,
  purchaseAnnual: async () => false,
  purchaseLifetime: async () => false,
  restorePurchases: async () => false,
});

export const PREMIUM_PRICES = {
  monthly: { amount: 4.99, label: "$4.99/mo", description: "Monthly" },
  annual: { amount: 60, label: "$60/year", description: "Annual", savings: "Save 17%" },
  lifetime: { amount: 200, label: "$200 once", description: "Lifetime", savings: "Best Value" },
};

export function PremiumProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<PremiumStatus>(DEFAULT_STATUS);
  const [loading, setLoading] = useState(true);
  const { initPaymentSheet, presentPaymentSheet } = useStripePayment();

  useEffect(() => {
    loadPremiumStatus();
  }, []);

  const loadPremiumStatus = async () => {
    try {
      const data = await AsyncStorage.getItem(PREMIUM_STORAGE_KEY);
      if (data) {
        const parsed: PremiumStatus = JSON.parse(data);
        if (parsed.tier === "lifetime") {
          setStatus(parsed);
        } else if (parsed.expiryDate) {
          const expiry = new Date(parsed.expiryDate);
          if (expiry > new Date()) {
            setStatus(parsed);
          } else {
            await AsyncStorage.removeItem(PREMIUM_STORAGE_KEY);
          }
        }
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const savePremiumStatus = async (newStatus: PremiumStatus) => {
    try {
      await AsyncStorage.setItem(PREMIUM_STORAGE_KEY, JSON.stringify(newStatus));
      setStatus(newStatus);
    } catch {
    }
  };

  const purchase = useCallback(async (tier: PremiumTier): Promise<boolean> => {
    if (!tier) return false;
    const price = PREMIUM_PRICES[tier];
    try {
      const res = await apiRequest("POST", "/api/subscribe", {
        amount: price.amount,
        tier,
      });
      const { clientSecret } = await res.json();

      const { error: initError } = await initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        merchantDisplayName: "Shiva Meditation",
        applePay: { merchantCountryCode: "US" },
        googlePay: { merchantCountryCode: "US", testEnv: true },
        style: "alwaysDark",
      });

      if (initError) return false;

      const { error: presentError } = await presentPaymentSheet();
      if (presentError) return false;

      const now = new Date();
      let expiryDate: string | null = null;
      if (tier === "monthly") {
        const expiry = new Date(now);
        expiry.setMonth(expiry.getMonth() + 1);
        expiryDate = expiry.toISOString();
      } else if (tier === "annual") {
        const expiry = new Date(now);
        expiry.setFullYear(expiry.getFullYear() + 1);
        expiryDate = expiry.toISOString();
      }

      const newStatus: PremiumStatus = {
        isPremium: true,
        tier,
        purchaseDate: now.toISOString(),
        expiryDate,
      };
      await savePremiumStatus(newStatus);
      return true;
    } catch {
      return false;
    }
  }, [initPaymentSheet, presentPaymentSheet]);

  const purchaseMonthly = useCallback(() => purchase("monthly"), [purchase]);
  const purchaseAnnual = useCallback(() => purchase("annual"), [purchase]);
  const purchaseLifetime = useCallback(() => purchase("lifetime"), [purchase]);

  const restorePurchases = useCallback(async (): Promise<boolean> => {
    try {
      const data = await AsyncStorage.getItem(PREMIUM_STORAGE_KEY);
      if (data) {
        const parsed: PremiumStatus = JSON.parse(data);
        if (parsed.isPremium) {
          if (parsed.tier === "lifetime") {
            setStatus(parsed);
            return true;
          }
          if (parsed.expiryDate && new Date(parsed.expiryDate) > new Date()) {
            setStatus(parsed);
            return true;
          }
        }
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  return (
    <PremiumContext.Provider
      value={{
        isPremium: status.isPremium,
        tier: status.tier,
        loading,
        purchaseMonthly,
        purchaseAnnual,
        purchaseLifetime,
        restorePurchases,
      }}
    >
      {children}
    </PremiumContext.Provider>
  );
}

export function usePremium() {
  return useContext(PremiumContext);
}
