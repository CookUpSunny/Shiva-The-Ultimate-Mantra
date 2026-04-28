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
      error: {
        code: "Canceled",
        message: "Payments require a production build. Please subscribe via the web or a released version of the app.",
      } as any,
    }),
    isSupported: false,
  };
}
