"use client";

import React, { useEffect, useMemo, useState } from "react";
import { PRELOADER_DONE_EVENT } from "@/components/Preloader";
import AnimateLetters from "@/components/AnimateLetters";

export default function HeroTitle() {
  const name = "P. SAI SRI POOJA";
  const chars = useMemo(() => Array.from(name), [name]);

  const [begin, setBegin] = useState(false);
  const [ready, setReady] = useState(false);
  const [runId] = useState(() => Date.now());

  // 👇 Netflix gate state
  const [showGate, setShowGate] = useState(false);

  const BG_IMAGE = "/images/me.jpg";

  useEffect(() => {
    if (
      typeof document !== "undefined" &&
      document.body.classList.contains("page-ready")
    ) {
      setBegin(true);
    } else {
      const onDone = () => setBegin(true);
      window.addEventListener(PRELOADER_DONE_EVENT, onDone, { once: true } as any);
      return () => window.removeEventListener(PRELOADER_DONE_EVENT, onDone as any);
    }
  }, []);

  // 👇 reveal the Netflix-style gate after a small scroll
  useEffect(() => {
    const onScroll = () => {
      const threshold = window.innerHeight * 0.18;
      setShowGate(window.scrollY > threshold);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const profiles = useMemo(
    () => [
      { id: "p1", name: "ME", img: "/images/me.jpg" },
      { id: "p2", name: "Recruiter" },
      { id: "p3", name: "Collaborator" },
      { id: "p4", name: "Explorer" },
    ],
    []
  );

  const pickProfile = (p: { id: string; name: string }) => {
    document.dispatchEvent(new CustomEvent("profile-picked", { detail: p }));
  };

  return (
    <>
      {/* HERO */}
      <main
        className={`hero ${begin ? "begin" : ""} ${ready ? "ready" : ""}`}
        role="banner"
        style={{ ["--bg-img" as any]: `url('${BG_IMAGE}')` }}
      >
        <div className="content">
          <h1 className="hero__title" aria-label="Hero title">
            <span aria-hidden="true" key={runId}>
              {chars.map((ch, i) => {
                const colorClass = i <= 9 ? "first" : "second"; // split colors
                return (
                  <span
                    key={i}
                    className={`char${ch === " " ? " space" : ""} ${colorClass}`}
                    style={{ ...(ch !== " " ? { ["--i" as any]: i } : {}) }}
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
            <p className="hero__tagline">
              <AnimateLetters
                text="The diversity within.."
                begin={ready}
                direction="up"
              />
            </p>
            <a
              onClick={() => document.dispatchEvent(new Event("open-contact"))}
              className="hero__btn"
            >
              Contact →
            </a>
          </div>
        </div>
      </main>

      {/* NETFLIX "WHO'S WATCHING?" GATE */}
      <section
        className={`gate dark ${showGate ? "reveal" : ""}`}
        aria-labelledby="Pick your lens "
        style={{
          ["--bg-img" as any]: `url('${BG_IMAGE}')`,
          ["--bg-brightness" as any]: 0.35,
        }}
      >
        <div className="gate__panel">
          <h2 id="Pick your lens " className="gate__title">
            Pick your <em>"Lens"</em>
          </h2>

          <ul className="grid" role="list">
            {profiles.map((p, idx) => (
              <li key={p.id} className="cell">
                <button
                  className="profile"
                  onClick={() => pickProfile(p)}
                  style={{
                    ["--h" as any]: (idx * 55 + 180) % 360, // generate balanced hues
                  }}
                >
                  {p.img ? (
                    <span className="avatar">
                      <img src={p.img} alt={`${p.name} profile`} />
                    </span>
                  ) : (
                    <span className="avatar avatar--mono">
                      {p.name.charAt(0)}
                    </span>
                  )}
                  <span className="label">{p.name}</span>
                </button>
              </li>
            ))}
          </ul>

          <button
            className="manage"
            type="button"
            onClick={() => document.dispatchEvent(new Event("open-contact"))}
          >
            Manage Profiles
          </button>
        </div>
      </section>

      <style jsx>{`
        .hero__btn {
          display: inline-block;
          margin-top: clamp(16px, 3vh, 32px);
          padding: 12px 36px;
          border: 2px solid #04a8c1ff;
          background: #04a8c1ff;
          color: #111;
          font-family: "Century Schoolbook", Georgia, serif;
          font-size: clamp(14px, 2vw, 18px);
          font-weight: 600;
          text-decoration: none;
          border-radius: 999px;
          transition: all 0.3s ease;
          opacity: 0;
          visibility: hidden;
          cursor: pointer;
          user-select: none;
        }
        .hero.ready .hero__btn {
          opacity: 1;
          visibility: visible;
          animation: taglineUp 1s cubic-bezier(0.19, 1, 0.22, 1) both;
          animation-delay: 0.4s;
        }
        .hero__btn:hover {
          background: transparent;
          color: #04a8c1ff;
        }

        .hero {
          position: relative;
          min-height: 100svh;
          padding: clamp(16px, 2vw, 32px);
          color: white;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          overflow: hidden;
          isolation: isolate;
          opacity: 0;
          transform: translateY(40px);
          transition: opacity 1s ease, transform 1s cubic-bezier(0.19, 1, 0.22, 1);
        }
        .hero.begin {
          animation: slideCardUp 1s cubic-bezier(0.19, 1, 0.22, 1) both;
          border-radius: 20px;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
          background: rgba(0, 0, 0, 0.25);
          backdrop-filter: blur(6px);
        }
        .hero::before {
          content: "";
          position: absolute;
          inset: -6%;
          background-image: var(--bg-img);
          background-size: cover;
          background-position: center;
          filter: blur(2px) brightness(0.6);
          transform: scale(1.06);
          z-index: -2;
        }
        .hero::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            rgba(0, 0, 0, 0.65),
            rgba(0, 0, 0, 0.2)
          );
          z-index: -1;
        }

        .hero__title {
          font-family: "Century Schoolbook", Georgia, serif;
          font-weight: 400;
          font-size: clamp(32px, 7vw, 80px);
          line-height: 1.1;
          margin: 0;
          text-shadow: 0 6px 20px rgba(0, 0, 0, 0.55);
        }
        .char.first {
          color: #fff;
        }
        .char.second {
          color: #04a8c1ff;
        }
        .char {
          display: inline-block;
          transform: translateY(-110%);
          opacity: 0;
        }
        .hero.begin .char {
          animation: charDrop 0.9s cubic-bezier(0.19, 1, 0.22, 1) both;
          animation-delay: calc(var(--i) * 60ms);
        }

        @keyframes slideCardUp {
        from {
          opacity: 0;
          transform: translateY(80px) scale(0.96) rotateX(6deg);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1) rotateX(0deg);
        }
      }

        @keyframes charDrop {
          from {
            transform: translateY(-90%);
            opacity: 0;
          }
          60% {
            transform: translateY(8%);
            opacity: 0.8;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        /* ------------ Netflix Gate ------------ */
        .gate {
          position: relative;
          min-height: 100svh;
          display: grid;
          place-items: center;
          padding: clamp(24px, 4vw, 48px);
          opacity: 0;
          transform: translateY(56px);
          transition: opacity 900ms ease, transform 900ms cubic-bezier(0.19, 1, 0.22, 1);
          overflow: hidden;
          isolation: isolate; 
        }
        .gate.reveal {
          animation: cardEnter 1.2s cubic-bezier(0.19, 1, 0.22, 1) both;
          opacity: 1;
          transform: translateY(0);
        }
        .gate::before {
          content: "";
          position: absolute;
          inset: -6%;
          background-image: var(--bg-img);
          background-size: cover;
          background-position: center;
          filter: blur(14px) saturate(1.1) brightness(var(--bg-brightness));
          transform: scale(1.05);
          z-index: -2;
        }
        .gate.dark {
          --gate-fg: #ffffff;
          --tile-surface: rgba(255, 255, 255, 0.05);
          --tile-surface-hover: rgba(255, 255, 255, 0.15);
          --tile-border: rgba(255, 255, 255, 0.2);
        }
        .gate.dark::after {
          content: "";
          position: absolute;
          inset: 0;
          background: radial-gradient(
              1200px 600px at 50% 120%,
              rgba(0, 0, 0, 0.9),
              transparent 65%
            ),
            linear-gradient(to bottom, rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0.85));
          z-index: -1;
        }

        .gate__panel {
          animation: cardEnter 1.2s cubic-bezier(0.19, 1, 0.22, 1) both;
          width: min(1100px, 92vw);
          text-align: center;
          color: var(--gate-fg);
        }
        .gate__title {
          font-family: "Century Schoolbook", Georgia, serif;
          font-weight: 500;
          font-size: clamp(28px, 6vw, 56px);
          margin: 0 0 clamp(18px, 3vh, 28px);
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: clamp(16px, 2.5vw, 28px);
          justify-items: center;
        }

        .profile {
          background: transparent;
          border: 0;
          padding: 0;
          text-align: center;
          color: inherit;
          cursor: pointer;
        }

        .avatar {
          display: grid;
          place-items: center;
          width: min(180px, 28vw);
          aspect-ratio: 1/1;
          border-radius: 8px;
          overflow: hidden;
          background: var(--tile-surface);
          border: 1px solid var(--tile-border);
          transition: transform 200ms ease, background 200ms ease;
        }
        .avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .avatar--mono {
          font-size: clamp(28px, 6vw, 42px);
          font-weight: 700;
          color: #fff;
          background: radial-gradient(
              circle at 30% 30%,
              hsl(var(--h) 70% 55% / 0.95),
              hsl(calc(var(--h) + 20) 80% 45% / 0.95)
            ),
            var(--tile-surface);
        }
        .profile:hover .avatar {
          transform: translateY(-4px) scale(1.02);
          background: var(--tile-surface-hover);
        }
        .label {
          display: inline-block;
          margin-top: 10px;
          font-size: clamp(12px, 2.2vw, 16px);
          opacity: 0.9;
        }
        .manage {
          margin-top: clamp(22px, 5vh, 36px);
          padding: 10px 18px;
          background: transparent;
          color: var(--gate-fg);
          border: 1px solid currentColor;
          border-radius: 4px;
          font-size: clamp(12px, 2vw, 14px);
          opacity: 0.85;
          cursor: pointer;
        }
      `}</style>
    </>
  );
}
