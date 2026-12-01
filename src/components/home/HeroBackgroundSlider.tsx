"use client";

import { useState, useEffect } from "react";

const HERO_SLIDES = [
  {
    src: "/brand/hero-1.jpg",
    alt: "Penyaluran bantuan sosial Ar-Rahmah Care kepada keluarga penerima manfaat",
  },
  {
    src: "/brand/hero-2.jpg",
    alt: "Relawan Ar-Rahmah Care menyalurkan paket sembako untuk lansia",
  },
  {
    src: "/brand/hero-3.jpg",
    alt: "Kebahagiaan penerima manfaat program kepedulian Ar-Rahmah Care",
  },
];

export function HeroBackgroundSlider() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {/* Background Slides with Smooth 3s Crossfade */}
      <div className="absolute inset-0 z-0 overflow-hidden select-none pointer-events-none">
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-in-out ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
              loading={index === 0 ? "eager" : "lazy"}
            />
          );
        })}

        {/* Soft Gradient Overlay so Hero Text & Card remain ultra-legible */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-white/40 lg:via-white/80 lg:to-white/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/70 via-transparent to-white/30" />
      </div>

      {/* Subtle Slide Indicators at Bottom Center */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {HERO_SLIDES.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            aria-label={`Slide ${index + 1}`}
            onClick={() => setActiveIndex(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === activeIndex
                ? "w-6 bg-brand-sky-dark shadow-xs"
                : "w-2 bg-slate-300/90 hover:bg-brand-sky"
            }`}
          />
        ))}
      </div>
    </>
  );
}
