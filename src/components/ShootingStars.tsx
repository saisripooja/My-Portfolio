"use client";

import React, { useEffect, useRef, useState, useId } from "react";
import { cn } from "@/lib/utils";

type ShootingStar = {
  id: number;
  x: number;
  y: number;
  angle: number;   // degrees
  scale: number;   // 0.6–1.4
  speed: number;   // px/sec
  createdAt: number;
  lifeMs: number;
};

type Props = {
  className?: string;
  /** px/sec, default 10 */
  minSpeed?: number;
  /** px/sec, default 30 */
  maxSpeed?: number;
  /** ms between stars, default 1200 */
  minDelay?: number;
  /** ms between stars, default 4200 */
  maxDelay?: number;
  /** leading color, default "#9E00FF" */
  starColor?: string;
  /** trail color, default "#2EB9DF" */
  trailColor?: string;
  /** base star width (will be scaled), default 10 */
  starWidth?: number;
  /** star thickness, default 1 */
  starHeight?: number;
};

export const ShootingStars: React.FC<Props> = ({
  minSpeed = 10,
  maxSpeed = 30,
  minDelay = 1200,
  maxDelay = 4200,
  starColor = "#9E00FF",
  trailColor = "#2EB9DF",
  starWidth = 10,
  starHeight = 1,
  className,
}) => {
  const [star, setStar] = useState<ShootingStar | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const timeoutRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const gradId = useId();

  const rand = (a: number, b: number) => a + Math.random() * (b - a);

  // Schedule the next star after a delay
  const scheduleNext = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    const delay = Math.max(0, Math.round(rand(minDelay, maxDelay)));
    timeoutRef.current = window.setTimeout(() => {
      const svg = svgRef.current;
      const w = svg?.clientWidth ?? 800;
      const h = svg?.clientHeight ?? 400;

      // Start slightly off-canvas (top-left) and move diagonally down-right
      const startX = -rand(10, 40);
      const startY = rand(-20, h * 0.6);

      const angle = rand(20, 45); // nice diagonal
      const scale = rand(0.6, 1.4);
      const speed = rand(minSpeed, maxSpeed); // px/sec
      const lifeMs = 1800 + rand(-300, 600); // ~1.5–2.4s

      setStar({
        id: Date.now(),
        x: startX,
        y: startY,
        angle,
        scale,
        speed,
        createdAt: performance.now(),
        lifeMs,
      });
    }, delay) as unknown as number;
  };

  // Create first star (and reschedule on props change)
  useEffect(() => {
    scheduleNext();
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minSpeed, maxSpeed, minDelay, maxDelay]);

  // Move current star
  useEffect(() => {
    if (!star) return;

    const svg = svgRef.current;
    const w = svg?.clientWidth ?? 800;
    const h = svg?.clientHeight ?? 400;

    let last = performance.now();

    const step = (now: number) => {
      const dt = (now - last) / 1000; // seconds
      last = now;

      setStar((s) => {
        if (!s) return s;

        const rad = (s.angle * Math.PI) / 180;
        const dx = Math.cos(rad) * s.speed * dt;
        const dy = Math.sin(rad) * s.speed * dt;

        const nx = s.x + dx;
        const ny = s.y + dy;

        const age = now - s.createdAt;
        const offscreen = nx > w + 60 || ny > h + 60;
        const expired = age > s.lifeMs;

        if (offscreen || expired) {
          // remove and schedule the next
          scheduleNext();
          return null;
        }

        return { ...s, x: nx, y: ny };
      });

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [star?.id]);

  return (
    <svg
      ref={svgRef}
      className={cn("absolute inset-0 w-full h-full", className)}
      aria-hidden="true"
    >
      {star && (
        <rect
          key={star.id}
          x={star.x}
          y={star.y}
          width={starWidth * star.scale}
          height={starHeight}
          fill={`url(#${gradId})`}
          transform={`rotate(${star.angle}, ${star.x + (starWidth * star.scale) / 2}, ${
            star.y + starHeight / 2
          })`}
          rx={starHeight / 2}
          ry={starHeight / 2}
        />
      )}
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: trailColor, stopOpacity: 0 }} />
          <stop offset="100%" style={{ stopColor: starColor, stopOpacity: 1 }} />
        </linearGradient>
      </defs>
    </svg>
  );
};
