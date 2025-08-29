"use client";

import React, { useState, useEffect } from "react";

export default function ContactCard() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const openHandler = () => setOpen(true);
    document.addEventListener("open-contact", openHandler);
    return () => document.removeEventListener("open-contact", openHandler);
  }, []);

  return (
    <>
      {/* Overlay */}
      <div className={`overlay ${open ? "show" : ""}`}>
        <aside className={`contact-drawer ${open ? "slide-in" : ""}`}>
          {/* Close Button */}
          <button className="close-btn" onClick={() => setOpen(false)}>
            ✕
          </button>

          <div className="card">
            <h2>Get in Touch</h2>
            <p>
              Feel free to reach out for collaborations, projects, or just to say hi!
            </p>
            <ul>
            <li>
                <strong>Email:</strong>{" "}
                <a href="mailto:saisripoojapentapati@gmail.com">
                saisripoojapentapati@gmail.com
                </a>
            </li>
            <li>
                <strong>LinkedIn:</strong>{" "}
                <a href="https://www.linkedin.com/in/sai-sri-pooja-pentapati">                
                Sai Sri Pooja
                </a>
            </li>
            <li>
                <strong>Location:</strong> Hyderabad, India
            </li>
            </ul>

          </div>
        </aside>
      </div>

      <style jsx>{`
        /* Overlay that blurs the background */
        .overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(6px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.4s ease;
          z-index: 999;
        }
        .overlay.show {
          opacity: 1;
          pointer-events: auto;
        }

        /* Sidebar drawer */
        .contact-drawer {
          position: fixed;
          top: 0;
          right: -450px; /* hidden */
          height: 100vh;
          width: 450px;
          background: transparent; /* transparent drawer */
          display: flex;
          align-items: center;
          justify-content: center;
          transition: right 0.5s cubic-bezier(0.19, 1, 0.22, 1);
        }
        .contact-drawer.slide-in {
          right: 0;
        }

        /* Contact card inside drawer */
        .card {
          background: #111;
          border-radius: 16px;
          padding: 2rem;
          width: 85%;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
          color: #f5f5f5;
        }

        .card h2 {
          font-family: "Century Schoolbook", Georgia, serif;
          margin-bottom: 1rem;
          font-size: 2rem;
          color: #04a8c1ff; /* teal */
        }
        .card p {
          margin-bottom: 1.5rem;
          font-size: 1rem;
          color: #ccc;
        }
        .card ul {
          list-style: none;
          padding: 0;
        }
        .card li {
          margin-bottom: 0.8rem;
          font-size: 1rem;
          color: #eee;
        }

        /* Close button */
        .close-btn {
          position: absolute;
          left: -50px; /* floats outside drawer */
          background: transparent;
          border: none;
          color: #fff;
          font-size: 2.2rem;
          cursor: pointer;
          transition: transform 0.3s ease;
        }
        .close-btn:hover {
          transform: rotate(90deg);
        }
      `}</style>
    </>
  );
}
