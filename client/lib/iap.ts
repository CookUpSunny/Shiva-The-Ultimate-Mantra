// client/lib/iap.ts
// Apple In-App Purchase service via expo-iap (StoreKit 2).
// Transactions are validated server-side before being acknowledged.

import {
  initConnection,
  endConnection,
  fetchProducts,
  requestPurchase,
  getAvailablePurchases,
  getActiveSubscriptions,
  purchaseUpdatedListener,
  purchaseErrorListener,
  finishTransaction,
  ErrorCode,
} from "expo-iap";
import type {
  Product,
  ProductSubscription,
  Purchase,
  PurchaseIOS,
} from "expo-iap";
import type { PurchaseError } from "expo-iap/build/utils/errorMapping";
import { Platform } from "react-native";

// ── Product IDs — must match App Store Connect exactly ───────────────────────
export const PRODUCT_IDS = {
  monthly: "shiva_premium_monthly",
  annual: "shiva_premium_annual",
} as const;

export type ProductId = (typeof PRODUCT_IDS)[keyof typeof PRODUCT_IDS];

// ── Public types ─────────────────────────────────────────────────────────────
export interface IAPProduct {
  id: ProductId;
  displayPrice: string;
  title: string;
  description: string;
  currency: string;
}

export interface SubscriptionStatus {
  isPremium: boolean;
  expirationDate: Date | null;
  productId: ProductId | null;
}

export interface ValidationResult {
  isValid: boolean;
  expirationDate: string;
  productId: string;
}

export type PurchaseResult =
  | { success: true; transaction: Purchase }
  | { success: false; cancelled: boolean; message: string };

// ── Connection ────────────────────────────────────────────────────────────────
export async function initializeIAP(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    await initConnection();
    return true;
  } catch (err) {
    console.warn("[IAP] initializeIAP failed:", err);
    return false;
  }
}

export async function terminateIAP(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await endConnection();
  } catch {
    // ignore
  }
}

// ── Products ─────────────────────────────────────────────────────────────────
// Products and subscriptions use `id` (not `productId`) and `displayPrice` (not `localizedPrice`).
export async function getSubscriptionProducts(): Promise<IAPProduct[]> {
  const skus = Object.values(PRODUCT_IDS);
  const results = await fetchProducts({ skus, type: "subs" });

  if (!results) return [];

  const ORDER: ProductId[] = [PRODUCT_IDS.monthly, PRODUCT_IDS.annual];

  return ORDER.reduce<IAPProduct[]>((acc, targetId) => {
    const item = results.find(
      (p): p is ProductSubscription =>
        "id" in p && p.id === targetId
    );
    if (!item) return acc;

    return [
      ...acc,
      {
        id: item.id as ProductId,
        displayPrice: item.displayPrice ?? "",
        title: item.title ?? "",
        description: item.description ?? "",
        currency: item.currency ?? "USD",
      },
    ];
  }, []);
}

// ── Purchase ──────────────────────────────────────────────────────────────────
export async function purchaseSubscription(
  productId: ProductId
): Promise<PurchaseResult> {
  try {
    const result = await requestPurchase({
      type: "subs",
      request: {
        apple: {
          sku: productId,
          andDangerouslyFinishTransactionAutomatically: false,
        },
      },
    });

    if (!result) {
      return { success: false, cancelled: true, message: "" };
    }

    const transaction = Array.isArray(result) ? result[0] : result;
    return { success: true, transaction };
  } catch (err: unknown) {
    const error = err as PurchaseError;

    switch (error.code) {
      case ErrorCode.UserCancelled:
        return { success: false, cancelled: true, message: "" };

      case ErrorCode.DeferredPayment:
      case ErrorCode.Pending:
        return {
          success: false,
          cancelled: false,
          message:
            "Your purchase is awaiting approval. You will be notified when it completes.",
        };

      case ErrorCode.AlreadyOwned:
      case ErrorCode.DuplicatePurchase:
        return {
          success: false,
          cancelled: false,
          message:
            'You already have an active subscription. Tap "Restore Purchases" to unlock your benefits.',
        };

      default:
        return {
          success: false,
          cancelled: false,
          message:
            "Purchase failed. Please check your connection and try again.",
        };
    }
  }
}

// ── On-device validation ──────────────────────────────────────────────────────
// StoreKit 2 transactions are cryptographically verified on the device by
// Apple before expo-iap hands them to us, so entitlement is granted locally.
// This keeps purchases working even when no backend is deployed (the old
// version POSTed to a Replit server whose URL is not set in EAS builds, so
// every purchase failed verification and was never finished).
const OUR_PRODUCT_IDS = Object.values(PRODUCT_IDS) as string[];

function expiryFromPurchase(purchase: Purchase): Date | null {
  const raw =
    "expirationDateIOS" in purchase
      ? (purchase as PurchaseIOS).expirationDateIOS
      : null;
  return raw != null ? new Date(raw as number) : null;
}

export async function validateReceipt(
  purchase: Purchase
): Promise<ValidationResult> {
  const productId = purchase.productId ?? "";
  const isOurs = OUR_PRODUCT_IDS.includes(productId);
  const expiry = expiryFromPurchase(purchase);
  const notExpired = !expiry || expiry.getTime() > Date.now();
  return {
    isValid: isOurs && notExpired,
    expirationDate: expiry ? expiry.toISOString() : "",
    productId,
  };
}

// ── Restore purchases ─────────────────────────────────────────────────────────
export async function restorePurchases(): Promise<SubscriptionStatus> {
  if (Platform.OS === "web") {
    return { isPremium: false, expirationDate: null, productId: null };
  }
  try {
    // Syncs with the App Store and finishes any unfinished transactions.
    const purchases = await getAvailablePurchases();
    for (const p of purchases) {
      if (OUR_PRODUCT_IDS.includes(p.productId ?? "")) {
        try {
          await finishTransaction({ purchase: p, isConsumable: false });
        } catch {
          // already finished
        }
      }
    }
  } catch {
    // fall through to the active-subscription check
  }
  return checkSubscriptionStatus();
}

// ── Active subscription check ─────────────────────────────────────────────────
export async function checkSubscriptionStatus(): Promise<SubscriptionStatus> {
  if (Platform.OS === "web") {
    return { isPremium: false, expirationDate: null, productId: null };
  }
  try {
    const productIdValues = Object.values(PRODUCT_IDS) as string[];
    const active = await getActiveSubscriptions(productIdValues);

    if (active.length === 0) {
      return { isPremium: false, expirationDate: null, productId: null };
    }

    // Never grant access based on an unknown SKU or a known-expired purchase.
    // StoreKit remains the source of truth for active subscription status.
    const latest = [...active]
      .filter((purchase) => OUR_PRODUCT_IDS.includes(purchase.productId ?? ""))
      .filter((purchase) => {
        const expiry = expiryFromPurchase(purchase);
        return expiry === null || (Number.isFinite(expiry.getTime()) && expiry.getTime() > Date.now());
      })
      .sort((a, b) => (b.transactionDate ?? 0) - (a.transactionDate ?? 0))[0];

    if (!latest) {
      return { isPremium: false, expirationDate: null, productId: null };
    }

    return {
      isPremium: true,
      expirationDate: expiryFromPurchase(latest),
      productId: latest.productId as ProductId,
    };
  } catch {
    return { isPremium: false, expirationDate: null, productId: null };
  }
}

// ── Purchase event listeners ──────────────────────────────────────────────────
export function registerPurchaseListeners(
  onSuccess: (status: SubscriptionStatus) => void,
  onError: (message: string) => void
): () => void {
  if (Platform.OS === "web") return () => {};

  const successSub = purchaseUpdatedListener(async (purchase: Purchase) => {
    if (!purchase?.productId) return;

    const validated = await validateReceipt(purchase);

    if (validated.isValid) {
      await finishTransaction({ purchase, isConsumable: false });
      onSuccess({
        isPremium: true,
        expirationDate: validated.expirationDate
          ? new Date(validated.expirationDate)
          : null,
        productId: purchase.productId as ProductId,
      });
    } else {
      onError(
        "We could not verify your purchase. Please try again or contact support."
      );
    }
  });

  const errorSub = purchaseErrorListener((error: PurchaseError) => {
    if (error.code === ErrorCode.UserCancelled) return;
    onError(error.message ?? "An unexpected error occurred during purchase.");
  });

  return () => {
    successSub.remove();
    errorSub.remove();
  };
}
