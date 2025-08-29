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

    const finalize = () => {
      if (done) return;
      done = true;

      const timer = setInterval(() => {
        setPercent((p) => {
          const next = Math.min(100, p + 1);
          if (next === 100) {
            clearInterval(timer);
            // Hold at 100%, then play exit animation, THEN unmount + signal ready
            setTimeout(() => {
              setFinishing(true); // trigger text exit
              setTimeout(() => {
                document.documentElement.style.overflow = prevOverflow;
                document.body.classList.remove("page-hidden");
                document.body.classList.add("page-ready");
                setShow(false); // remove overlay
                // Tell the app it's safe to render/animate now
                window.dispatchEvent(new Event(PRELOADER_DONE_EVENT));
              }, EXIT_ANIM_MS);
            }, HOLD_AT_100_MS);
          }
          return next;
        });
      }, 40);
    };

    if (document.readyState === "complete") finalize();
    else window.addEventListener("load", finalize, { once: true });

    const safety = setTimeout(finalize, 5000);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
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
