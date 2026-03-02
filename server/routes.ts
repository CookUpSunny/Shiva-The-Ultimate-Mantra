import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/stripe/publishable-key", async (_req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error: any) {
      console.error("Error getting publishable key:", error.message);
      res.status(500).json({ error: "Failed to get Stripe configuration" });
    }
  });

  app.post("/api/donate", async (req, res) => {
    try {
      const { amount } = req.body;

      const donationAmount = Math.round(Number(amount) * 100);
      if (!donationAmount || donationAmount < 100) {
        return res.status(400).json({ error: "Minimum donation is $1.00" });
      }

      const stripe = await getUncachableStripeClient();

      const paymentIntent = await stripe.paymentIntents.create({
        amount: donationAmount,
        currency: "usd",
        payment_method_types: ["card"],
        metadata: {
          type: "donation",
          app: "shiva-meditation",
        },
      });

      res.json({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      });
    } catch (error: any) {
      console.error("Error creating payment intent:", error.message);
      res.status(500).json({ error: "Failed to create donation" });
    }
  });

  app.post("/api/subscribe", async (req, res) => {
    try {
      const { amount, tier } = req.body;

      const subscriptionAmount = Math.round(Number(amount) * 100);
      if (!subscriptionAmount || subscriptionAmount < 100) {
        return res.status(400).json({ error: "Invalid amount" });
      }

      const stripe = await getUncachableStripeClient();

      const paymentIntent = await stripe.paymentIntents.create({
        amount: subscriptionAmount,
        currency: "usd",
        payment_method_types: ["card"],
        metadata: {
          type: "premium_subscription",
          tier: tier || "unknown",
          app: "shiva-meditation",
        },
      });

      res.json({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      });
    } catch (error: any) {
      console.error("Error creating subscription payment:", error.message);
      res.status(500).json({ error: "Failed to create subscription" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
