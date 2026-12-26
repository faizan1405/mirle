"use client";

import React from "react";
import { CustomerProvider } from "@/context/CustomerContext";
import { CustomerAuthModal } from "@/components/CustomerAuthModal";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CustomerProvider>
      {children}
      <CustomerAuthModal />
    </CustomerProvider>
  );
}
