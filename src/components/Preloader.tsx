// ─────────────────────────────────────────────────────────────────────────────
// src/components/Preloader.tsx
// ─────────────────────────────────────────────────────────────────────────────
"use client";

import { useEffect, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useSpring,
} from "framer-motion";
import { JetBrains_Mono } from "next/font/google"; // JetBrains Mono with dotted zero

export const PRELOADER_DONE_EVENT = "preloader:done"; // fired AFTER overlay fully exits

const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["700"] });

export default function Preloader() {
  const [show, setShow] = useState(true);
  const [percent, setPercent] = useState(0);
  const [finishing, setFinishing] = useState(false);

  // motion values driven by percent
  const progress = useMotionValue(0);
  useEffect(() => {
    progress.set(percent);
  }, [percent, progress]);

  // map 0→100% to 0→±60px (left name goes left, right name goes right)
  const xLeftRaw = useTransform(progress, [0, 100], [0, -60]);
  const xRightRaw = useTransform(progress, [0, 100], [0, 60]);
  // smooth the movement a bit
  const xLeft = useSpring(xLeftRaw, { stiffness: 200, damping: 30, mass: 0.6 });
  const xRight = useSpring(xRightRaw, { stiffness: 200, damping: 30, mass: 0.6 });

  useEffect(() => {
    // Lock scroll and hide page under overlay
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.classList.remove("page-ready");
    document.body.classList.add("page-hidden");

    // Smooth count to ~90% over ~3s
    const start = performance.now();
    let raf = requestAnimationFrame(function step(t) {
      const elapsed = t - start;
      const target = Math.min(90, Math.floor((elapsed / 3000) * 90));
      setPercent((p) => (p < target ? target : p));
      if (target < 90) raf = requestAnimationFrame(step);
    });

    const HOLD_AT_100_MS = 1000; // stay at 100% for 1s (adjust if you want)
    const EXIT_ANIM_MS = 600;    // overlay exit animation duration

    let done = false; // guard against double finalize from load + safety

    // Keep references so cleanup can cancel them
    let progressTimerId: number | undefined;
    const holdTimeoutIds: number[] = [];

    const finalize = () => {
      if (done) return;
      done = true;

      // Configuration: hold points and durations
      const HOLD_POINTS = [50, 95]; // stop / pause at these percentages
      const HOLD_DURATION_MS = 400; // how long to pause at each hold point in ms
      const INCREMENT_MS = 40;      // how often to increment the displayed percent
      let holding = false;          // freeze while a hold is active

      // Start incrementing up to 100
      progressTimerId = window.setInterval(() => {
        setPercent((p) => {
          if (holding) return p; // freeze progress while holding

          const next = Math.min(100, p + 1);

          // If we've reached a configured hold point, pause briefly
          if (HOLD_POINTS.includes(next)) {
            holding = true;
            const tid = window.setTimeout(() => {
              holding = false;
            }, HOLD_DURATION_MS);
            holdTimeoutIds.push(tid);
          }

          // When we reach 100, stop the interval and perform the exit sequence
          if (next === 100) {
            if (progressTimerId !== undefined) {
              clearInterval(progressTimerId);
              progressTimerId = undefined;
            }

            // Hold at 100%, then play exit animation, THEN unmount + signal ready
            const holdAt100Tid = window.setTimeout(() => {
              setFinishing(true); // trigger text exit
              const exitTid = window.setTimeout(() => {
                document.documentElement.style.overflow = prevOverflow;
                document.body.classList.remove("page-hidden");
                document.body.classList.add("page-ready");
                setShow(false); // remove overlay
                // Tell the app it's safe to render/animate now
                window.dispatchEvent(new Event(PRELOADER_DONE_EVENT));
              }, EXIT_ANIM_MS);
              holdTimeoutIds.push(exitTid);
            }, HOLD_AT_100_MS);
            holdTimeoutIds.push(holdAt100Tid);
          }

          return next;
        });
      }, INCREMENT_MS);
    };

    if (document.readyState === "complete") finalize();
    else window.addEventListener("load", finalize, { once: true });

    const safety = window.setTimeout(finalize, 5000);

    return () => {
      cancelAnimationFrame(raf);
      if (progressTimerId !== undefined) clearInterval(progressTimerId);
      clearTimeout(safety);
      // clear any hold timeouts we created
      for (const tid of holdTimeoutIds) clearTimeout(tid);
      window.removeEventListener("load", finalize);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, []);

  // Whole line slides up on entry, then slides up/fades on exit
  const lineVariants = {
    hidden: { y: 20, opacity: 0 },
    show:   { y: 0,  opacity: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
    exit:   { y: -20, opacity: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
  } as const;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="preloader"
          className="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }} // overlay fades only
        >
          <motion.div
            className={`preloader__line ${jetbrains.className}`}
            variants={lineVariants}
            initial="hidden"
            animate={finishing ? "exit" : "show"}
          >
            {/* Left word moves left as % grows; then exits further left */}
            <motion.span
              style={{ x: xLeft }}
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ x: -120, opacity: 0, transition: { duration: 0.6 } }}
            >
              P00JA
            </motion.span>

            <span className="preloader__percent">[{percent}%]</span>

            {/* Right word moves right as % grows; then exits further right */}
            <motion.span
              style={{ x: xRight }}
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ x: 120, opacity: 0, transition: { duration: 0.6 } }}
            >
              P0RTF0LI0
            </motion.span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
