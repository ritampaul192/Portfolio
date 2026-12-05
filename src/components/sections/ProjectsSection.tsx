"use client";

import React from "react";
import { ArrowUpRight, GitBranch } from "lucide-react";

export interface ProjectItem {
  _id: string;
  title: string;
  tagline: string;
  description: string;
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export function ProjectsSection({ projects }: { projects: ProjectItem[] }) {
  return (
    <section
      id="projects"
      className="relative z-10 min-h-screen py-28 px-6 md:px-16 max-w-7xl mx-auto flex justify-end"
    >
      {/* Right-aligned container balancing the avatar on the left */}
      <div className="w-full max-w-2xl">
        <p className="font-mono text-xs tracking-[0.25em] uppercase text-accent">
          03 // DEPLOYED SYSTEMS
        </p>
        <h2 className="font-heading text-4xl md:text-5xl font-bold tracking-tight mt-2">
          Selected Builds
        </h2>
        <p className="text-zinc-400 text-sm mt-3">
          Full-stack platforms, edge telemetry pipelines, and machine learning architectures.
        </p>

        <div className="grid grid-cols-1 gap-5 mt-10">
          {projects.map((project) => (
            <article
              key={project._id}
              className="glass-panel group rounded-2xl p-6 transition duration-300 hover:border-accent/45 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                    {project.tagline}
                  </p>
                  <h3 className="font-heading text-2xl font-semibold text-white mt-1 group-hover:text-accent transition-colors">
                    {project.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="GitHub Repository"
                      className="p-2 rounded-lg bg-white/5 border border-white/10 text-zinc-300 hover:text-accent hover:border-accent/40 transition"
                    >
                      <GitBranch className="w-4 h-4" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Live Deployment"
                      className="p-2 rounded-lg bg-white/5 border border-white/10 text-zinc-300 hover:text-accent hover:border-accent/40 transition"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>

              <p className="text-sm text-zinc-300/90 mt-3 leading-relaxed">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-2 mt-5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-accent/10 border border-accent/20 text-accent"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}