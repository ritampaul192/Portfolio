import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
  title: string;
  tagline: string;
  description: string;
  techStack: string[];
  thumbnailUrl?: string;
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
  order: number;
}

const ProjectSchema = new Schema<IProject>({
  title: { type: String, required: true },
  tagline: { type: String, required: true },
  description: { type: String, required: true },
  techStack: [{ type: String }],
  thumbnailUrl: { type: String, default: "" },
  githubUrl: { type: String, default: "" },
  liveUrl: { type: String, default: "" },
  featured: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
});

export const Project =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);