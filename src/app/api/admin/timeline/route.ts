import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { TimelineEvent } from "@/models/TimelineEvent";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const body = await req.json();
  const item = await TimelineEvent.create(body);
  return NextResponse.json({ item }, { status: 201 });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const { _id, ...updates } = await req.json();
  const item = await TimelineEvent.findByIdAndUpdate(_id, updates, { new: true });
  return NextResponse.json({ item });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  await TimelineEvent.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}