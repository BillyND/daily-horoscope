import mongoose, { Schema, Document } from "mongoose";

/**
 * Daily horoscope cache interface
 */
export interface IDailyHoroscope extends Document {
  userId: mongoose.Types.ObjectId;
  date: Date;
  solarDate: string; // YYYY-MM-DD
  lunarDate: string; // Lunar date string
  zodiacSign: string;
  canChi: string;
  fengShui: {
    element: string;
    compatibility: string;
  };
  auspiciousHours: string[];
  badHours: string[];
  luckyColor: string;
  luckyNumber: number;
  fortuneScore: number; // 0-100
  categories: {
    love: number; // 0-100
    career: number;
    money: number;
    health: number;
  };
  readings: {
    western: string;
    lunar: string;
    canChi: string;
    fengShui: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Daily horoscope cache schema
 */
const DailyHoroscopeSchema = new Schema<IDailyHoroscope>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    solarDate: {
      type: String,
      required: true,
    },
    lunarDate: {
      type: String,
      required: true,
    },
    zodiacSign: {
      type: String,
      required: true,
    },
    canChi: {
      type: String,
      required: true,
    },
    fengShui: {
      element: String,
      compatibility: String,
    },
    auspiciousHours: [String],
    badHours: [String],
    luckyColor: String,
    luckyNumber: Number,
    fortuneScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    categories: {
      love: { type: Number, min: 0, max: 100 },
      career: { type: Number, min: 0, max: 100 },
      money: { type: Number, min: 0, max: 100 },
      health: { type: Number, min: 0, max: 100 },
    },
    readings: {
      western: String,
      lunar: String,
      canChi: String,
      fengShui: String,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient queries
DailyHoroscopeSchema.index({ userId: 1, date: 1 }, { unique: true });

export const DailyHoroscope =
  mongoose.models.DailyHoroscope ||
  mongoose.model<IDailyHoroscope>("DailyHoroscope", DailyHoroscopeSchema);
