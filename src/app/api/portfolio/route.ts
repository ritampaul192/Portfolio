import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { TimelineEvent } from "@/models/TimelineEvent";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";

export async function GET() {
  try {
    await connectDB();

    const [timeline, projects, settingsDoc] = await Promise.all([
      TimelineEvent.find().sort({ order: 1 }).lean(),
      Project.find({ featured: true }).sort({ order: 1 }).lean(),
      SiteSettings.findOne().lean(),
    ]);

    const settings = settingsDoc ?? {
      email: "ritampaul086@gmail.com",
      resumeUrl: "/resume.pdf",
      githubUrl: "https://github.com/valiantProgrammer",
      linkedinUrl: "https://linkedin.com",
      twitterUrl: "https://x.com",
      instagramUrl: "https://instagram.com",
    };

    return NextResponse.json({ timeline, projects, settings }, { status: 200 });
  } catch (error: any) {
    console.error("Portfolio GET Error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to load portfolio data" },
      { status: 500 }
    );
  }
}