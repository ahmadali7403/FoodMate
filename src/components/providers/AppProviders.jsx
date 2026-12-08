"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { LocationModal } from "@/components/modals/LocationModal";
import { AuthModal } from "@/components/modals/AuthModal";
import { ActiveOrderBar } from "@/components/layout/ActiveOrderBar";
import { MockControls } from "@/components/dev/MockControls";
import { ToastContainer } from "@/components/ui/Toast";

export function AppProviders({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <CartDrawer />
      <LocationModal />
      <AuthModal />
      <ActiveOrderBar />
      <MockControls />
      <ToastContainer />
    </QueryClientProvider>
  );
}
