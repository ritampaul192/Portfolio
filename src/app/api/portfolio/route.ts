import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { TimelineEvent } from "@/models/TimelineEvent";
import { Project } from "@/models/Project";

export async function GET() {
  try {
    await connectDB();

    const [timeline, projects] = await Promise.all([
      TimelineEvent.find().sort({ order: 1 }).lean(),
      Project.find({ featured: true }).sort({ order: 1 }).lean(),
    ]);

    return NextResponse.json({ timeline, projects }, { status: 200 });
  } catch (error) {
    console.error("Portfolio GET Error:", error);
    return NextResponse.json(
      { error: "Failed to load portfolio data" },
      { status: 500 }
    );
  }
}