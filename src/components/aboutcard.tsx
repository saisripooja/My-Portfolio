// src/app/about/page.tsx
"use client";
import React, { useCallback, useEffect, useRef } from "react";
import type { JSX } from "react";
/**
 * Draggable with absolute-defensive protections:
 * - Smooth drag + glide-on-release (glide decays to stop)
 * - Once stopped, element is marked 'settled' and ignores stray pointer updates
 * - Final resting position persisted in parent positionsRef
 * - MutationObserver watches for external changes to `transform` and reverts them,
 *   logging the change so you can identify external interference.
 *
 * This file is intentionally defensive — it should guarantee "once rested, it stays rested".
 */

function Draggable({
  children,
  id,
  initial = { x: 0, y: 0 },
  onRegister,
  onRest,
  className = "",
  style,
  sensitivity = 1,
}: {
  children: React.ReactNode;
  id: string;
  initial?: { x: number; y: number };
  onRegister?: (id: string | undefined, resetFn: () => void) => void;
  onRest?: (id: string, pos: { x: number; y: number }) => void;
  className?: string;
  style?: React.CSSProperties;
  sensitivity?: number;
}) {
  const elRef = useRef<HTMLDivElement | null>(null);

  // preserve initial on mount
  const initialRef = useRef<{ x: number; y: number }>(initial);

  // runtime refs
  const currentRef = useRef({ x: initialRef.current.x, y: initialRef.current.y });
  const targetRef = useRef({ x: initialRef.current.x, y: initialRef.current.y });
  const velRef = useRef({ x: 0, y: 0 }); // px/sec
  const lastPointerRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const draggingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const settledRef = useRef(false); // when true, ignore stray updates until next intentional drag
  const mutationObserverRef = useRef<MutationObserver | null>(null);

  // Feel tuning
  const followEase = 0.16; // while dragging: lerp factor toward target
  const friction = 0.92; // per-frame multiplicative friction after release
  const minVelocity = 6; // px/sec threshold to stop
  const projectionTime = 0.25; // seconds to project target forward on release

  // Register reset function once (on mount)
  useEffect(() => {
    if (!onRegister) return;
    const resetFn = () => {
      settledRef.current = false;
      currentRef.current = { ...initialRef.current };
      targetRef.current = { ...initialRef.current };
      velRef.current = { x: 0, y: 0 };
      const el = elRef.current;
      if (el) el.style.transform = `translate(${initialRef.current.x}px, ${initialRef.current.y}px)`;
    };
    onRegister(id, resetFn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // apply transform to DOM node (guarded)
  const applyTransform = () => {
    const el = elRef.current;
    if (!el) return;
    const { x, y } = currentRef.current;
    // write only if different (avoid mutation churn)
    const next = `translate(${x}px, ${y}px)`;
    if (el.style.transform !== next) el.style.transform = next;
  };

  // RAF loop core
  const startLoop = () => {
    if (settledRef.current) return; // do not run loop if already settled
    if (rafRef.current != null) return;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.max(1, now - lastTime);
      lastTime = now;
      const dtSec = dt / 1000;

      const cur = currentRef.current;
      const tgt = targetRef.current;
      const vel = velRef.current;

      if (draggingRef.current) {
        // follow target smoothly
        const lerpX = (tgt.x - cur.x) * followEase;
        const lerpY = (tgt.y - cur.y) * followEase;

        cur.x += lerpX;
        cur.y += lerpY;

        // velocity estimate (px/sec)
        const instantVx = (lerpX / dtSec) || 0;
        const instantVy = (lerpY / dtSec) || 0;
        vel.x = vel.x * 0.2 + instantVx * 0.8;
        vel.y = vel.y * 0.2 + instantVy * 0.8;

        applyTransform();
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      // after release: integrate velocity and apply friction (glide)
      cur.x += vel.x * dtSec;
      cur.y += vel.y * dtSec;

      vel.x *= Math.pow(friction, dtSec * 60);
      vel.y *= Math.pow(friction, dtSec * 60);

      applyTransform();

      const speed = Math.hypot(vel.x, vel.y);
      if (speed > minVelocity) {
        rafRef.current = requestAnimationFrame(loop);
      } else {
        // we've come to rest
        cur.x = tgt.x;
        cur.y = tgt.y;
        vel.x = 0;
        vel.y = 0;
        applyTransform();
        rafRef.current = null;

        // persist and mark settled
        settledRef.current = true;
        initialRef.current = { x: cur.x, y: cur.y };
        if (onRest) {
          try {
            onRest(id, { x: cur.x, y: cur.y });
          } catch {}
        }
      }
    };

    rafRef.current = requestAnimationFrame(loop);
  };

  const stopLoop = () => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  // Pointer handling
  const onPointerDown = (ev: React.PointerEvent) => {
    const el = elRef.current;
    if (!el) return;
    try {
      (ev.target as Element).setPointerCapture?.(ev.pointerId);
    } catch {}
    // Starting a new intentional interaction: clear settled
    settledRef.current = false;
    draggingRef.current = true;
    lastPointerRef.current = { x: ev.clientX, y: ev.clientY, t: performance.now() };

    // clear velocity to avoid jump
    velRef.current = { x: 0, y: 0 };

    startLoop();
    ev.preventDefault();
  };

  const onPointerMove = (ev: PointerEvent) => {
    // ignore if settled (defensive)
    if (settledRef.current) return;
    if (!draggingRef.current) return;
    const last = lastPointerRef.current;
    const now = performance.now();
    if (!last) {
      lastPointerRef.current = { x: ev.clientX, y: ev.clientY, t: now };
      return;
    }

    const dx = ev.clientX - last.x;
    const dy = ev.clientY - last.y;
    const dt = Math.max(1, now - last.t);

    // update target scaled by sensitivity
    targetRef.current.x += dx * sensitivity;
    targetRef.current.y += dy * sensitivity;

    // velocity estimate
    const vx = (dx / dt) * 1000;
    const vy = (dy / dt) * 1000;
    velRef.current.x = velRef.current.x * 0.2 + vx * 0.8;
    velRef.current.y = velRef.current.y * 0.2 + vy * 0.8;

    lastPointerRef.current = { x: ev.clientX, y: ev.clientY, t: now };

    startLoop();
  };

  const onPointerUp = (ev?: PointerEvent) => {
    // release pointer capture best-effort
    try {
      if (ev?.pointerId != null) (document as any).releasePointerCapture?.(ev.pointerId);
    } catch {}
    draggingRef.current = false;
    lastPointerRef.current = null;

    // project a bit along velocity to avoid collapsing back to mouse
    const vel = velRef.current;
    const cur = currentRef.current;

    if (Math.hypot(vel.x, vel.y) > 10) {
      const proj = projectionTime;
      targetRef.current.x = cur.x + vel.x * proj;
      targetRef.current.y = cur.y + vel.y * proj;
    } else {
      targetRef.current.x = cur.x;
      targetRef.current.y = cur.y;
      velRef.current = { x: 0, y: 0 };
    }

    startLoop();
  };

  // Listen for global pointer events
  useEffect(() => {
    const m = (e: PointerEvent) => onPointerMove(e);
    const u = (e: PointerEvent) => onPointerUp(e);
    window.addEventListener("pointermove", m);
    window.addEventListener("pointerup", u);
    window.addEventListener("pointercancel", u);
    return () => {
      window.removeEventListener("pointermove", m);
      window.removeEventListener("pointerup", u);
      window.removeEventListener("pointercancel", u);
      stopLoop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard nudges should clear settled and start loop
  const onKeyDown = (ev: React.KeyboardEvent) => {
    if (settledRef.current) settledRef.current = false;
    const base = 8;
    const big = 20;
    const step = (ev.shiftKey ? big : base) * sensitivity;
    switch (ev.key) {
      case "ArrowUp":
        ev.preventDefault();
        targetRef.current.y -= step;
        startLoop();
        break;
      case "ArrowDown":
        ev.preventDefault();
        targetRef.current.y += step;
        startLoop();
        break;
      case "ArrowLeft":
        ev.preventDefault();
        targetRef.current.x -= step;
        startLoop();
        break;
      case "ArrowRight":
        ev.preventDefault();
        targetRef.current.x += step;
        startLoop();
        break;
      default:
        break;
    }
  };

  // MutationObserver: watch for external changes to the inline style.transform and revert them when settled
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "attributes" && (m as any).attributeName === "style") {
          const currentStyle = el.getAttribute("style") || "";
          const transformMatch = /transform:\s*([^;]+);?/.exec(currentStyle);
          const externalTransform = transformMatch ? transformMatch[1] : el.style.transform;
          // If we are settled and someone changed the transform externally, revert it and log
          if (settledRef.current) {
            const expected = `translate(${currentRef.current.x}px, ${currentRef.current.y}px)`;
            if (externalTransform !== expected) {
              // revert inline style transform immediately
              el.style.transform = expected;
              console.warn(
                `[Draggable:${id}] External transform detected and reverted. External value:`,
                externalTransform,
                " => reverted to expected:",
                expected,
                "Mutation:", m,
              );
            }
          }
        }
      }
    });
    observer.observe(el, { attributes: true, attributeFilter: ["style"], subtree: false });
    mutationObserverRef.current = observer;
    return () => {
      observer.disconnect();
      mutationObserverRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // initial write of transform (once)
  useEffect(() => {
    const el = elRef.current;
    if (el) el.style.transform = `translate(${initialRef.current.x}px, ${initialRef.current.y}px)`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={elRef}
      id={id}
      role="button"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      className={className}
      style={{
        touchAction: "none",
        cursor: "grab",
        transition: "transform 0s",
        display: "inline-block",
        ...style,
      }}
      data-drag-id={id}
    >
      {children}
    </div>
  );
}

/* ------------------- Page ------------------- */

export default function AboutPage(): JSX.Element {
  // positionsRef is the canonical store of final resting positions
  const positionsRef = useRef<Record<string, { x: number; y: number }>>({});

  // restore from localStorage (optional)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("about_positions_v1");
      if (raw) positionsRef.current = JSON.parse(raw);
    } catch {}
  }, []);

  const registryRef = useRef<Record<string, () => void>>({});

  const handleRegister = useCallback((id: string | undefined, resetFn: () => void) => {
    if (!id) return;
    registryRef.current[id] = resetFn;
  }, []);

  const handleRest = useCallback((id: string, pos: { x: number; y: number }) => {
    positionsRef.current[id] = pos;
    try {
      localStorage.setItem("about_positions_v1", JSON.stringify(positionsRef.current));
    } catch {}
  }, []);

  const resetAll = useCallback(() => {
    Object.values(registryRef.current).forEach((fn) => {
      try {
        fn();
      } catch {}
    });
    positionsRef.current = {};
    try {
      localStorage.removeItem("about_positions_v1");
    } catch {}
  }, []);

  // expose for dev
  useEffect(() => {
    (window as any).resetAboutPositions = resetAll;
    return () => {
      try {
        delete (window as any).resetAboutPositions;
      } catch {}
    };
  }, [resetAll]);

  const cardSize = { width: 880, height: 360 };
  const defaultInitialPositions = {
    card: { x: 0, y: 0 },
    paras: [{ x: 70, y: 100 }, { x: 70, y: 150 }, { x: 70, y: 200 }],
    location: { x: 70, y: 270 },
  };

  const getInitial = (id: string, fallback: { x: number; y: number }) => {
    return positionsRef.current[id] ?? fallback;
  };

  const paragraphs = [
    "known as an engineer, but am a creator at heart.",
    "tinker through many disciplines, experiment things together to learn fast.",
    "turning hobbies into purposeful interactions that feels human.",
  ];

  return (
    <section
      id="about"
      className="relative min-h-screen flex items-center justify-center px-6 py-20"
      style={{
        backgroundImage: "url('/images/meh.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div aria-hidden className="absolute inset-0" style={{ backgroundColor: "rgba(0,0,0,0.30)", pointerEvents: "none" }} />

      <div className="relative z-10 w-full max-w-5xl flex justify-center">
        <div className="relative" style={{ width: cardSize.width, height: cardSize.height, minWidth: 280, maxWidth: "92vw" }}>
          <Draggable
            id="card"
            initial={getInitial("card", defaultInitialPositions.card)}
            onRegister={handleRegister}
            onRest={handleRest}
            className="absolute left-0 top-0"
            sensitivity={1.15}
          >
            <div
              className="rounded-2xl p-8 sm:p-12 shadow-xl"
              style={{
                width: cardSize.width,
                height: cardSize.height,
                backgroundColor: "rgba(255, 255, 255, 0.59)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              } as React.CSSProperties}
            />
          </Draggable>

          <Draggable
            id="heading"
            initial={getInitial("heading", { x: 70, y: 34 })}
            onRegister={handleRegister}
            onRest={handleRest}
            className="absolute"
            style={{ left: 0, top: 0 }}
            sensitivity={1.05}
          >
            <h2 className="text-4xl font-bold text-slate-900">I'm</h2>
          </Draggable>

          {paragraphs.map((text, i) => (
            <Draggable
              key={`para-${i}`}
              id={`para-${i}`}
              initial={getInitial(`para-${i}`, defaultInitialPositions.paras[i])}
              onRegister={handleRegister}
              onRest={handleRest}
              className="absolute"
              style={{ left: 0, top: 0 }}
              sensitivity={0.9}
            >
              <p className="text-lg text-slate-700 leading-relaxed max-w-prose select-text">
                <strong className="font-bold">{i === 0 ? "P. Sai Sri Pooja," : ""}</strong>{" "}
                {i === 0 ? text.replace("P. Sai Sri Pooja — ", "") : text}
              </p>
            </Draggable>
          ))}

          <Draggable
            id="location"
            initial={getInitial("location", defaultInitialPositions.location)}
            onRegister={handleRegister}
            onRest={handleRest}
            className="absolute"
            style={{ left: 0, top: 0 }}
            sensitivity={1.0}
          >
            <div className="text-left">
              <h3 className="font-semibold text-slate-900">Try to Drag</h3>
              <p className="text-sm text-slate-500">to witnesss the shore!</p>
            </div>
          </Draggable>
        </div>
      </div>
    </section>
  );
}
