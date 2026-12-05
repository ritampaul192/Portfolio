"use client";

import React, { useEffect, useState } from "react";
import { Eye, EyeOff, Terminal } from "lucide-react";
import { SpatialCanvas } from "@/components/canvas/SpatialCanvas";
import { TimelineSection, TimelineItem } from "@/components/sections/TimelineSection";
import { ProjectsSection, ProjectItem } from "@/components/sections/ProjectsSection";
import { ContactSection } from "@/components/sections/ContactSection";

export default function PortfolioPage() {
  const [inspectMode, setInspectMode] = useState(false);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  useEffect(() => {
    fetch("/api/portfolio")
      .then((res) => res.json())
      .then((data) => {
        if (data.timeline) setTimeline(data.timeline);
        if (data.projects) setProjects(data.projects);
      })
      .catch((err) => console.error("Failed to fetch portfolio content:", err));
  }, []);

  return (
    <main id="portfolio-scroll-root" className="relative min-h-screen text-zinc-100">
      {/* Fixed 3D Spatial Viewport (Swap to /models/final-avatar.glb when ready) */}
      <SpatialCanvas modelUrl="/models/base-avatar.glb" inspectMode={inspectMode} />

      {/* Top Glassmorphic HUD Navigation */}
      <header className="fixed top-5 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-5xl">
        <nav className="glass-panel rounded-full px-6 py-3 flex items-center justify-between">
          <a href="#hero" className="flex items-center gap-2 font-heading font-bold tracking-tight text-white">
            <Terminal className="w-4 h-4 text-accent" />
            <span>RITAM.PAUL</span>
          </a>

          <div className="hidden sm:flex items-center gap-7 font-mono text-xs tracking-wider uppercase text-zinc-300">
            <a href="#timeline" className="hover:text-accent transition">Timeline</a>
            <a href="#projects" className="hover:text-accent transition">Builds</a>
            <a href="#contact" className="hover:text-accent transition">Contact</a>
          </div>

          <button
            onClick={() => setInspectMode((prev) => !prev)}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-mono text-[11px] tracking-widest uppercase border transition cursor-pointer ${
              inspectMode
                ? "bg-accent text-obsidian border-accent font-semibold"
                : "bg-white/5 text-accent border-accent/30 hover:border-accent"
            }`}
          >
            {inspectMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {inspectMode ? "Exit Inspect" : "Inspect Avatar"}
          </button>
        </nav>
      </header>

      {/* Main Content Layers (Hidden cleanly when user enters 360° Inspect Mode) */}
      <div
        className={`transition-opacity duration-500 ${
          inspectMode ? "opacity-10 pointer-events-none" : "opacity-100"
        }`}
      >
        {/* 01 // Hero Section */}
        <section
          id="hero"
          className="relative z-10 min-h-screen flex items-center px-6 md:px-16 max-w-7xl mx-auto pointer-events-none"
        >
          <div className="max-w-lg pointer-events-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel font-mono text-[11px] tracking-widest uppercase text-accent">
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              AI/ML & FULL-STACK ARCHITECT
            </div>

            <h1 className="font-heading text-5xl md:text-6xl font-bold tracking-tight mt-5 leading-[1.08]">
              Building Intelligent <span className="text-accent">Spatial</span> & Edge Systems.
            </h1>

            <p className="text-zinc-400 text-base mt-5 leading-relaxed">
              B.Tech CSE (AI & ML) engineer crafting physics-informed machine learning pipelines, real-time IoT telemetry, and interactive 3D web experiences.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-8">
              <a
                href="#projects"
                className="px-6 py-3 rounded-xl bg-accent text-obsidian font-heading font-semibold text-sm hover:brightness-110 transition"
              >
                Explore Builds
              </a>
              <a
                href="#contact"
                className="px-6 py-3 rounded-xl glass-panel font-heading font-medium text-sm text-white hover:border-accent/50 transition"
              >
                Get in Touch
              </a>
            </div>
          </div>
        </section>

        {/* 02 // Scrollytelling Timeline Section */}
        <TimelineSection items={timeline} />

        {/* 03 // Featured Projects Section */}
        <ProjectsSection projects={projects} />

        {/* 04 // Working Contact Form Section */}
        <ContactSection />
      </div>
    </main>
  );
}