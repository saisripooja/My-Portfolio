import Hero from "@/components/Hero";
import ContactCard from "@/components/ContactCard";
import HeroTitle from "@/components/HeroTitle";
import StarbucksNavbar from "@/components/StarbucksNavbar";
import React from "react";
import ImageCarousel from "@/components/ImageCarousel";
import AboutPage from "@/components/aboutcard"
import SkillsPage from "@/components/skillspage"

export default function Home() {
  return (
    <>
      {" "}
      <Hero /> <ContactCard /><AboutPage /> <ImageCarousel /> <SkillsPage /> <HeroTitle /> {" "}
      <StarbucksNavbar />
      <section id="about"></section>
      <section id="domains">
      </section>
      <section id="Skills"></section>{" "}
    </>
  );
}
