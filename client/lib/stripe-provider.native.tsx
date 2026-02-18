import React from "react";
import { StripeProvider } from "@stripe/stripe-react-native";
import { usePaymentSheet } from "@stripe/stripe-react-native";

type StripeProviderProps = {
  publishableKey: string;
  children: React.ReactNode;
};

export function AppStripeProvider({ publishableKey, children }: StripeProviderProps) {
  return (
    <StripeProvider publishableKey={publishableKey}>
      {children}
    </StripeProvider>
  );
}

export function useStripePayment() {
  const result = usePaymentSheet();
  return {
    ...result,
    isSupported: true,
  };
}
