"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const HeroSection = () => {
  const imageRef = useRef(null);

  useEffect(() => {
    const imageElement = imageRef.current;

    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const scrollThreshold = 100;

      if (scrollPosition > scrollThreshold) {
        imageElement.classList.add("scrolled");
      } else {
        imageElement.classList.remove("scrolled");
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="relative pt-40 pb-20 px-4 overflow-hidden">
      {/* Ambient glow blobs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-[#00e5ff]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-40 right-1/4 w-80 h-80 bg-[#bf5af2]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] h-64 bg-[#ff2d78]/8 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto text-center relative z-10">
        <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5 mb-6 text-sm text-muted-foreground">
          <span className="animate-pulse text-[#00ff88]">●</span>
          Built for teens who want to win at money
        </div>
        <h1 className="text-5xl md:text-8xl lg:text-[105px] pb-6 gradient-title font-extrabold tracking-tighter font-[family-name:var(--font-display)]">
          Level Up Your <br /> Money Game 🎮
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
          Your AI-powered finance sidekick. Track spending, crush budgets,
          learn investing — and earn XP along the way.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/dashboard">
            <Button size="lg" className="bg-gradient-to-r from-[#00e5ff] to-[#bf5af2] hover:opacity-90 text-[#0a0e1a] font-bold px-8 text-base">
              Start Playing 🚀
            </Button>
          </Link>
          <Link href="#features">
            <Button size="lg" variant="outline" className="border-white/10 hover:bg-white/5 text-foreground px-8 text-base">
              See Features
            </Button>
          </Link>
        </div>
        <div className="hero-image-wrapper mt-5 md:mt-0">
          <div ref={imageRef} className="hero-image">
            <Image
              src="/banner.jpeg"
              width={1280}
              height={720}
              alt="Dashboard Preview"
              className="rounded-2xl shadow-2xl border border-white/10 mx-auto"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;