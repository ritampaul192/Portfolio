"use client";

import React, { useEffect, useState } from "react";
import { Lock, Plus, Trash2, Save, LogOut, Upload, CheckCircle2 } from "lucide-react";

interface ProjectForm {
  _id?: string;
  title: string;
  tagline: string;
  description: string;
  techStack: string;
  thumbnailUrl: string;
  githubUrl: string;
  liveUrl: string;
  order: number;
}

interface TimelineForm {
  _id?: string;
  year: string;
  phase: string;
  title: string;
  organization: string;
  description: string;
  tags: string;
  order: number;
}

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState<"projects" | "timeline" | "settings" | "messages">("projects");
  const [toast, setToast] = useState("");

  // Data states
  const [projects, setProjects] = useState<any[]>([]);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [settings, setSettings] = useState({
    email: "",
    resumeUrl: "",
    githubUrl: "",
    linkedinUrl: "",
    twitterUrl: "",
    instagramUrl: "",
  });

  // Editor form states
  const emptyProject: ProjectForm = {
    title: "",
    tagline: "",
    description: "",
    techStack: "",
    thumbnailUrl: "",
    githubUrl: "",
    liveUrl: "",
    order: 0,
  };
  const [projForm, setProjForm] = useState<ProjectForm>(emptyProject);

  const emptyTimeline: TimelineForm = {
    year: "2026",
    phase: "SYSTEMS",
    title: "",
    organization: "",
    description: "",
    tags: "",
    order: 0,
  };
  const [timeForm, setTimeForm] = useState<TimelineForm>(emptyTimeline);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function loadAllData() {
    const [portRes, msgRes] = await Promise.all([
      fetch("/api/portfolio"),
      fetch("/api/admin/messages"),
    ]);
    if (portRes.ok) {
      const pData = await portRes.json();
      setProjects(pData.projects || []);
      setTimeline(pData.timeline || []);
      if (pData.settings) setSettings(pData.settings);
    }
    if (msgRes.ok) {
      const mData = await msgRes.json();
      setMessages(mData.messages || []);
    }
  }

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthed(d.authenticated);
        if (d.authenticated) loadAllData();
      });
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthed(true);
      loadAllData();
    } else {
      setAuthError("Invalid admin key.");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthed(false);
  }

  // Compress uploaded thumbnail to WebP (~960x600) for clean MongoDB storage
  function handleThumbnailUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const targetW = 960;
        const targetH = Math.round((img.height / img.width) * targetW);
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressedDataUrl = canvas.toDataURL("image/webp", 0.82);
        setProjForm((prev) => ({ ...prev, thumbnailUrl: compressedDataUrl }));
        notify("Thumbnail compressed to WebP & ready to save");
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...projForm,
      techStack: projForm.techStack
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      featured: true,
    };

    const method = projForm._id ? "PUT" : "POST";
    const res = await fetch("/api/admin/projects", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setProjForm(emptyProject);
      await loadAllData();
      notify(projForm._id ? "Project updated" : "Project added");
    }
  }

  async function deleteProject(id: string) {
    await fetch(`/api/admin/projects?id=${id}`, { method: "DELETE" });
    await loadAllData();
    notify("Project deleted");
  }

  async function saveTimeline(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...timeForm,
      tags: timeForm.tags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const method = timeForm._id ? "PUT" : "POST";
    const res = await fetch("/api/admin/timeline", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setTimeForm(emptyTimeline);
      await loadAllData();
      notify(timeForm._id ? "Timeline milestone updated" : "Timeline milestone added");
    }
  }

  async function deleteTimeline(id: string) {
    await fetch(`/api/admin/timeline?id=${id}`, { method: "DELETE" });
    await loadAllData();
    notify("Timeline milestone deleted");
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) notify("Social links & profile settings saved");
  }

  if (authed === null) {
    return (
      <div className="min-h-screen flex items-center justify-center font-mono text-xs text-accent">
        VERIFYING SESSION...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <form onSubmit={handleLogin} className="glass-panel w-full max-w-sm rounded-3xl p-8">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-accent">
            <Lock className="w-4 h-4" />
            RESTRICTED CONSOLE
          </div>
          <h1 className="font-heading text-2xl font-bold mt-2">Admin Access</h1>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter ADMIN_SECRET_KEY"
            className="mt-5 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white focus:outline-none focus:border-accent"
          />
          {authError && <p className="text-xs font-mono text-rose-400 mt-2">{authError}</p>}
          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-accent text-obsidian font-heading font-semibold text-sm py-3 hover:brightness-110 transition cursor-pointer"
          >
            Unlock Editor
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-6xl mx-auto px-6 py-12 text-zinc-100">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent">
            SPATIAL CMS // MONGODB SYNCED
          </p>
          <h1 className="font-heading text-3xl font-bold mt-1">Portfolio Control Center</h1>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/"
            className="px-4 py-2 rounded-xl glass-panel font-mono text-xs text-zinc-300 hover:text-accent transition"
          >
            View Live Site
          </a>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 font-mono text-xs text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>

      {toast && (
        <div className="mt-4 flex items-center gap-2 font-mono text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3">
          <CheckCircle2 className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mt-6">
        {(["projects", "timeline", "settings", "messages"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider transition cursor-pointer ${
              tab === t
                ? "bg-accent text-obsidian font-semibold"
                : "glass-panel text-zinc-300 hover:border-accent/40"
            }`}
          >
            {t} {t === "messages" ? `(${messages.length})` : ""}
          </button>
        ))}
      </div>

      {/* TAB 1: PROJECTS EDITOR */}
      {tab === "projects" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <form onSubmit={saveProject} className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4 h-fit">
            <h2 className="font-heading text-xl font-bold">
              {projForm._id ? "Edit Project" : "Add New Project"}
            </h2>

            <input
              required
              placeholder="Project Title"
              value={projForm.title}
              onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              placeholder="Tagline (e.g., AI/ML + RK4 PHYSICS)"
              value={projForm.tagline}
              onChange={(e) => setProjForm({ ...projForm, tagline: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Description"
              value={projForm.description}
              onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Tech Stack (comma separated: Next.js, PyTorch, FastAPI)"
              value={projForm.techStack}
              onChange={(e) => setProjForm({ ...projForm, techStack: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Working Project Link (https://...)"
              value={projForm.liveUrl}
              onChange={(e) => setProjForm({ ...projForm, liveUrl: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="GitHub Repo Link (https://github.com/...)"
              value={projForm.githubUrl}
              onChange={(e) => setProjForm({ ...projForm, githubUrl: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
            />

            {/* Thumbnail Upload (stored in MongoDB) or URL */}
            <div className="space-y-2">
              <label className="flex items-center justify-center gap-2 w-full rounded-xl border border-dashed border-accent/40 bg-accent/5 py-3 px-4 font-mono text-xs text-accent cursor-pointer hover:bg-accent/10 transition">
                <Upload className="w-4 h-4" />
                Upload Thumbnail Image (Stored in MongoDB)
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailUpload}
                  className="hidden"
                />
              </label>
              <input
                placeholder="Or paste Thumbnail Image URL"
                value={projForm.thumbnailUrl}
                onChange={(e) => setProjForm({ ...projForm, thumbnailUrl: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-xs font-mono"
              />
              {projForm.thumbnailUrl && (
                <img
                  src={projForm.thumbnailUrl}
                  alt="Preview"
                  className="w-full aspect-[16/10] object-cover rounded-xl border border-white/10"
                />
              )}
            </div>

            <div className="flex items-center gap-3">
              <input
                type="number"
                placeholder="Order"
                value={projForm.order}
                onChange={(e) => setProjForm({ ...projForm, order: Number(e.target.value) })}
                className="w-24 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-accent text-obsidian font-heading font-semibold text-sm py-2.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {projForm._id ? "Update Project" : "Save Project"}
              </button>
              {projForm._id && (
                <button
                  type="button"
                  onClick={() => setProjForm(emptyProject)}
                  className="px-3 py-2.5 rounded-xl bg-white/5 text-xs font-mono"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {projects.map((p) => (
              <div key={p._id} className="glass-panel rounded-2xl p-4 flex items-center gap-4">
                {p.thumbnailUrl && (
                  <img
                    src={p.thumbnailUrl}
                    alt={p.title}
                    className="w-28 h-20 object-cover rounded-xl border border-white/10 shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-[10px] text-accent uppercase">{p.tagline}</p>
                  <h3 className="font-heading font-semibold text-white truncate">{p.title}</h3>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">{p.liveUrl || p.githubUrl}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setProjForm({
                        _id: p._id,
                        title: p.title,
                        tagline: p.tagline,
                        description: p.description,
                        techStack: (p.techStack || []).join(", "),
                        thumbnailUrl: p.thumbnailUrl || "",
                        githubUrl: p.githubUrl || "",
                        liveUrl: p.liveUrl || "",
                        order: p.order || 0,
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 font-mono text-xs hover:border-accent"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteProject(p._id)}
                    className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TIMELINE EDITOR */}
      {tab === "timeline" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          <form onSubmit={saveTimeline} className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4 h-fit">
            <h2 className="font-heading text-xl font-bold">
              {timeForm._id ? "Edit Milestone" : "Add Timeline Milestone"}
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <input
                required
                placeholder="Year (e.g., 2026)"
                value={timeForm.year}
                onChange={(e) => setTimeForm({ ...timeForm, year: e.target.value })}
                className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
              />
              <input
                required
                placeholder="Phase (e.g., HACKATHON)"
                value={timeForm.phase}
                onChange={(e) => setTimeForm({ ...timeForm, phase: e.target.value })}
                className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
              />
            </div>

            <input
              required
              placeholder="Milestone Title"
              value={timeForm.title}
              onChange={(e) => setTimeForm({ ...timeForm, title: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Organization / Event"
              value={timeForm.organization}
              onChange={(e) => setTimeForm({ ...timeForm, organization: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Description"
              value={timeForm.description}
              onChange={(e) => setTimeForm({ ...timeForm, description: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Tags (comma separated)"
              value={timeForm.tags}
              onChange={(e) => setTimeForm({ ...timeForm, tags: e.target.value })}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
            />

            <div className="flex items-center gap-3">
              <input
                type="number"
                placeholder="Order"
                value={timeForm.order}
                onChange={(e) => setTimeForm({ ...timeForm, order: Number(e.target.value) })}
                className="w-24 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-accent text-obsidian font-heading font-semibold text-sm py-2.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {timeForm._id ? "Update Milestone" : "Save Milestone"}
              </button>
              {timeForm._id && (
                <button
                  type="button"
                  onClick={() => setTimeForm(emptyTimeline)}
                  className="px-3 py-2.5 rounded-xl bg-white/5 text-xs font-mono"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {timeline.map((item) => (
              <div key={item._id} className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-accent">
                    {item.year} // {item.phase}
                  </p>
                  <h3 className="font-heading font-semibold text-white">{item.title}</h3>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{item.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() =>
                      setTimeForm({
                        _id: item._id,
                        year: item.year,
                        phase: item.phase,
                        title: item.title,
                        organization: item.organization || "",
                        description: item.description,
                        tags: (item.tags || []).join(", "),
                        order: item.order || 0,
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 font-mono text-xs hover:border-accent"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTimeline(item._id)}
                    className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SOCIALS & RESUME SETTINGS */}
      {tab === "settings" && (
        <form onSubmit={saveSettings} className="glass-panel max-w-xl rounded-2xl p-6 space-y-4 mt-8">
          <h2 className="font-heading text-xl font-bold">Socials, Email & Resume URL</h2>

          {(
            [
              ["email", "Display Email"],
              ["resumeUrl", "Resume URL (/resume.pdf or Drive link)"],
              ["githubUrl", "GitHub URL"],
              ["linkedinUrl", "LinkedIn URL"],
              ["twitterUrl", "X (Twitter) URL"],
              ["instagramUrl", "Instagram URL"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block font-mono text-[11px] uppercase text-zinc-400 mb-1">
                {label}
              </label>
              <input
                value={settings[key] || ""}
                onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm"
              />
            </div>
          ))}

          <button
            type="submit"
            className="flex items-center justify-center gap-2 w-full rounded-xl bg-accent text-obsidian font-heading font-semibold text-sm py-3 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Profile Settings
          </button>
        </form>
      )}

      {/* TAB 4: CONTACT MESSAGES INBOX */}
      {tab === "messages" && (
        <div className="space-y-4 mt-8 max-w-3xl">
          {messages.length === 0 ? (
            <p className="font-mono text-xs text-zinc-400">No contact inquiries yet.</p>
          ) : (
            messages.map((m) => (
              <div key={m._id} className="glass-panel rounded-2xl p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-accent">
                    {m.name} ({m.email})
                  </p>
                  <h3 className="font-heading font-semibold text-white mt-1">{m.subject}</h3>
                  <p className="text-sm text-zinc-300 mt-2 whitespace-pre-wrap">{m.message}</p>
                </div>
                <button
                  onClick={async () => {
                    await fetch(`/api/admin/messages?id=${m._id}`, { method: "DELETE" });
                    loadAllData();
                    notify("Message deleted");
                  }}
                  className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
