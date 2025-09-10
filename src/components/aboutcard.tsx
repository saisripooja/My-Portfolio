// src/app/about/page.tsx
"use client";
import React from "react";

export default function AboutPage(): JSX.Element {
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
      {/* subtle overlay to ensure contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ backgroundColor: "rgba(0,0,0,0.30)", pointerEvents: "none" }}
      />

      <div className="relative z-10 w-full max-w-3xl">
        {/* translucent white card with blur */}
        <div
          className="mx-auto rounded-2xl p-8 sm:p-12 shadow-xl"
          style={
            {
              backgroundColor: "rgba(255, 255, 255, 0.59)", // visible even if backdrop-filter unsupported
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            } as React.CSSProperties
          }
        >
          <h2 className="text-4xl font-bold mb-4 text-slate-900">I'm</h2>

          <p className="text-lg text-slate-700 leading-relaxed">
            <strong className="font-bold">P. Sai Sri Pooja,</strong> you might know me as an engineer by training, but I am a creator at heart.
            <br />
            I tinker through many disciplines,
            <br />
            learn fast;
            <br />
            <br />
            to the things I love: turning hobbies into purpose,
            <br />
            and crafting thoughtful interactions.
            <br />
          </p>

          <div className="mt-8 grid sm:grid-cols-2 gap-6">
            <div className="text-left">
              <h3 className="font-semibold text-slate-900">Location</h3>
              <p className="text-sm text-slate-500">Hyderabad, India</p>
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-slate-900">Available for</h3>
              <p className="text-sm text-slate-500">Freelance / Full-time</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
