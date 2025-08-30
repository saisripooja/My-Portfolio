"use client";

import React, { useEffect, useMemo, useState } from "react";
import { PRELOADER_DONE_EVENT } from "@/components/Preloader";

export default function HeroTitle() {
  const name = "P. SAI SRI POOJA";
  const chars = useMemo(() => Array.from(name), [name]);

  const [begin, setBegin] = useState(false);
  const [ready, setReady] = useState(false);
  const [runId] = useState(() => Date.now());
  const [showGate, setShowGate] = useState(false);

  const BG_IMAGE = "/images/me.jpg";

  // Preloader trigger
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

  // Gate reveal on scroll
  useEffect(() => {
    const onScroll = () => {
      const threshold = window.innerHeight * 0.18;
      setShowGate(window.scrollY > threshold);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sticky header trigger when hero leaves viewport
  useEffect(() => {
    const hero = document.querySelector(".hero");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        document.body.classList.toggle("scrolled", !entry.isIntersecting);
      },
      { threshold: 0.2 }
    );

    observer.observe(hero);
    return () => observer.disconnect();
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
        className={`hero relative z-10 ${begin ? "begin" : ""} ${ready ? "ready" : ""}`}
        role="banner"
        style={{ ["--bg-img" as any]: `url('${BG_IMAGE}')` }}
      >
        <div className="content">
          <h1 className="hero__title" aria-label="Hero title">
            <span aria-hidden="true" key={runId}>
              {chars.map((ch, i) => {
                const colorClass = i <= 9 ? "first" : "second";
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
            <p className="hero__tagline">The diversity within..</p>

            <a
              onClick={() => document.dispatchEvent(new Event("open-contact"))}
              className="hero__btn"
            >
              Contact →
            </a>
          </div>
        </div>
      </main>

      {/* STICKY HEADER */}
      <header className="sticky-header">
        <div className="header-left">POOJA</div>
        <nav className="header-right">
          <a href="#about">About</a>
          <button onClick={() => document.dispatchEvent(new Event("open-contact"))}>
            Contact
          </button>
        </nav>
      </header>

      {/* NETFLIX GATE */}
      <section
        className={`gate dark relative z-10 ${showGate ? "reveal" : ""}`}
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
                  style={{ ["--h" as any]: (idx * 55 + 180) % 360 }}
                >
                  {p.img ? (
                    <span className="avatar">
                      <img src={p.img} alt={`${p.name} profile`} />
                    </span>
                  ) : (
                    <span className="avatar avatar--mono">{p.name.charAt(0)}</span>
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
        body {
          margin-top: 40px;
        }

        /* Sticky Header */
        .sticky-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 50px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 16px;
          backdrop-filter: blur(12px);
          background: rgba(0, 0, 0, 0.35);
          color: white;
          transform: translateY(-100%);
          transition: transform 0.5s ease;
          z-index: 2000;
          border-bottom: 1px solid rgba(255, 255, 255, 0.15);
        }
        body.scrolled .sticky-header {
          transform: translateY(0);
        }
        .header-left {
          font-weight: bold;
          font-size: 18px;
          color: #04a8c1;
          transform: translateX(-60px);
          opacity: 0;
          transition: all 0.5s ease;
        }
        body.scrolled .header-left {
          transform: translateX(0);
          opacity: 1;
        }
        .header-right {
          display: flex;
          gap: 16px;
        }
        .header-right a,
        .header-right button {
          color: white;
          font-size: 14px;
          background: transparent;
          border: none;
          cursor: pointer;
        }
        .header-right button:hover,
        .header-right a:hover {
          color: #04a8c1;
        }

        /* Hero Section */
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
        }
        .hero.begin {
          animation: heroSlideUp 0.9s cubic-bezier(0.19, 1, 0.22, 1) both;
          border-radius: 20px;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
          background: rgba(0, 0, 0, 0.25);
          backdrop-filter: blur(6px);
        }

        /* removed ::before and ::after backgrounds */
        .hero::before {
          content: none;
        }
        .hero::after {
          content: none;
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
          animation: charSlideIn 0.9s cubic-bezier(0.19, 1, 0.22, 1) both;
          animation-delay: calc(var(--i) * 60ms);
        }

        .hero__tagline,
        .hero__btn {
          opacity: 0;
          transform: translateY(20px);
          visibility: hidden;
        }
        .hero.ready .hero__tagline,
        .hero.ready .hero__btn {
          opacity: 1;
          visibility: visible;
          animation: taglineUp 1s cubic-bezier(0.19, 1, 0.22, 1) both;
        }
        .hero.ready .hero__tagline {
          animation-delay: 0.2s;
        }
        .hero.ready .hero__btn {
          animation-delay: 0.6s;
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

        /* Netflix Gate */
        .gate {
          position: relative;
          min-height: 100svh;
          display: grid;
          place-items: center;
          padding: clamp(24px, 4vw, 48px);
          opacity: 0;
          transform: translateY(56px);
          transition: opacity 900ms ease,
            transform 900ms cubic-bezier(0.19, 1, 0.22, 1);
          overflow: hidden;
          isolation: isolate;
        }
        .gate.reveal {
          animation: cardEnter 1.2s cubic-bezier(0.19, 1, 0.22, 1) both;
          opacity: 1;
          transform: translateY(0);
        }

        /* removed gate::before background */
        .gate::before {
          content: none;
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
