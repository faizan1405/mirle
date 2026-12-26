"use client";

import React from "react";
import { CustomerProvider } from "@/context/CustomerContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { CustomerAuthModal } from "@/components/CustomerAuthModal";
import { WishlistDrawer } from "@/components/WishlistDrawer";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CustomerProvider>
      <WishlistProvider>
        {children}
        <CustomerAuthModal />
        <WishlistDrawer />
      </WishlistProvider>
    </CustomerProvider>
  );
}
