"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import "./StarbucksNavbar.css";
import ContactCard from "./ContactCard";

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
      <div className="logo">Pooja</div>
      <ul className="nav-links">
        <li>About</li>
        <li>Domains</li>
        <li>My Works</li>
      </ul>
      <button 
      type = "button"
      onClick={() => document.dispatchEvent(new Event("open-contact"))}
      className="contact-btn">Contact</button>
    </motion.div>
  );
};

export default StarbucksNavbar;
