import { NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { connectDB } from "@/lib/db";
import { Message } from "@/models/Message";

const resend = new Resend(process.env.RESEND_API_KEY);

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().min(2, "Subject must be at least 2 characters").max(150),
  message: z.string().min(3, "Message must be at least 3 characters").max(3000),
  website: z.string().max(0).optional(), // Honeypot
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Invalid input fields";
      return NextResponse.json(
        { error: firstIssue, details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Silent drop if honeypot triggered
    if (parsed.data.website) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    await connectDB();

    // 1. Persist message in MongoDB
    const savedMessage = await Message.create({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });

    // 2. Send notification email via Resend
    if (process.env.RESEND_API_KEY && process.env.CONTACT_RECEIVER_EMAIL) {
      await resend.emails.send({
        from: "Portfolio Telemetry <onboarding@resend.dev>",
        to: process.env.CONTACT_RECEIVER_EMAIL,
        replyTo: parsed.data.email,
        subject: `[Portfolio Inquiry] ${parsed.data.subject}`,
        html: `
          <div style="font-family: sans-serif; background: #09090b; color: #f4f4f5; padding: 24px; border-radius: 8px;">
            <h2 style="color: #22d3ee; margin-top: 0;">New Portfolio Message</h2>
            <p><strong>From:</strong> ${parsed.data.name} (${parsed.data.email})</p>
            <p><strong>Subject:</strong> ${parsed.data.subject}</p>
            <hr style="border-color: #27272a;" />
            <p style="white-space: pre-wrap; line-height: 1.6;">${parsed.data.message}</p>
          </div>
        `,
      });
    }

    return NextResponse.json(
      { success: true, id: savedMessage._id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact API Error:", error);
    return NextResponse.json(
      { error: "Failed to process message. Please try again." },
      { status: 500 }
    );
  }
}