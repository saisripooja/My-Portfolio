"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { PRELOADER_DONE_EVENT } from "@/components/Preloader";

type Spot = {
  x: number;
  y: number;
  created: number;
};

export default function HeroTitle() {
  /** CONFIG */
  const name = "P. SAI SRI POOJA";
  const BG_IMAGE = "/images/me.jpg";

  /** STATE */
  const [begin, setBegin] = useState(false);
  const [ready, setReady] = useState(false);
  const [runId] = useState(() => Date.now());
  const chars = useMemo(() => Array.from(name), [name]);

  // canvas spots
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spotsRef = useRef<Spot[]>([]);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  /** EFFECTS */
  useEffect(() => {
    if (document.body.classList.contains("page-ready")) {
      setBegin(true);
    } else {
      const onDone = () => setBegin(true);
      window.addEventListener(PRELOADER_DONE_EVENT, onDone, {
        once: true,
      } as any);
      return () =>
        window.removeEventListener(PRELOADER_DONE_EVENT, onDone as any);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const animate = () => {
      drawCondensation(ctx, canvas.width, canvas.height, spotsRef.current);
      requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener("resize", resize);
    };
  }, []);

  const drawCondensation = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    spots: Spot[]
  ) => {
    // Lighter fog layer
    ctx.fillStyle = "rgba(255, 255, 255, 0.009)";
    ctx.fillRect(0, 0, w, h);

    // Subtle static noise
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const shade = 245 + Math.random() * 0;
      data[i] = shade;
      data[i + 1] = shade;
      data[i + 2] = shade;
    }
    ctx.putImageData(imgData, 0, 0);

    // Fade each spot back
    const now = Date.now();
    spotsRef.current = spots.filter((s) => now - s.created < 2000);

    spotsRef.current.forEach((s) => {
      const elapsed = now - s.created;
      const progress = Math.min(elapsed / 2000, 1);
      const alpha = 1 - progress;

      const radius = 45;
      const gradient = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, radius);
      gradient.addColorStop(0, `rgba(0,0,0,${0.5 * alpha})`);
      gradient.addColorStop(1, "rgba(0,0,0,0)");

      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const now = Date.now();
    // Interpolate between lastPos → current to leave a continuous path
    if (lastPos.current) {
      const dx = x - lastPos.current.x;
      const dy = y - lastPos.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const steps = Math.max(1, Math.floor(dist / 8));
      for (let i = 0; i <= steps; i++) {
        spotsRef.current.push({
          x: lastPos.current.x + (dx * i) / steps,
          y: lastPos.current.y + (dy * i) / steps,
          created: now,
        });
      }
    } else {
      spotsRef.current.push({ x, y, created: now });
    }

    lastPos.current = { x, y };
  };

  const handleMouseLeave = () => {
    lastPos.current = null;
  };

  /** RENDER */
  return (
    <>
      <main
        className={`hero relative z-10 ${begin ? "begin" : ""} ${
          ready ? "ready" : ""
        }`}
        role="banner"
        style={{ backgroundImage: `url(${BG_IMAGE})` }}
      >
        {/* condensation wipe layer */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-20 pointer-events-auto"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        />
        {/* Scroll indicator (bottom center) */}
        <div
          className="absolute left-1/2 bottom-6 -translate-x-1/2 z-40 flex flex-col items-center gap-1 pointer-events-none"
          aria-hidden="true"
        >
          <span className="text-[12px] uppercase tracking-widest text-black opacity-0 animate-scroll-fade-in">
            scroll
          </span>
          <span className="text-xl text-black opacity-0 animate-scroll-fade-in-bob">
            ↓
          </span>
        </div>

        {/* content */}
        <div className="content relative z-30 pointer-events-none">
          <h1 className="hero__title" aria-label="Hero title">
            <span aria-hidden="true" key={runId}>
              {chars.map((ch, i) => {
                const colorClass = i <= 9 ? "first" : "second";
                return (
                  <span
                    key={i}
                    className={`char${
                      ch === " " ? " space" : ""
                    } ${colorClass}`}
                    style={ch !== " " ? { ["--i" as any]: i } : {}}
                    onAnimationEnd={
                      i === chars.length - 1 ? () => setReady(true) : undefined
                    }
                  >
                    {ch === " " ? "\u00A0" : ch}
                  </span>
                );
              })}
            </span>
            <span className="sr-only">{name}</span>
          </h1>

          <div className="rest">
            <p className="hero__tagline">Witness the diversity within..</p>
            <button
              type="button"
              onClick={() => document.dispatchEvent(new Event("open-contact"))}
              className="contact-btn pointer-events-auto"
            >
              Get In Touch →
            </button>
          </div>
        </div>
      </main>

      {/* STYLES (kept as in your previous version) */}
      <style jsx>{`
        body {
          margin-top: 40px;
        }
        .hero {
          position: relative;
          min-height: 100svh;
          padding: clamp(16px, 2vw, 32px);
          color: black;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          overflow: hidden;
          isolation: isolate;
          opacity: 0;
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        }
        .hero.begin {
          animation: heroSlideUp 0.9s cubic-bezier(0.19, 1, 0.22, 1) both;
          border-radius: 20px;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
        }
        .hero__title {
          font-family: "Century Schoolbook", Georgia, serif;
          font-weight: 400;
          font-size: clamp(32px, 7vw, 80px);
          line-height: 1.1;
          margin: 0;
          text-shadow: 0 6px 20px rgba(0, 0, 0, 0.55);
          transition: transform 0.8s cubic-bezier(0.19, 1, 0.22, 1);
        }
        .hero.ready .hero__title {
          transform: translateY(-40px);
        }
        .char {
          display: inline-block;
          transform: translateY(-110%);
          opacity: 0;
        }
        .char.first {
          color: #fff;
        }
        .char.second {
          color: #04a8c1ff;
        }
        .hero.begin .char {
          animation: charSlideIn 0.9s cubic-bezier(0.19, 1, 0.22, 1) both;
          animation-delay: calc(var(--i) * 60ms);
        }
        .hero__tagline {
          opacity: 0;
          transform: translateY(20px);
          visibility: hidden;
        }
        .hero.ready .hero__tagline {
          opacity: 1;
          visibility: visible;
          animation: taglineUp 1s cubic-bezier(0.19, 1, 0.22, 1) both;
          animation-delay: 0.2s;
        }
        .contact-btn {
          opacity: 0;
          transform: translateY(20px);
          visibility: hidden;
          display: inline-block;
          margin-top: 20px;
          padding: 12px 28px;
          border: 2px solid #04a8c1ff;
          background: #04a8c1ff;
          color: #111;
          font-family: "Century Schoolbook", Georgia, serif;
          font-size: clamp(14px, 2vw, 18px);
          font-weight: 600;
          border-radius: 999px;
          transition: all 0.3s ease;
          cursor: pointer;
          user-select: none;
        }
        .hero.ready .contact-btn {
          opacity: 1;
          visibility: visible;
          animation: taglineUp 1s cubic-bezier(0.19, 1, 0.22, 1) both;
          animation-delay: 0.4s; /* slightly later than tagline */
        }

        .contact-btn:hover {
          background: white;
          border: 2px solid white;
          color: #000000ff;
        }
        @keyframes taglineUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes heroSlideUp {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          60% {
            transform: translateY(-4%);
            opacity: 1;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        @keyframes charSlideIn {
          from {
            transform: translateX(-60%);
            opacity: 0;
          }
          60% {
            transform: translateX(8%);
            opacity: 0.8;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
}
