import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { SiteSettings } from "@/models/SiteSettings";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const body = await req.json();

  const updated = await SiteSettings.findOneAndUpdate({}, body, {
    new: true,
    upsert: true,
  });

  return NextResponse.json({ settings: updated });
}