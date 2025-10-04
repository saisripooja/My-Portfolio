"use client";

import { cn } from "@/lib/utils";
import React, { useState, useEffect, useRef, useCallback } from "react";

interface StarProps {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  twinkleSpeed: number | null;
}

interface StarBackgroundProps {
  starDensity?: number;
  allStarsTwinkle?: boolean;
  twinkleProbability?: number;
  minTwinkleSpeed?: number;
  maxTwinkleSpeed?: number;
  className?: string;
  variant?: "black" | "cosmic";
}

export const StarsBackground: React.FC<StarBackgroundProps> = ({
  starDensity = 0.00015,
  allStarsTwinkle = true,
  twinkleProbability = 0.7,
  minTwinkleSpeed = 0.5,
  maxTwinkleSpeed = 1,
  className,
  variant = "cosmic",
}) => {
  const [stars, setStars] = useState<StarProps[]>([]);
  // ✅ allow null in the ref type
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const generateStars = useCallback(
    (width: number, height: number): StarProps[] => {
      const area = width * height;
      const numStars = Math.floor(area * starDensity);
      return Array.from({ length: numStars }, () => {
        const shouldTwinkle =
          allStarsTwinkle || Math.random() < twinkleProbability;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 0.05 + 0.5,
          opacity: Math.random() * 0.5 + 0.5,
          twinkleSpeed: shouldTwinkle
            ? minTwinkleSpeed +
              Math.random() * (maxTwinkleSpeed - minTwinkleSpeed)
            : null,
        };
      });
    },
    [
      starDensity,
      allStarsTwinkle,
      twinkleProbability,
      minTwinkleSpeed,
      maxTwinkleSpeed,
    ]
  );

  // (1) initialize and regenerate stars on size changes
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;

    const updateStars = () => {
      const rect = el.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      el.width = Math.max(1, Math.floor(rect.width * dpr));
      el.height = Math.max(1, Math.floor(rect.height * dpr));

      setStars(generateStars(el.width, el.height));
    };

    updateStars();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(updateStars);
      ro.observe(el);
      return () => ro.unobserve(el);
    }

    // fallback if ResizeObserver isn’t available
    const onResize = () => updateStars();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [generateStars]);

  // (2) draw loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number;

    const render = () => {
      // background
      if (variant === "cosmic") {
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, "#000010");
        gradient.addColorStop(1, "#001a33");
        ctx.fillStyle = gradient;
      } else {
        ctx.fillStyle = "black";
      }
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // stars (no state mutation; compute opacity on the fly)
      const t = Date.now() * 0.001;
      for (const star of stars) {
        const dynamicOpacity =
          star.twinkleSpeed !== null
            ? 0.5 + Math.abs(Math.sin(t / star.twinkleSpeed) * 0.5)
            : star.opacity;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${dynamicOpacity})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [stars, variant]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("absolute inset-0 h-full w-full", className)}
      aria-hidden="true"
    />
  );
};
