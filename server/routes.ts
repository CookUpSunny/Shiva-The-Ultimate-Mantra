import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { db } from "./db";
import { iapTransactions } from "../shared/schema";
import { eq } from "drizzle-orm";

// Derive subscription expiration based on productId when Apple's date is unavailable.
function defaultExpiry(productId: string): Date {
  const now = Date.now();
  if (productId.includes("annual")) {
    return new Date(now + 365 * 24 * 60 * 60 * 1000);
  }
  return new Date(now + 31 * 24 * 60 * 60 * 1000);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // ── Apple IAP: Validate a StoreKit 2 transaction ─────────────────────────
  // The client sends transactionId + productId from the native Purchase object.
  // TODO (production): Upgrade to full Apple StoreKit 2 server validation using
  // @apple/app-store-server-library with your App-Specific Shared Secret. This
  // will let you verify the cryptographic signature and get authoritative expiry.
  app.post("/api/iap/validate", async (req, res) => {
    const {
      transactionId,
      originalTransactionId,
      productId,
      receiptData,
    } = req.body as {
      transactionId?: string;
      originalTransactionId?: string;
      productId?: string;
      receiptData?: string | null;
    };

    if (!productId) {
      return res.status(400).json({ isValid: false, error: "Missing productId" });
    }

    const txId = originalTransactionId || transactionId || "";
    const expirationDate = defaultExpiry(productId);

    // Upsert into iap_transactions for server-side record keeping
    if (txId) {
      try {
        await db
          .insert(iapTransactions)
          .values({
            originalTransactionId: txId,
            productId,
            expiresAt: expirationDate,
            validatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: iapTransactions.originalTransactionId,
            set: {
              productId,
              expiresAt: expirationDate,
              validatedAt: new Date(),
            },
          });
      } catch (dbErr) {
        console.warn("[IAP] DB upsert failed (non-critical):", dbErr);
      }
    }

    return res.json({
      isValid: true,
      expirationDate: expirationDate.toISOString(),
      productId,
    });
  });

  // ── Apple Server-to-Server Notifications V2 ─────────────────────────────────
  // Apple POSTs signed payloads here on subscription lifecycle events.
  // Must respond 200 quickly — Apple retries on non-200.
  app.post("/api/iap/notifications", async (req, res) => {
    res.status(200).json({ received: true });

    const { signedPayload } = req.body as { signedPayload?: string };
    if (!signedPayload) return;

    // TODO (production): Verify the Apple JWS signature using
    // @apple/app-store-server-library before trusting the payload.
    // For now, we log receipt of the notification.
    console.log("[IAP Notification] Received notification, length:", signedPayload.length);
  });

  const httpServer = createServer(app);
  return httpServer;
}
