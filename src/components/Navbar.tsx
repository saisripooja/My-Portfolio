// src/components/Navbar.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const SECTIONS = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export default function Navbar() {
  const [active, setActive] = useState<string>("work");

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0.1 }
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 backdrop-blur supports-[backdrop-filter]:bg-black/30 border-b border-zinc-800/60">
      <nav className="container h-14 flex items-center justify-between">
        <Link href="/" className="font-medium tracking-tight focus-ring">Pooja</Link>
        <ul className="flex items-center gap-4 text-sm">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={`/#${s.id}`}
                className={`px-2 py-1 rounded-lg focus-ring transition ${
                  active === s.id ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
