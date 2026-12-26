"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  provider: "google" | "email";
}

interface CustomerContextValue {
  customer: CustomerProfile | null;
  signInOpen: boolean;
  openSignIn: () => void;
  closeSignIn: () => void;
  signIn: (profile: CustomerProfile) => void;
  signOut: () => void;
}

const STORAGE_KEY = "mirle_customer_v1";

const CustomerContext = createContext<CustomerContextValue | null>(null);

export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setCustomer(JSON.parse(raw) as CustomerProfile);
    } catch {
      // ignore
    }
  }, []);

  const signIn = (profile: CustomerProfile) => {
    setCustomer(profile);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
    setSignInOpen(false);
  };

  const signOut = () => {
    setCustomer(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <CustomerContext.Provider
      value={{
        customer,
        signInOpen,
        openSignIn: () => setSignInOpen(true),
        closeSignIn: () => setSignInOpen(false),
        signIn,
        signOut,
      }}
    >
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const ctx = useContext(CustomerContext);
  if (!ctx) {
    return {
      customer: null,
      signInOpen: false,
      openSignIn: () => {},
      closeSignIn: () => {},
      signIn: () => {},
      signOut: () => {},
    };
  }
  return ctx;
}
