import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { TimelineEvent } from "@/models/TimelineEvent";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";

const FALLBACK_SETTINGS = {
  email: "ritamp192@gmail.com",
  resumeUrl: "/resume.pdf",
  githubUrl: "https://github.com/ritampaul192",
  linkedinUrl: "https://www.linkedin.com/in/ritam-paul-ai/",
};

const FALLBACK_TIMELINE = [
  {
    _id: "t1",
    year: "AUG 2024",
    phase: "EDUCATION",
    title: "B.Tech in Computer Science & Engineering (AI & ML)",
    organization: "Techno Main Salt Lake, Kolkata",
    description:
      "Pursuing undergraduate studies in Artificial Intelligence & Machine Learning (2024–2028) with an 8.86 CGPA across deep learning, NLP, data structures, and full-stack software engineering.",
    tags: ["CSE-AIML", "8.86 CGPA", "Python", "Data Structures"],
  },
  {
    _id: "t2",
    year: "JUL 2025",
    phase: "INNOFUSION 2025",
    title: "National Hackathon Finalist — Bail Reckoner",
    organization: "Innofusion 2025 // LegalTech Innovation",
    description:
      "Engineered an NLP-powered legal assistance platform featuring a semantic-similarity IPC Section Finder built with Hugging Face (xlm-roberta-large-xnli) and Sentence Transformers in Next.js and MongoDB.",
    tags: ["Hugging Face", "Sentence Transformers", "Next.js", "MongoDB"],
  },
  {
    _id: "t3",
    year: "SEP 2025",
    phase: "SIH 2025",
    title: "Civic Saathi — Geospatial Civic Resolution Platform",
    organization: "Smart India Hackathon 2025",
    description:
      "Architected a three-tier role-based municipal reporting system (Citizen, Admin, Administrative Head) combining QGIS ward polygons, Google Maps & MapMyIndia APIs, and Gemini AI.",
    tags: ["Next.js", "MongoDB", "QGIS", "Gemini API"],
  },
  {
    _id: "t4",
    year: "OCT 2025 — PRESENT",
    phase: "EXPERIENCE",
    title: "Technical Team Member — CUrBrain",
    organization: "Coding Wing of Geekonix // TMSL",
    description:
      "Build and ship full-stack and applied machine learning software projects with the core technical team, collaborating via Git and GitHub.",
    tags: ["Full-Stack Engineering", "Applied ML", "Git & GitHub"],
  },
  {
    _id: "t5",
    year: "JAN 2026",
    phase: "GDG TMSL HACKATHON",
    title: "Hyper-Local Air Quality & 72-Hour AQI Forecasting",
    organization: "Google Developer Groups (GDG) TMSL",
    description:
      "Built a hyper-local air quality analytics and multi-horizon forecasting pipeline powered by FastAPI, Scikit-learn, Keras LSTM & Isolation Forest models, and Mapbox.",
    tags: ["FastAPI", "Keras LSTM", "Scikit-learn", "Mapbox"],
  },
  {
    _id: "t6",
    year: "SEP 2026",
    phase: "SIH 2026",
    title: "NAVIG — Antarctic Sea-Ice & Iceberg Trajectory Prediction",
    organization: "Smart India Hackathon 2026",
    description:
      "Developed an AI-enabled polar maritime navigation system predicting Antarctic sea-ice concentrations and iceberg drift trajectories for safer routing decisions.",
    tags: ["Python", "Machine Learning", "Trajectory Forecasting", "Data Visualization"],
  },
];

const FALLBACK_PROJECTS = [
  {
    _id: "p1",
    title: "NAVIG — Antarctic Navigation Decision-Support",
    tagline: "AI SEA-ICE & ICEBERG TRAJECTORY PREDICTION // SIH 2026",
    description:
      "AI-enabled polar navigation workflow that forecasts Antarctic sea-ice dynamics and iceberg drift trajectories into interactive maritime routing insights.",
    techStack: ["Python", "Machine Learning", "Data Visualization", "NumPy", "Pandas"],
    thumbnailUrl: "",
    githubUrl:
      "https://github.com/valiantProgrammer/SIH26059-AI-Enabled-Antarctic-Sea-Ice-Iceberg-Trajectory-and-Navigation-Decision-Support-System",
    liveUrl: "https://sih-26059-ai-enabled-antarctic-sea-pi.vercel.app/",
  },
  {
    _id: "p2",
    title: "Bail Reckoner",
    tagline: "NLP-POWERED LEGAL ASSISTANCE PLATFORM // NATIONAL FINALIST",
    description:
      "Full-stack legal assistance platform utilizing semantic similarity and transformer-based keyword extraction (Hugging Face xlm-roberta-large-xnli & Sentence Transformers) to map case descriptions to IPC sections.",
    techStack: ["Next.js", "React.js", "Python", "Hugging Face", "MongoDB"],
    thumbnailUrl: "",
    githubUrl: "https://github.com/ritampaul192/Bail-Reckoner",
    liveUrl: "https://bail-reckoner-snowy.vercel.app/",
  },
  {
    _id: "p3",
    title: "Civic Saathi",
    tagline: "AI-TRIAGED GEOSPATIAL CIVIC RESOLUTION // SIH 2025",
    description:
      "Role-based municipal issue reporting and resolution platform integrating QGIS geospatial ward boundaries, MapMyIndia APIs, and Gemini AI for severity classification.",
    techStack: ["Next.js", "MongoDB", "QGIS", "Gemini API", "MapMyIndia"],
    thumbnailUrl: "",
    githubUrl: "https://github.com/valiantProgrammer/Civic-Issues",
    liveUrl: "https://civic-issues-pearl.vercel.app/",
  },
];

export async function GET() {
  try {
    await connectDB();

    const [timeline, projects, settingsDoc] = await Promise.all([
      TimelineEvent.find().sort({ order: 1 }).lean(),
      Project.find({ featured: true }).sort({ order: 1 }).lean(),
      SiteSettings.findOne().lean(),
    ]);

    return NextResponse.json(
      {
        timeline: timeline.length ? timeline : FALLBACK_TIMELINE,
        projects: projects.length ? projects : FALLBACK_PROJECTS,
        settings: settingsDoc ?? FALLBACK_SETTINGS,
      },
      { status: 200 }
    );
  } catch (error) {
    console.warn("MongoDB unavailable, serving fallback portfolio data:", error);
    return NextResponse.json(
      {
        timeline: FALLBACK_TIMELINE,
        projects: FALLBACK_PROJECTS,
        settings: FALLBACK_SETTINGS,
      },
      { status: 200 }
    );
  }
}