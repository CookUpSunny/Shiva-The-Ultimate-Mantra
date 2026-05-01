// client/lib/iap.ts
// Apple In-App Purchase service via expo-iap (StoreKit 2)
// Transactions are sent to the backend before being acknowledged.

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
  getReceiptIOS,
  ErrorCode,
  type Product,
  type ProductSubscription,
  type Purchase,
  type PurchaseIOS,
  type PurchaseError,
} from "expo-iap";
import { Platform } from "react-native";
import { apiRequest } from "@/lib/query-client";

// ── Product IDs — must match App Store Connect exactly ───────────────────────
export const PRODUCT_IDS = {
  monthly: "shiva_premium_monthly",
  annual: "shiva_premium_annual",
} as const;

export type ProductId = (typeof PRODUCT_IDS)[keyof typeof PRODUCT_IDS];

// ── Public types ─────────────────────────────────────────────────────────────
export interface IAPProduct {
  productId: ProductId;
  localizedPrice: string;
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
export async function getSubscriptionProducts(): Promise<IAPProduct[]> {
  const skus = Object.values(PRODUCT_IDS);
  const results = await fetchProducts({ skus, type: "subs" });

  if (!results) return [];

  const ORDER: ProductId[] = [PRODUCT_IDS.monthly, PRODUCT_IDS.annual];

  return ORDER.reduce<IAPProduct[]>((acc, id) => {
    const item = results.find(
      (p): p is ProductSubscription => "productId" in p && p.productId === id
    );
    if (!item) return acc;

    const localizedPrice =
      ("localizedPrice" in item && item.localizedPrice) ? item.localizedPrice :
      ("price" in item && item.price != null) ? String(item.price) : "";

    return [
      ...acc,
      {
        productId: item.productId as ProductId,
        localizedPrice,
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

// ── Server validation ─────────────────────────────────────────────────────────
// Sends the transaction identifiers to the backend for server-side validation.
// The backend verifies the purchase and returns the subscription expiration date.
// TODO (production): Upgrade backend to full Apple StoreKit 2 JWS verification
// using @apple/app-store-server-library with your App-Specific Shared Secret.
export async function validateReceipt(
  purchase: Purchase
): Promise<ValidationResult> {
  const productId = purchase.productId ?? "";
  const transactionId =
    "transactionId" in purchase ? purchase.transactionId : "";
  const originalTransactionId =
    "originalTransactionIdentifierIOS" in purchase
      ? (purchase as PurchaseIOS).originalTransactionIdentifierIOS ?? ""
      : "";

  // iOS: also send the App Store receipt for additional server-side validation
  let receiptData: string | null = null;
  if (Platform.OS === "ios") {
    try {
      receiptData = await getReceiptIOS();
    } catch {
      // receipt unavailable — proceed without it
    }
  }

  try {
    const res = await apiRequest("POST", "/api/iap/validate", {
      transactionId,
      originalTransactionId,
      productId,
      receiptData,
    });

    if (!res.ok) {
      return { isValid: false, expirationDate: "", productId };
    }

    return (await res.json()) as ValidationResult;
  } catch {
    return { isValid: false, expirationDate: "", productId };
  }
}

// ── Restore purchases ─────────────────────────────────────────────────────────
export async function restorePurchases(): Promise<SubscriptionStatus> {
  if (Platform.OS === "web") {
    return { isPremium: false, expirationDate: null, productId: null };
  }
  try {
    const purchases = await getAvailablePurchases();
    const productIdValues = Object.values(PRODUCT_IDS) as string[];
    const ours = purchases
      .filter((p) => productIdValues.includes(p.productId ?? ""))
      .sort((a, b) => (b.transactionDate ?? 0) - (a.transactionDate ?? 0));

    if (ours.length === 0) {
      return { isPremium: false, expirationDate: null, productId: null };
    }

    const latest = ours[0];
    const validated = await validateReceipt(latest);

    if (!validated.isValid) {
      return { isPremium: false, expirationDate: null, productId: null };
    }

    return {
      isPremium: true,
      expirationDate: validated.expirationDate
        ? new Date(validated.expirationDate)
        : null,
      productId: validated.productId as ProductId,
    };
  } catch {
    return { isPremium: false, expirationDate: null, productId: null };
  }
}

// ── Subscription status ───────────────────────────────────────────────────────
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

    const latest = active.sort(
      (a, b) => (b.transactionDate ?? 0) - (a.transactionDate ?? 0)
    )[0];

    return {
      isPremium: true,
      expirationDate:
        latest.expirationDateIOS != null
          ? new Date(latest.expirationDateIOS)
          : null,
      productId: (latest.productId ?? latest.currentPlanId ?? null) as ProductId | null,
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
