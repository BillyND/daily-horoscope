import mongoose, { Schema, Document } from "mongoose";

/**
 * User interface for TypeScript
 */
export interface IUser extends Document {
  googleId: string;
  email: string;
  name: string;
  picture?: string;
  birthdate: Date; // Solar date
  lunarBirthdate?: Date; // Auto-converted lunar date
  gender: "male" | "female" | "other";
  timeOfBirth?: string; // HH:mm format
  job?: string;
  relationshipStatus?: string;
  location?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User schema definition
 */
const UserSchema = new Schema<IUser>(
  {
    googleId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    picture: {
      type: String,
    },
    birthdate: {
      type: Date,
      required: true,
    },
    lunarBirthdate: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: true,
    },
    timeOfBirth: {
      type: String,
      match: /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, // HH:mm format
    },
    job: {
      type: String,
    },
    relationshipStatus: {
      type: String,
    },
    location: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const User =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
