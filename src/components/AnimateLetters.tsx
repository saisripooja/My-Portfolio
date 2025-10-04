"use client";

import React, { useMemo, ElementType } from "react";

type Props = {
  text: string;
  begin?: boolean;                 // when true, letters start animating
  direction?: "up" | "down";       // default "up"
  delayStepMs?: number;            // per-letter stagger
  className?: string;
  as?: ElementType;                // tag/component to render as
  onDone?: () => void;
  ariaLabel?: string;
};

export default function AnimateLetters({
  text,
  begin = false,
  direction = "up",
  delayStepMs = 60,
  className = "",
  as: Tag = "span",
  onDone,
  ariaLabel,
}: Props) {
  const chars = useMemo(() => Array.from(text), [text]);

  return (
    <Tag
      className={`lc ${begin ? "begin" : ""} ${direction} ${className}`}
      aria-label={ariaLabel ?? text}
    >
      <span aria-hidden="true">
        {chars.map((ch, i) => (
          <span
            key={i}
            className={`lc__char${ch === " " ? " space" : ""}`}
            style={
              ch !== " "
                ? ({ ["--i" as any]: i, ["--step" as any]: `${delayStepMs}ms` } as any)
                : undefined
            }
            onAnimationEnd={i === chars.length - 1 ? onDone : undefined}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </span>
      <span className="sr-only">{text}</span>

      <style jsx>{`
        .lc__char { display:inline-block; opacity:0; will-change: transform, opacity, filter; }
        .lc.up .lc__char { transform: translateY(110%); }
        .lc.down .lc__char { transform: translateY(-110%); }

        .lc.begin.up .lc__char {
          animation: charRise 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) both;
          animation-delay: calc(var(--i) * var(--step, 60ms));
        }
        .lc.begin.down .lc__char {
          animation: charDrop 0.7s cubic-bezier(0.22, 0.61, 0.36, 1) both;
          animation-delay: calc(var(--i) * var(--step, 60ms));
        }

        .lc__char.space { width: 0.35em; transform: none; opacity: 1; animation: none; }

        @keyframes charRise {
          from { transform: translateY(80%); opacity: 0; filter: blur(2px); }
          60%  { transform: translateY(-10%); }
          to   { transform: translateY(0); opacity: 1; filter: none; }
        }
        @keyframes charDrop {
          from { transform: translateY(-80%); opacity: 0; filter: blur(2px); }
          60%  { transform: translateY(10%); }
          to   { transform: translateY(0); opacity: 1; filter: none; }
        }

        .sr-only {
          position: absolute;
          width: 1px; height: 1px;
          padding: 0; margin: -1px;
          overflow: hidden; clip: rect(0, 0, 0, 0);
          white-space: nowrap; border: 0;
        }

        @media (prefers-reduced-motion: reduce) {
          .lc__char { animation: none !important; transform: none !important; opacity: 1 !important; filter: none !important; }
        }
      `}</style>
    </Tag>
  );
}
