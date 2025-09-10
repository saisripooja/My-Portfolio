"use client";

import React, { useRef, useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Pagination, Autoplay } from "swiper/modules";
import { TextGenerateEffect } from "@/ui/TextGenerateEffect";
import { ShootingStars } from "@/ui/shooting-stars";
import { StarsBackground } from "@/ui/stars-background";

import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";

import "./ImageCarousel.css";

// Import Kode Mono font directly
import { Kode_Mono } from "next/font/google";
const kodeMono = Kode_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const images = [
  "/images/imagecCar1.png",
  "/images/imagecCar2.png",
  "/images/imagecCar3.png",
  "/images/imagecCar4.png",
  "/images/imagecCar5.png",
  "/images/imagecCar6.png",
  "/images/imagecCar7.png",
];

const ImageCarousel = () => {
  const swiperRef = useRef(null);
  const headingRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.5 } // 👈 adjust: 0.5 means 50% visible
    );

    if (headingRef.current) {
      observer.observe(headingRef.current);
    }

    return () => {
      if (headingRef.current) {
        observer.unobserve(headingRef.current);
      }
    };
  }, []);

  return (
    <div className="relative h-screen w-screen bg-black overflow-hidden">
      <section
        id="domains"
        className="relative h-screen w-screen bg-black overflow-hidden"
      >
        {/* Background layers */}
        <StarsBackground variant="cosmic" />
        <ShootingStars />

        {/* Foreground content */}
        <div className="relative z-10 h-full w-full flex flex-col items-center justify-center">
          {/* Heading with Kode Mono */}
          <div ref={headingRef} className={`mt-16 mb-24 ${kodeMono.className}`}>
            {isVisible && (
              <TextGenerateEffect
                words="An engineering mind, a creator's spirit."
                className="text-white text-4xl text-center"
                filter={true}
                duration={0.6}
              />
            )}
          </div>

          {/* Carousel */}
          <div className="w-full px-8">
            <Swiper
              ref={swiperRef}
              effect="coverflow"
              grabCursor
              slidesPerView={3}
              loop={true}
              spaceBetween={35}
              initialSlide={0}
              autoplay={{
                delay: 2500,
                disableOnInteraction: false,
              }}
              breakpoints={{
                320: { slidesPerView: 1.2, spaceBetween: -20 },
                640: { slidesPerView: 2, spaceBetween: -40 },
                1024: { slidesPerView: 3, spaceBetween: -50 },
              }}
              coverflowEffect={{
                rotate: 50,
                stretch: 55,
                depth: 150,
                modifier: 1,
                slideShadows: true,
              }}
              pagination={{ clickable: true }}
              modules={[EffectCoverflow, Pagination, Autoplay]}
              className="swiper-container"
            >
              {images.map((src, i) => (
                <SwiperSlide key={i} className="swiper-slide">
                  <img
                    src={src}
                    alt={`Slide ${i + 1}`}
                    className="carousel-image"
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ImageCarousel;
