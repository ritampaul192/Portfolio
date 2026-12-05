import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { TimelineEvent } from "@/models/TimelineEvent";
import { Project } from "@/models/Project";

export async function GET() {
  try {
    await connectDB();

    await TimelineEvent.deleteMany({});
    await Project.deleteMany({});

    await TimelineEvent.insertMany([
      {
        year: "2024",
        phase: "ACADEMIC",
        title: "B.Tech CSE (AI & ML) Initialization",
        organization: "Techno Main Salt Lake (MAKAUT)",
        description:
          "Enrolled in Computer Science & Engineering specializing in Artificial Intelligence & Machine Learning (2024–2028 batch), maintaining a 9.35 CGPA across core systems, algorithms, and ML coursework.",
        tags: ["CSE-AIML", "9.35 CGPA", "Algorithms"],
        order: 1,
      },
      {
        year: "2025",
        phase: "HACKATHON",
        title: "National Hackathon Finalist — BailSETU",
        organization: "National LegalTech Track",
        description:
          "Engineered a multilingual legal information and semantic search engine for IPC sections and bail eligibility using FastAPI, MongoDB Atlas, and Next.js.",
        tags: ["FastAPI", "Semantic Search", "MongoDB Atlas"],
        order: 2,
      },
      {
        year: "2025",
        phase: "CIVIC TECH",
        title: "Civic Saathi Geospatial Resolution Platform",
        organization: "Municipal & Smart City Architecture",
        description:
          "Architected a 3-tier role-based civic reporting system (User, Admin, Administrative Head) integrating QGIS ward polygons, MapMyIndia, and Gemini API for automated severity classification.",
        tags: ["Next.js", "QGIS", "Gemini API", "MapMyIndia"],
        order: 3,
      },
      {
        year: "2026",
        phase: "EDGE & IOT",
        title: "ROOKIE Autonomous Drone & Hyper-Local AQI",
        organization: "Team Byte Bandits // SIH & Hackathons",
        description:
          "Built edge-AI telemetry pipelines combining ESP32 hardware, YOLOv8 + BiLSTM anomaly detection, ZeroMQ video streaming, and CPCB-calibrated 72-hour AQI forecasting.",
        tags: ["ESP32", "PyTorch", "YOLOv8", "Random Forest"],
        order: 4,
      },
      {
        year: "2026",
        phase: "SPATIAL & SECURITY",
        title: "Polar Maritime Routing & DNS-Overt",
        organization: "Research & Systems Engineering",
        description:
          "Formulated RK4 physics-informed iceberg drift avoidance routing alongside a bidirectional custom-encoded DNS tunneling prototype with behavioral camouflage.",
        tags: ["RK4 Physics", "Custom Encoding", "Three.js"],
        order: 5,
      },
    ]);

    await Project.insertMany([
      {
        title: "ROOKIE // Autonomous Aerial Surveillance",
        tagline: "Edge-AI Drone Anomaly & Fire/Smoke Detection System",
        description:
          "Real-time aerial telemetry platform pairing ESP32 Wi-Fi edge nodes with YOLOv8 vision, custom BiLSTM models (GatekeeperV7 & SpecialistV1), Random Forest thermal anomaly detection, and ZeroMQ streaming.",
        techStack: ["Python", "PyTorch", "YOLOv8", "ESP32", "ZeroMQ"],
        githubUrl: "https://github.com/valiantProgrammer",
        featured: true,
        order: 1,
      },
      {
        title: "Polar Route & Iceberg Drift Optimizer",
        tagline: "AI/ML + RK4 Physics Maritime Navigation Engine",
        description:
          "Hybrid trajectory optimization system combining Runge-Kutta 4th-order ocean drift physics modeling with machine learning hazard forecasting for safe polar maritime routing.",
        techStack: ["Python", "Scikit-learn", "RK4 Physics", "FastAPI"],
        githubUrl: "https://github.com/valiantProgrammer",
        featured: true,
        order: 2,
      },
      {
        title: "Civic Saathi",
        tagline: "AI-Triaged Geospatial Civic Issue Resolution",
        description:
          "Multi-role municipal platform utilizing QGIS ward boundaries, Google Maps & MapMyIndia APIs, and Gemini multimodal severity triage to route urban infrastructure tickets.",
        techStack: ["Next.js", "MongoDB", "QGIS", "Gemini API"],
        githubUrl: "https://github.com/valiantProgrammer",
        featured: true,
        order: 3,
      },
      {
        title: "Hyper-Local AQI & 72h Forecaster",
        tagline: "Multi-Sensor ESP32 Telemetry & LSTM Prediction",
        description:
          "Hardware-to-cloud environmental pipeline ingesting GP2Y1010, MQ-7, and MQ-135 sensor streams via Uvicorn/FastAPI into Keras LSTM & Isolation Forest models mapped on Mapbox.",
        techStack: ["FastAPI", "Keras", "ESP32", "Mapbox", "Power BI"],
        githubUrl: "https://github.com/valiantProgrammer",
        featured: true,
        order: 4,
      },
    ]);

    return NextResponse.json({ success: true, message: "Database seeded successfully" });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ error: "Failed to seed database" }, { status: 500 });
  }
}