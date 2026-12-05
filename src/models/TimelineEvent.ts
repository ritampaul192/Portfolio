import mongoose, { Schema, Document } from "mongoose";

export interface ITimelineEvent extends Document {
  year: string;
  phase: string;
  title: string;
  organization?: string;
  description: string;
  tags: string[];
  order: number;
}

const TimelineEventSchema = new Schema<ITimelineEvent>({
  year: { type: String, required: true },
  phase: { type: String, required: true }, // e.g., "ACADEMIC", "HACKATHON", "SYSTEMS"
  title: { type: String, required: true },
  organization: { type: String },
  description: { type: String, required: true },
  tags: [{ type: String }],
  order: { type: Number, default: 0 },
});

export const TimelineEvent =
  mongoose.models.TimelineEvent || mongoose.model<ITimelineEvent>("TimelineEvent", TimelineEventSchema);