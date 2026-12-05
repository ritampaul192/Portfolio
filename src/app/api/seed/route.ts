import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { TimelineEvent } from "@/models/TimelineEvent";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";

function escapeXml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function makeBanner(title: string, subtitle: string, accent: string) {
  const safeTitle = escapeXml(title);
  const safeSubtitle = escapeXml(subtitle);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <radialGradient id="g" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="#090a0f" stop-opacity="1"/>
      </radialGradient>
    </defs>
    <rect width="800" height="500" fill="#090a0f"/>
    <rect width="800" height="500" fill="url(#g)"/>
    <g stroke="rgba(255,255,255,0.06)" stroke-width="1">
      <line x1="0" y1="125" x2="800" y2="125"/><line x1="0" y1="250" x2="800" y2="250"/><line x1="0" y1="375" x2="800" y2="375"/>
      <line x1="200" y1="0" x2="200" y2="500"/><line x1="400" y1="0" x2="400" y2="500"/><line x1="600" y1="0" x2="600" y2="500"/>
    </g>
    <rect x="28" y="28" width="744" height="444" rx="16" fill="none" stroke="${accent}" stroke-opacity="0.25" stroke-width="1.5"/>
    <text x="50%" y="47%" dominant-baseline="middle" text-anchor="middle" fill="#f4f4f5" font-family="monospace" font-size="30" font-weight="bold" letter-spacing="5">${safeTitle}</text>
    <text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" fill="${accent}" font-family="monospace" font-size="13" letter-spacing="3">${safeSubtitle}</text>
  </svg>`;
  const base64 = Buffer.from(svg, "utf8").toString("base64");
  return `data:image/svg+xml;base64,${base64}`;
}

export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();

    await Promise.all([
      TimelineEvent.deleteMany({}),
      Project.deleteMany({}),
      SiteSettings.deleteMany({}),
    ]);

    await SiteSettings.create({
      email: "ritamp192@gmail.com",
      resumeUrl: "/resume.pdf",
      githubUrl: "https://github.com/ritampaul192",
      linkedinUrl: "https://www.linkedin.com/in/ritam-paul-ai/",
      twitterUrl: "",
      instagramUrl: "",
    });

    await TimelineEvent.insertMany([
      {
        year: "AUG 2024",
        phase: "EDUCATION",
        title: "B.Tech in Computer Science & Engineering (AI & ML)",
        organization: "Techno Main Salt Lake, Kolkata",
        description:
          "Pursuing undergraduate studies in Artificial Intelligence & Machine Learning (2024–2028) with an 8.86 CGPA, building strong foundations across deep learning, NLP, data structures, and full-stack software engineering.",
        tags: ["CSE-AIML", "8.86 CGPA", "Python", "Data Structures"],
        order: 1,
      },
      {
        year: "JUL 2025",
        phase: "INNOFUSION 2025",
        title: "National Hackathon Finalist — Bail Reckoner",
        organization: "Innofusion 2025 // LegalTech Innovation",
        description:
          "Engineered an NLP-powered legal assistance platform featuring a semantic-similarity IPC Section Finder built with Hugging Face (xlm-roberta-large-xnli) and Sentence Transformers integrated into a full-stack Next.js and MongoDB workflow.",
        tags: ["Hugging Face", "Sentence Transformers", "Next.js", "MongoDB"],
        order: 2,
      },
      {
        year: "SEP 2025",
        phase: "SIH 2025",
        title: "Civic Saathi — Geospatial Civic Resolution Platform",
        organization: "Smart India Hackathon 2025",
        description:
          "Architected a three-tier role-based municipal reporting system (Citizen, Admin, Administrative Head) combining QGIS ward polygons, Google Maps & MapMyIndia APIs, and Gemini AI for automated issue severity triage.",
        tags: ["Next.js", "MongoDB", "QGIS", "Gemini API"],
        order: 3,
      },
      {
        year: "OCT 2025 — PRESENT",
        phase: "EXPERIENCE",
        title: "Technical Team Member — CUrBrain",
        organization: "Coding Wing of Geekonix // TMSL",
        description:
          "Build and ship full-stack and applied machine learning software projects with the core technical team, collaborating via Git and GitHub to translate ML models into production-style user applications.",
        tags: ["Full-Stack Engineering", "Applied ML", "Git & GitHub"],
        order: 4,
      },
      {
        year: "JAN 2026",
        phase: "GDG TMSL HACKATHON",
        title: "Hyper-Local Air Quality & 72-Hour AQI Forecasting",
        organization: "Google Developer Groups (GDG) TMSL",
        description:
          "Built a hyper-local air quality analytics and multi-horizon forecasting pipeline powered by FastAPI, Scikit-learn, Keras LSTM & Isolation Forest models, CPCB breakpoint logic, and interactive Mapbox visualization.",
        tags: ["FastAPI", "Keras LSTM", "Scikit-learn", "Mapbox"],
        order: 5,
      },
      {
        year: "SEP 2026",
        phase: "SIH 2026",
        title: "NAVIG — Antarctic Sea-Ice & Iceberg Trajectory Prediction",
        organization: "Smart India Hackathon 2026",
        description:
          "Developed an AI-enabled polar maritime navigation system predicting Antarctic sea-ice concentrations and iceberg drift trajectories to support safer routing decisions under rapid hackathon prototyping constraints.",
        tags: ["Python", "Machine Learning", "Trajectory Forecasting", "Data Visualization"],
        order: 6,
      },
    ]);

    await Project.insertMany([
      {
        title: "NAVIG — Antarctic Navigation Decision-Support",
        tagline: "AI SEA-ICE & ICEBERG TRAJECTORY PREDICTION // SIH 2026",
        description:
          "AI-enabled polar navigation workflow that forecasts Antarctic sea-ice dynamics and iceberg drift trajectories, transforming predictive ML outputs into interactive maritime risk and routing insights.",
        techStack: ["Python", "Machine Learning", "Data Visualization", "NumPy", "Pandas"],
        thumbnailUrl: makeBanner("NAVIG", "ANTARCTIC SEA-ICE & ICEBERG AI", "#22d3ee"),
        githubUrl:
          "https://github.com/valiantProgrammer/SIH26059-AI-Enabled-Antarctic-Sea-Ice-Iceberg-Trajectory-and-Navigation-Decision-Support-System",
        liveUrl: "https://sih-26059-ai-enabled-antarctic-sea-pi.vercel.app/",
        featured: true,
        order: 1,
      },
      {
        title: "Bail Reckoner",
        tagline: "NLP-POWERED LEGAL ASSISTANCE PLATFORM // NATIONAL FINALIST",
        description:
          "Full-stack legal assistance platform utilizing semantic similarity and transformer-based keyword extraction (Hugging Face xlm-roberta-large-xnli & Sentence Transformers) to map user case descriptions to relevant IPC sections and bail eligibility.",
        techStack: ["Next.js", "React.js", "Python", "Hugging Face", "MongoDB"],
        thumbnailUrl: makeBanner("BAIL RECKONER", "SEMANTIC NLP LEGAL ASSISTANT", "#8b5cf6"),
        githubUrl: "https://github.com/ritampaul192/Bail-Reckoner",
        liveUrl: "https://bail-reckoner-snowy.vercel.app/",
        featured: true,
        order: 2,
      },
      {
        title: "Civic Saathi",
        tagline: "AI-TRIAGED GEOSPATIAL CIVIC RESOLUTION // SIH 2025",
        description:
          "Role-based municipal issue reporting and resolution platform (Citizen, Admin, Administrative Head) integrating QGIS geospatial ward boundaries, Google Maps & MapMyIndia APIs, and Gemini AI for severity classification.",
        techStack: ["Next.js", "MongoDB", "QGIS", "Gemini API", "MapMyIndia"],
        thumbnailUrl: makeBanner("CIVIC SAATHI", "GEOSPATIAL MUNICIPAL PLATFORM", "#06b6d4"),
        githubUrl: "https://github.com/valiantProgrammer/Civic-Issues",
        liveUrl: "https://civic-issues-pearl.vercel.app/",
        featured: true,
        order: 3,
      },
    ]);

    return NextResponse.json({
      success: true,
      message: "Seeded updated portfolio timeline, projects, GitHub repos, and live Vercel links",
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: "Failed to seed database" }, { status: 500 });
  }
}