import mongoose, { Schema, Document } from "mongoose";

export interface ISiteSettings extends Document {
  email: string;
  resumeUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  twitterUrl: string;
  instagramUrl: string;
}

const SiteSettingsSchema = new Schema<ISiteSettings>({
  email: { type: String, default: "ritampaul086@gmail.com" },
  resumeUrl: { type: String, default: "/resume.pdf" },
  githubUrl: { type: String, default: "https://github.com/valiantProgrammer" },
  linkedinUrl: { type: String, default: "https://linkedin.com" },
  twitterUrl: { type: String, default: "https://x.com" },
  instagramUrl: { type: String, default: "https://instagram.com" },
});

export const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);