"use client";

import React, { useState } from "react";
import { SpatialCanvas } from "@/components/canvas/SpatialCanvas";

export default function HomePage() {
  const [inspectMode, setInspectMode] = useState(false);

  return (
    <main
      id="portfolio-scroll-root"
      className="relative min-h-[350vh] text-zinc-100"
    >
      {/* Fixed 3D Avatar Viewport */}
      <SpatialCanvas modelUrl="/models/base-avatar.glb" inspectMode={inspectMode} />

      {/* Floating Inspect Toggle */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setInspectMode((prev) => !prev)}
          className="glass-panel px-5 py-2.5 rounded-full font-mono text-xs tracking-widest uppercase text-accent hover:border-accent/50 transition"
        >
          {inspectMode ? "Exit Inspect Mode" : "Inspect 3D Avatar"}
        </button>
      </div>

      {/* Temporary Scroll Sections to Test GSAP Choreography */}
      <section className="relative z-10 h-screen flex items-center px-10 pointer-events-none">
        <div className="glass-panel p-6 rounded-2xl max-w-md">
          <p className="font-mono text-xs text-accent uppercase tracking-widest">01 // Hero</p>
          <h1 className="font-heading text-3xl font-bold mt-2">Move your cursor</h1>
          <p className="text-sm text-zinc-400 mt-1">
            The avatar tracks your pointer, blinks, and shifts position as you scroll down.
          </p>
        </div>
      </section>

      <section className="relative z-10 h-screen flex items-center px-10 pointer-events-none">
        <div className="glass-panel p-6 rounded-2xl max-w-md">
          <p className="font-mono text-xs text-accent uppercase tracking-widest">02 // Timeline Beat</p>
          <p className="text-sm text-zinc-400 mt-1">Avatar shifts right to make room for timeline cards.</p>
        </div>
      </section>

      <section className="relative z-10 h-screen flex items-center justify-end px-10 pointer-events-none">
        <div className="glass-panel p-6 rounded-2xl max-w-md">
          <p className="font-mono text-xs text-accent uppercase tracking-widest">03 // Projects Beat</p>
          <p className="text-sm text-zinc-400 mt-1">Avatar shifts left to balance project cards.</p>
        </div>
      </section>
    </main>
  );
}