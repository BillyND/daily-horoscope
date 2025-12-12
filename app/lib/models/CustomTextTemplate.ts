import mongoose, { Schema, Document } from "mongoose";

/**
 * Custom text template interface for admin panel
 */
export interface ICustomTextTemplate extends Document {
  category: "zodiac" | "lunar" | "canchi" | "fengshui" | "general";
  zodiacSign?: string; // For zodiac-specific templates
  title: string;
  content: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Custom text template schema
 */
const CustomTextTemplateSchema = new Schema<ICustomTextTemplate>(
  {
    category: {
      type: String,
      enum: ["zodiac", "lunar", "canchi", "fengshui", "general"],
      required: true,
    },
    zodiacSign: {
      type: String,
    },
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const CustomTextTemplate =
  mongoose.models.CustomTextTemplate ||
  mongoose.model<ICustomTextTemplate>(
    "CustomTextTemplate",
    CustomTextTemplateSchema
  );
