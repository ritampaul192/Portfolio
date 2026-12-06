"use client";

import React, { useEffect, useRef } from "react";
import { ArrowUpRight, GitBranch, ExternalLink } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

gsap.registerPlugin(ScrollTrigger);

export interface ProjectItem {
  _id: string;
  title: string;
  tagline: string;
  description: string;
  techStack: string[];
  thumbnailUrl?: string;
  githubUrl?: string;
  liveUrl?: string;
}

export function ProjectsSection({ projects }: { projects: ProjectItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".project-card").forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            delay: (i % 3) * 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [projects]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative z-10 min-h-screen py-28 px-6 md:px-14 max-w-7xl mx-auto"
    >
      <div className="text-center max-w-2xl mx-auto">
        <p className="font-mono text-xs tracking-[0.25em] uppercase text-accent">
          03 // DEPLOYED SYSTEMS
        </p>
        <h2 className="font-heading text-4xl md:text-5xl font-bold tracking-tight mt-2 bg-gradient-to-r from-violet-400 via-white to-cyan-300 bg-clip-text text-transparent">
          My Projects
        </h2>
        <p className="font-sans text-zinc-300 text-sm mt-3 leading-[1.65]">
          Full-stack platforms, edge telemetry pipelines, and machine learning architectures.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-14">
        {projects.map((project) => {
          const primaryLink = project.liveUrl || project.githubUrl;

          return (
            <article key={project._id} className="project-card flex">
              <SpotlightCard className="group flex flex-col w-full">
                {/* 16:10 Project Thumbnail Preview */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-950 border-b border-white/10">
                  {project.thumbnailUrl ? (
                    <img
                      src={project.thumbnailUrl}
                      alt={project.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center font-mono text-xs text-zinc-500">
                      NO PREVIEW
                    </div>
                  )}

                  {/* Quick Hover Action Overlay */}
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Source Repository"
                        className="p-2 rounded-lg bg-obsidian/80 backdrop-blur-md border border-white/15 text-zinc-200 hover:text-accent hover:border-accent/50 transition"
                      >
                        <GitBranch className="w-4 h-4" />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Open Live Project"
                        className="p-2 rounded-lg bg-obsidian/80 backdrop-blur-md border border-white/15 text-zinc-200 hover:text-accent hover:border-accent/50 transition"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-6 flex flex-col flex-1">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-accent">
                    {project.tagline}
                  </p>

                  <h3 className="font-heading text-xl font-bold text-white mt-1.5 group-hover:text-accent transition-colors">
                    {primaryLink ? (
                      <a href={primaryLink} target="_blank" rel="noreferrer">
                        {project.title}
                      </a>
                    ) : (
                      project.title
                    )}
                  </h3>

                  <p className="font-sans text-sm text-zinc-300 mt-2.5 leading-[1.65] line-clamp-4 flex-1">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-white/5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Launch Working Project
                    </a>
                  )}
                </div>
              </SpotlightCard>
            </article>
          );
        })}
      </div>
    </section>
  );
}