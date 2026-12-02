import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import {
  initializeIAP,
  terminateIAP,
  registerPurchaseListeners,
  purchaseSubscription,
  restorePurchases as iapRestorePurchases,
  checkSubscriptionStatus,
  PRODUCT_IDS,
  type ProductId,
  type SubscriptionStatus,
} from "@/lib/iap";

const PREMIUM_STORAGE_KEY = "@shiva_premium_status";

// Preview override. Must stay false for TestFlight and App Store builds.
const FORCE_PREMIUM_PREVIEW = false;

export type PremiumTier = "monthly" | "annual" | null;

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
  restorePurchases: async () => false,
});

function productIdToTier(productId: ProductId | null): PremiumTier {
  if (productId === PRODUCT_IDS.monthly) return "monthly";
  if (productId === PRODUCT_IDS.annual) return "annual";
  return null;
}

export function PremiumProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<PremiumStatus>(DEFAULT_STATUS);
  const [loading, setLoading] = useState(true);

  const applySubscriptionStatus = useCallback(
    async (sub: SubscriptionStatus) => {
      const newStatus: PremiumStatus = {
        isPremium: sub.isPremium,
        tier: productIdToTier(sub.productId),
        purchaseDate: new Date().toISOString(),
        expiryDate: sub.expirationDate?.toISOString() ?? null,
      };
      setStatus(newStatus);
      try {
        await AsyncStorage.setItem(
          PREMIUM_STORAGE_KEY,
          JSON.stringify(newStatus)
        );
      } catch {
        // storage write failure is non-critical
      }
    },
    []
  );

  useEffect(() => {
    let cleanupListeners: (() => void) | undefined;

    async function bootstrap() {
      // 1. Restore cached status for instant UI
      try {
        const data = await AsyncStorage.getItem(PREMIUM_STORAGE_KEY);
        if (data) {
          const parsed: PremiumStatus = JSON.parse(data);
          if (parsed.isPremium) {
            const expired =
              parsed.expiryDate && new Date(parsed.expiryDate) <= new Date();
            if (!expired) setStatus(parsed);
          }
        }
      } catch {
        // ignore
      }

      // 2. Connect to StoreKit
      const connected = await initializeIAP();
      if (!connected) {
        setLoading(false);
        return;
      }

      // 3. Register listeners — handles purchase completions and interruptions
      cleanupListeners = registerPurchaseListeners(
        (sub) => applySubscriptionStatus(sub),
        () => {} // errors surfaced per-action in screens
      );

      // 4. Check current subscription state from StoreKit receipt cache
      try {
        const sub = await checkSubscriptionStatus();
        if (sub.isPremium) {
          await applySubscriptionStatus(sub);
        }
      } catch {
        // StoreKit check is best-effort
      }

      setLoading(false);
    }

    bootstrap();

    return () => {
      cleanupListeners?.();
      terminateIAP();
    };
  }, [applySubscriptionStatus]);

  const purchaseMonthly = useCallback(async (): Promise<boolean> => {
    const result = await purchaseSubscription(PRODUCT_IDS.monthly);
    // Success is handled by the purchaseUpdatedListener registered above
    if (!result.success && !result.cancelled && result.message) {
      Alert.alert("Purchase", result.message);
    }
    return result.success;
  }, []);

  const purchaseAnnual = useCallback(async (): Promise<boolean> => {
    const result = await purchaseSubscription(PRODUCT_IDS.annual);
    if (!result.success && !result.cancelled && result.message) {
      Alert.alert("Purchase", result.message);
    }
    return result.success;
  }, []);

  const restorePurchases = useCallback(async (): Promise<boolean> => {
    const sub = await iapRestorePurchases();
    if (sub.isPremium) {
      await applySubscriptionStatus(sub);
      return true;
    }
    return false;
  }, [applySubscriptionStatus]);

  return (
    <PremiumContext.Provider
      value={{
        isPremium: FORCE_PREMIUM_PREVIEW ? true : status.isPremium,
        tier: FORCE_PREMIUM_PREVIEW ? status.tier ?? "annual" : status.tier,
        loading,
        purchaseMonthly,
        purchaseAnnual,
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
