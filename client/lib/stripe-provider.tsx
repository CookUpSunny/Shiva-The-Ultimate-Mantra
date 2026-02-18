import React from "react";

type StripeProviderProps = {
  publishableKey: string;
  children: React.ReactNode;
};

export function AppStripeProvider({ children }: StripeProviderProps) {
  return <>{children}</>;
}

export function useStripePayment() {
  return {
    initPaymentSheet: async (_params: any) => ({ error: undefined }),
    presentPaymentSheet: async () => ({
      error: { code: "Canceled", message: "Payments are available on mobile devices via Expo Go" } as any,
    }),
    isSupported: false,
  };
}
