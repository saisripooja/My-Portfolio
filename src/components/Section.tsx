// src/components/Section.tsx
"use client";

import { motion, useReducedMotion } from "framer-motion";
import { PropsWithChildren } from "react";

export default function Section({
  id,
  title,
  children,
}: PropsWithChildren<{ id: string; title: string }>) {
  const prefersReduced = useReducedMotion();

  return (
    <section id={id} className="container py-20 md:py-28">
      <div className="mb-8 md:mb-10">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">{title}</h2>
      </div>
      <motion.div
        initial={prefersReduced ? false : { y: 20, opacity: 0 }}
        whileInView={prefersReduced ? {} : { y: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </section>
  );
}
