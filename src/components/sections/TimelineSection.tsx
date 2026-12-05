"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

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
      // Animate the vertical spine progress line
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

      // Stagger-reveal each timeline milestone card
      gsap.utils.toArray<HTMLElement>(".timeline-card").forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0, x: -30 },
          {
            opacity: 1,
            x: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 82%",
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
      className="relative z-10 min-h-screen py-28 px-6 md:px-16 max-w-7xl mx-auto"
    >
      {/* Left-aligned container so the 3D Avatar occupies the right viewport cleanly */}
      <div className="max-w-xl">
        <p className="font-mono text-xs tracking-[0.25em] uppercase text-accent">
          02 // CHRONOLOGY & TELEMETRY
        </p>
        <h2 className="font-heading text-4xl md:text-5xl font-bold tracking-tight mt-2">
          Engineering Timeline
        </h2>
        <p className="text-zinc-400 text-sm mt-3 leading-relaxed">
          From core AI/ML foundations to national hackathon finalists and autonomous edge systems.
        </p>

        {/* Timeline Spine + Milestone Cards */}
        <div className="relative mt-12 pl-8">
          {/* Background Track Line */}
          <div className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-white/10" />
          {/* Animated Electric Cyan Progress Line */}
          <div
            ref={lineRef}
            className="absolute left-[7px] top-2 bottom-2 w-[2px] bg-accent shadow-[0_0_12px_var(--accent-primary)]"
          />

          <div className="space-y-8">
            {items.map((item) => (
              <div key={item._id} className="timeline-card relative">
                {/* Glowing Node Dot */}
                <span className="absolute -left-[31px] top-6 h-3.5 w-3.5 rounded-full bg-obsidian border-2 border-accent shadow-[0_0_10px_var(--accent-primary)]" />

                <div className="glass-panel rounded-2xl p-6 transition hover:border-accent/40">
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
                  <p className="text-sm text-zinc-300/90 mt-2 leading-relaxed">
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
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}