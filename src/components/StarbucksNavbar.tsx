"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import "./StarbucksNavbar.css";

const StarbucksNavbar: React.FC = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // trigger after 100px scroll
      if (window.scrollY > 100) {
        setShow(true);
      } else {
        setShow(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.div
      className="navbar"
      initial={{ y: -80, opacity: 0 }}
      animate={show ? { y: 0, opacity: 1 } : { y: -80, opacity: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="logo">POOJA</div>
      <ul className="nav-links">
        <li>
          <a href="#about">About</a>
        </li>
        <li>
          <a href="#domains">Domains</a>
        </li>
        <li>
          <a href="#my-works">Skills</a>
        </li>
      </ul>
      <button
        type="button"
        onClick={() => document.dispatchEvent(new Event("open-contact"))}
        className="contact-btn"
      >
        Get in touch
      </button>
    </motion.div>
  );
};

export default StarbucksNavbar;
