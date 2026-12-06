"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  FileText,
  Mail,
  Terminal,
  BrainCircuit,
  Layers,
  ArrowUp,
  MapPin,
  Check,
  Copy,
} from "lucide-react";
import gsap from "gsap";
import { TimelineSection, TimelineItem } from "@/components/sections/TimelineSection";
import { ProjectsSection, ProjectItem } from "@/components/sections/ProjectsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

const SpatialCanvas = dynamic(
  () => import("@/components/canvas/SpatialCanvas").then((mod) => mod.SpatialCanvas),
  { ssr: false }
);

interface SiteSettingsData {
  email: string;
  resumeUrl: string;
  githubUrl: string;
  linkedinUrl: string;
}

const ROLES = ["AI ENGINEER", "FULL-STACK DEV", "ML ARCHITECT"];

function GithubIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export default function PortfolioPage() {
  const heroRef = useRef<HTMLElement>(null);
  const [timeline, setTimeline] = useState<TimelineItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [settings, setSettings] = useState<SiteSettingsData>({
    email: "ritamp192@gmail.com",
    resumeUrl: "/resume.pdf",
    githubUrl: "https://github.com/ritampaul192",
    linkedinUrl: "https://www.linkedin.com/in/ritam-paul-ai/",
  });
  const [roleIndex, setRoleIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Slow typewriter animation repeating every 14 seconds
  const [typedGreeting, setTypedGreeting] = useState("");
  const [typedFirst, setTypedFirst] = useState("");
  const [typedLast, setTypedLast] = useState("");
  const [typingStage, setTypingStage] = useState<"greeting" | "first" | "last" | "done">("greeting");

  const handleEmailClick = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(settings.email).catch(() => {});
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2600);
    }
  };

  useEffect(() => {
    const greetingText = "Hello! I'm";
    const firstText = "RITAM";
    const lastText = "PAUL";
    const totalChars = greetingText.length + firstText.length + lastText.length;

    let step = 0;
    let typeTimer: ReturnType<typeof setInterval>;
    let loopTimeout: ReturnType<typeof setTimeout>;

    const startTyping = () => {
      step = 0;
      setTypedGreeting("");
      setTypedFirst("");
      setTypedLast("");
      setTypingStage("greeting");

      typeTimer = setInterval(() => {
        step += 1;
        if (step <= greetingText.length) {
          setTypingStage("greeting");
          setTypedGreeting(greetingText.slice(0, step));
        } else if (step <= greetingText.length + firstText.length) {
          setTypingStage("first");
          setTypedFirst(firstText.slice(0, step - greetingText.length));
        } else if (step <= totalChars) {
          setTypingStage("last");
          setTypedLast(lastText.slice(0, step - greetingText.length - firstText.length));
        } else {
          setTypingStage("done");
          clearInterval(typeTimer);
          loopTimeout = setTimeout(startTyping, 14000);
        }
      }, 125);
    };

    startTyping();

    return () => {
      clearInterval(typeTimer);
      clearTimeout(loopTimeout);
    };
  }, []);

  useEffect(() => {
    fetch("/api/portfolio")
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (data.timeline) setTimeline(data.timeline);
        if (data.projects) setProjects(data.projects);
        if (data.settings) {
          setSettings((prev) => ({
            ...prev,
            ...data.settings,
            email: "ritamp192@gmail.com",
            githubUrl: "https://github.com/ritampaul192",
            linkedinUrl: "https://www.linkedin.com/in/ritam-paul-ai/",
          }));
        }
      })
      .catch((err) => console.error("Failed to fetch portfolio content:", err));
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger-right", {
        x: 32,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
        delay: 0.25,
        ease: "power3.out",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const socials = [
    { Icon: GithubIcon, href: settings.githubUrl, label: "GitHub" },
    { Icon: LinkedinIcon, href: settings.linkedinUrl, label: "LinkedIn" },
  ];

  return (
    <main id="portfolio-scroll-root" className="relative min-h-screen text-zinc-100">
      {/* One-Click Email Copy Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
          copiedEmail
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-3 pointer-events-none"
        }`}
      >
        <div className="glass-panel border border-accent/40 border-t-white/25 rounded-full px-4 py-2 flex items-center gap-2 shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
          <Check className="w-3.5 h-3.5 text-accent" />
          <span className="font-mono text-xs text-zinc-100">
            Copied <span className="text-accent">{settings.email}</span> to clipboard
          </span>
        </div>
      </div>

      {/* Top Glassmorphic Header */}
      <header className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-6xl">
        <nav className="glass-panel border-t-white/20 rounded-full px-6 py-3 flex items-center justify-between gap-4">
          <a
            href="#hero"
            className="flex items-center gap-2 font-heading font-bold tracking-tight text-white shrink-0"
          >
            <Terminal className="w-4 h-4 text-accent" />
            <span>RITAM.PAUL</span>
          </a>

          <div className="hidden md:flex items-center gap-7 font-mono text-xs tracking-wider uppercase text-zinc-300">
            <a
              href={`mailto:${settings.email}`}
              onClick={handleEmailClick}
              title="Click to copy & open mail client"
              className="hidden lg:inline-flex items-center gap-1.5 text-zinc-300 hover:text-accent transition lowercase group"
            >
              <Mail className="w-3.5 h-3.5 text-accent" />
              <span>{settings.email}</span>
              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-80 transition-opacity text-zinc-400" />
            </a>
            <span className="hidden lg:inline text-white/15">|</span>
            <a href="#timeline" className="hover:text-accent transition">
              Timeline
            </a>
            <a href="#projects" className="hover:text-accent transition">
              Projects
            </a>
            <a href="#contact" className="hover:text-accent transition">
              Contact
            </a>
          </div>

          <div className="flex items-center gap-2">
            {socials.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                title={label}
                className="p-2 rounded-full bg-white/5 border border-white/10 text-zinc-300 hover:text-accent hover:border-accent/40 transition"
              >
                <Icon className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </nav>
      </header>

      {/* 3D Spatial Canvas: Bounded Upper Stage on Mobile (<768px), Full Viewport on Desktop */}
      <SpatialCanvas modelUrl="/models/base-avatar.glb" />

      {/* Symmetric Split-Typography Hero */}
      <section
        id="hero"
        ref={heroRef}
        className="relative z-10 md:min-h-screen max-w-7xl mx-auto px-6 md:px-12 flex flex-col justify-between pt-2 md:pt-28 pb-12 pointer-events-none"
      >
        <div className="my-auto grid grid-cols-1 md:grid-cols-12 items-center gap-6">
          {/* Left Column: Typewriter Greeting & Name */}
          <div className="md:col-span-4 pointer-events-auto text-left min-h-[148px] md:min-h-[168px]">
            <p className="font-mono text-sm md:text-base tracking-wide text-violet-300 min-h-[24px]">
              {typedGreeting}
              {typingStage === "greeting" && (
                <span className="inline-block w-[2px] h-4 ml-1 bg-accent animate-pulse align-middle" />
              )}
            </p>
            <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight uppercase leading-[1.02] mt-2 text-white drop-shadow-[0_2px_16px_rgba(6,6,9,0.75)]">
              <span className="block min-h-[1.02em]">
                {typedFirst}
                {typingStage === "first" && (
                  <span className="inline-block w-[3px] h-11 ml-1 bg-accent animate-pulse align-middle" />
                )}
              </span>
              <span className="block min-h-[1.02em] bg-gradient-to-r from-white via-zinc-200 to-cyan-300 bg-clip-text text-transparent">
                {typedLast}
                {(typingStage === "last" || typingStage === "done") && (
                  <span className="inline-block w-[3px] h-11 ml-1.5 bg-accent animate-pulse align-middle" />
                )}
              </span>
            </h1>
          </div>

          {/* Center Column: Reserved Open Space for 3D Avatar */}
          <div className="hidden md:block md:col-span-4 h-72" />

          {/* Right Column: Kinetic Role Switcher */}
          <div className="md:col-span-4 pointer-events-auto md:text-right flex flex-col md:items-end mt-2 md:mt-0">
            <p className="hero-stagger-right font-mono text-sm md:text-base tracking-wide text-violet-300">
              An
            </p>
            <div className="hero-stagger-right mt-1">
              <p className="font-heading text-2xl sm:text-3xl lg:text-[2.1rem] font-bold tracking-tight uppercase text-violet-400/45 select-none">
                {ROLES[(roleIndex + 1) % ROLES.length]}
              </p>
              <p
                key={roleIndex}
                className="font-heading text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight uppercase text-white -mt-1 drop-shadow-[0_2px_16px_rgba(6,6,9,0.75)]"
              >
                {ROLES[roleIndex]}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Left Social Rail & Right Resume Button */}
        <div className="flex items-end justify-between mt-8 md:mt-0">
          <div className="hidden sm:flex flex-col gap-4 pointer-events-auto">
            {socials.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="text-zinc-400 hover:text-accent transition"
              >
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div>

          {settings.resumeUrl && (
            <a
              href={settings.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="pointer-events-auto ml-auto inline-flex items-center gap-2 font-mono text-xs tracking-[0.25em] uppercase text-zinc-200 hover:text-accent transition glass-panel border-t-white/20 px-5 py-3 rounded-full border border-accent/30 hover:-translate-y-0.5"
            >
              <span>RESUME</span>
              <FileText className="w-4 h-4 text-accent" />
            </a>
          )}
        </div>
      </section>

      {/* Core Engineering Pillars */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 md:px-14 pt-8 pb-10">
        <div className="mb-8 text-center md:text-left">
          <p className="font-mono text-xs tracking-[0.25em] uppercase text-accent">
            01 // CORE DISCIPLINES
          </p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight text-white mt-1.5">
            Applied Intelligence &amp; Full-Stack Execution
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SpotlightCard className="p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 font-mono text-xs text-accent uppercase tracking-widest">
                <BrainCircuit className="w-4 h-4" />
                APPLIED ML, NLP &amp; DECISION SYSTEMS
              </div>
              <h3 className="font-heading text-xl font-semibold text-white mt-2.5">
                Transformer Pipelines &amp; Predictive Modeling
              </h3>
              <p className="font-sans text-sm text-zinc-300 mt-2.5 leading-[1.65]">
                Prototyping semantic-similarity search engines, zero-shot NLP classifiers (Hugging Face, Sentence Transformers, XLM-RoBERTa), and spatiotemporal trajectory forecasting models that turn raw data into actionable workflows.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-white/10">
              {[
                "Python",
                "Hugging Face",
                "Sentence Transformers",
                "TensorFlow",
                "Scikit-learn",
                "NumPy & Pandas",
              ].map((skill) => (
                <span
                  key={skill}
                  className="font-mono text-[11px] px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-zinc-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </SpotlightCard>

          <SpotlightCard className="p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 font-mono text-xs text-accent uppercase tracking-widest">
                <Layers className="w-4 h-4" />
                FULL-STACK &amp; GEOSPATIAL APPLICATIONS
              </div>
              <h3 className="font-heading text-xl font-semibold text-white mt-2.5">
                Production Web Platforms &amp; ML Model Integration
              </h3>
              <p className="font-sans text-sm text-zinc-300 mt-2.5 leading-[1.65]">
                Designing responsive frontends, RESTful inference APIs, and role-based database architectures with React.js, Next.js App Router, Node.js, FastAPI, MongoDB Atlas, and interactive 3D/GIS map layers.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-white/10">
              {[
                "Next.js",
                "React.js",
                "FastAPI",
                "Node.js & Express",
                "MongoDB Atlas",
                "Three.js & QGIS",
              ].map((skill) => (
                <span
                  key={skill}
                  className="font-mono text-[11px] px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-zinc-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* 02 // Centered Zig-Zag Engineering Timeline */}
      <TimelineSection items={timeline} />

      {/* 03 // 3-Column Projects Grid */}
      <ProjectsSection projects={projects} />

      {/* 04 // Centered Contact Form */}
      <ContactSection />

      {/* Executive Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050609]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 md:px-14 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-3">
              <a
                href="#hero"
                className="inline-flex items-center gap-2 font-heading text-lg font-bold tracking-tight text-white"
              >
                <Terminal className="w-4 h-4 text-accent" />
                <span>RITAM.PAUL</span>
              </a>
              <p className="font-sans text-sm text-zinc-300 leading-[1.65] max-w-sm">
                B.Tech CSE (AI &amp; ML) undergraduate and 2x National Hackathon Finalist building applied NLP systems, predictive models, and full-stack web applications.
              </p>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 pt-1">
                <MapPin className="w-3.5 h-3.5 text-accent" />
                Kolkata, West Bengal, India
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-zinc-300">
                Navigation
              </p>
              <ul className="space-y-2 text-sm text-zinc-300">
                <li>
                  <a href="#hero" className="hover:text-accent transition">
                    Overview
                  </a>
                </li>
                <li>
                  <a href="#timeline" className="hover:text-accent transition">
                    Engineering Timeline
                  </a>
                </li>
                <li>
                  <a href="#projects" className="hover:text-accent transition">
                    Featured Projects
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-accent transition">
                    Direct Contact
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-zinc-300">
                Connect &amp; Credentials
              </p>
              <a
                href={`mailto:${settings.email}`}
                onClick={handleEmailClick}
                title="Click to copy & open mail client"
                className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-accent transition group"
              >
                <Mail className="w-4 h-4 text-accent" />
                <span>{settings.email}</span>
                <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 text-zinc-400 group-hover:text-accent transition" />
              </a>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={settings.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-zinc-300 hover:text-accent hover:border-accent/40 transition"
                >
                  <GithubIcon className="w-3.5 h-3.5" />
                  GitHub
                </a>
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-zinc-300 hover:text-accent hover:border-accent/40 transition"
                >
                  <LinkedinIcon className="w-3.5 h-3.5" />
                  LinkedIn
                </a>
                {settings.resumeUrl && (
                  <a
                    href={settings.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-accent/10 border border-accent/30 text-xs font-mono text-accent hover:bg-accent/20 transition"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Resume
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
            <p>© 2026 Ritam Paul. All rights reserved.</p>
            <a
              href="#hero"
              className="inline-flex items-center gap-1.5 font-mono text-zinc-300 hover:text-accent transition"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}