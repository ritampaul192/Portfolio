"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

gsap.registerPlugin(ScrollTrigger);

export interface TimelineItem {
  _id: string;
  year: string;
  phase: string;
  title: string;
  organization?: string;
  description: string;
  tags: string[];
}

export function TimelineSection({ items }: { items: TimelineItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: "top center",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 65%",
              end: "bottom 75%",
              scrub: 0.8,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>(".timeline-card").forEach((card, i) => {
        const fromX = i % 2 === 0 ? -36 : 36;
        gsap.fromTo(
          card,
          { opacity: 0, x: fromX },
          {
            opacity: 1,
            x: 0,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 84%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [items]);

  return (
    <section
      id="timeline"
      ref={sectionRef}
      className="relative z-10 min-h-screen py-28 px-6 md:px-14 max-w-6xl mx-auto"
    >
      {/* Centered Header */}
      <div className="text-center max-w-2xl mx-auto">
        <p className="font-mono text-xs tracking-[0.25em] uppercase text-accent">
          02 // CHRONOLOGY & TELEMETRY
        </p>
        <h2 className="font-heading text-4xl md:text-5xl font-bold tracking-tight mt-2 bg-gradient-to-r from-cyan-300 via-white to-violet-400 bg-clip-text text-transparent">
          Engineering Timeline
        </h2>
        <p className="font-sans text-zinc-300 text-sm mt-3 leading-[1.65]">
          From core AI/ML foundations to national hackathon finalists and autonomous edge systems.
        </p>
      </div>

      {/* Centered Spine with Alternating Left/Right Milestone Cards */}
      <div className="relative mt-16">
        {/* Background Center Track (Left-aligned on mobile, center-aligned on desktop) */}
        <div className="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-2 bottom-2 w-[2px] bg-white/10" />
        {/* Animated Electric Cyan Progress Line */}
        <div
          ref={lineRef}
          className="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-2 bottom-2 w-[2px] bg-accent shadow-[0_0_12px_var(--accent-primary)]"
        />

        <div className="space-y-10">
          {items.map((item, idx) => {
            const isLeft = idx % 2 === 0;

            return (
              <div
                key={item._id}
                className={`timeline-card relative flex items-center ${
                  isLeft ? "md:justify-start" : "md:justify-end"
                }`}
              >
                {/* Glowing Node Dot on Spine */}
                <span className="absolute left-[10px] md:left-1/2 md:-translate-x-1/2 top-7 h-3.5 w-3.5 rounded-full bg-obsidian border-2 border-accent shadow-[0_0_12px_var(--accent-primary)] z-10" />

                {/* Card Container (Half width on desktop, full width offset on mobile) */}
                <div
                  className={`w-full pl-12 md:pl-0 md:w-[calc(50%-2.25rem)] ${
                    isLeft ? "md:pr-0" : "md:pl-0"
                  }`}
                >
                  <SpotlightCard className="p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs tracking-widest uppercase text-accent">
                        {item.year} // {item.phase}
                      </span>
                      {item.organization && (
                        <span className="font-mono text-[11px] text-zinc-400">
                          {item.organization}
                        </span>
                      )}
                    </div>

                    <h3 className="font-heading text-xl font-semibold text-white mt-2">
                      {item.title}
                    </h3>
                    <p className="font-sans text-sm text-zinc-300 mt-2.5 leading-[1.65]">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap gap-2 mt-4">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[11px] px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </SpotlightCard>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}