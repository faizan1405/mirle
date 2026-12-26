"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, Mail, Phone, MapPin, User } from "lucide-react";
import { useCustomer } from "@/context/CustomerContext";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: Record<string, unknown>) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

function decodeJwtPayload(token: string): { name?: string; email?: string } | null {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function CustomerAuthModal() {
  const { signInOpen, closeSignIn, signIn } = useCustomer();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [mode, setMode] = useState<"google" | "email">("google");
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!signInOpen || !googleClientId) return;

    const initGoogle = () => {
      if (window.google?.accounts?.id && googleBtnRef.current) {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (resp: { credential?: string }) => {
            if (resp.credential) {
              const payload = decodeJwtPayload(resp.credential);
              if (payload?.email) {
                signIn({
                  name: payload.name || payload.email.split("@")[0],
                  email: payload.email,
                  phone: "",
                  address: "",
                  city: "India",
                  pincode: "",
                  provider: "google",
                });
              }
            }
          },
        });
        googleBtnRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: "outline",
          size: "large",
          width: 340,
          text: "continue_with",
        });
      }
    };

    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = initGoogle;
      document.body.appendChild(script);
    }
  }, [signInOpen, googleClientId, signIn]);

  if (!signInOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) return;
    signIn({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim() || "India",
      pincode: pincode.trim(),
      provider: mode,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-[#D4AF37]/30 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-[family-name:var(--font-syne)] text-xl font-extrabold uppercase text-[#111111]">
              Sign In to Mirle
            </h2>
            <p className="text-xs text-black/55 mt-0.5">
              Save your delivery details for fast COD &amp; Razorpay checkout.
            </p>
          </div>
          <button
            onClick={closeSignIn}
            aria-label="Close sign in"
            className="p-1.5 rounded-full hover:bg-black/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real Google OAuth Button (when NEXT_PUBLIC_GOOGLE_CLIENT_ID is set) */}
        {googleClientId ? (
          <div ref={googleBtnRef} className="mb-4 flex justify-center" />
        ) : (
          <button
            type="button"
            onClick={() => setMode("google")}
            className={`w-full py-2.5 px-4 rounded-lg border text-xs font-bold flex items-center justify-center gap-2.5 mb-4 cursor-pointer transition-all ${
              mode === "google"
                ? "border-[#B5891B] bg-[#FAF5E8] text-[#111111]"
                : "border-black/15 hover:bg-black/5 text-black/75"
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            Continue with Google Account
          </button>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
              Full Name *
            </label>
            <div className="flex items-center border border-black/15 rounded-lg px-3 py-2 focus-within:border-[#B5891B]">
              <User className="w-4 h-4 text-black/40 mr-2 shrink-0" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full text-sm outline-none bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
              Google / Email Address *
            </label>
            <div className="flex items-center border border-black/15 rounded-lg px-3 py-2 focus-within:border-[#B5891B]">
              <Mail className="w-4 h-4 text-black/40 mr-2 shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full text-sm outline-none bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
              Phone Number *
            </label>
            <div className="flex items-center border border-black/15 rounded-lg px-3 py-2 focus-within:border-[#B5891B]">
              <Phone className="w-4 h-4 text-black/40 mr-2 shrink-0" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full text-sm outline-none bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider mb-1">
              Delivery Address
            </label>
            <div className="flex items-center border border-black/15 rounded-lg px-3 py-2 focus-within:border-[#B5891B]">
              <MapPin className="w-4 h-4 text-black/40 mr-2 shrink-0" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House / Street / Landmark"
                className="w-full text-sm outline-none bg-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
            />
            <input
              type="text"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="Pincode"
              className="border border-black/15 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#B5891B]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-[#111111] hover:bg-[#B5891B] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer mt-2"
          >
            Sign In &amp; Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}
