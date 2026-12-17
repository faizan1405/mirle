"use client";

import React from "react";
import { motion } from "framer-motion";

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

interface TextRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
}

/**
 * Masked line-by-line upward text reveal inspired by Nike & Awwwards editorial typography.
 */
export function TextReveal({
  children,
  className = "",
  delay = 0,
  as = "div",
}: TextRevealProps) {
  const Component = motion[as];

  return (
    <div className="overflow-hidden">
      <Component
        initial={{ y: "100%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: 0.75,
          delay,
          ease: EASE_EDITORIAL,
        }}
        className={className}
      >
        {children}
      </Component>
    </div>
  );
}

interface WordRevealProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}

/**
 * Word-by-word staggered masked reveal for hero headlines and section titles.
 */
export function WordReveal({
  text,
  className = "",
  delay = 0,
  stagger = 0.055,
}: WordRevealProps) {
  const words = text.split(" ");

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="overflow-hidden inline-flex">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: "100%", opacity: 0 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{
              duration: 0.7,
              delay: delay + idx * stagger,
              ease: EASE_EDITORIAL,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

interface FadeUpProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function FadeUp({ children, className = "", delay = 0 }: FadeUpProps) {
  return (
    <motion.div
      initial={{ y: 28, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay,
        ease: EASE_EDITORIAL,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function EditorialMarquee({ items }: { items: string[] }) {
  const repeated = [...items, ...items, ...items];
  return (
    <div className="w-full overflow-hidden bg-[#111111] text-white py-2.5 border-y border-white/10">
      <motion.div
        className="flex whitespace-nowrap gap-10 text-xs font-semibold tracking-[0.22em] uppercase"
        animate={{ x: ["0%", "-33.333%"] }}
        transition={{ repeat: Infinity, duration: 24, ease: "linear" }}
      >
        {repeated.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-10">
            <span>{item}</span>
            <span className="text-white/30">•</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
