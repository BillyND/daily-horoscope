import type { LoaderFunctionArgs } from "react-router";
import { connectDB } from "~/lib/utils/db";
import { User } from "~/lib/models/User";
import { DailyHoroscope } from "~/lib/models/DailyHoroscope";
import {
  getWesternZodiac,
  convertSolarToLunar,
  getCanChi,
  getFengShui,
  calculateAuspiciousHours,
  getLuckyColor,
  getLuckyNumber,
  calculateFortuneScores,
  calculateOverallScore,
} from "~/lib/utils/astrology";
import { format } from "date-fns";

/**
 * GET /api/horoscope/:userId/:date
 * Gets personalized daily horoscope for user
 */
export async function loader({ params, request }: LoaderFunctionArgs) {
  try {
    await connectDB();

    const userId = params.userId;
    const dateParam = params.date || format(new Date(), "yyyy-MM-dd");

    if (!userId) {
      return Response.json({ error: "User ID is required" }, { status: 400 });
    }

    const targetDate = new Date(dateParam);
    if (isNaN(targetDate.getTime())) {
      return Response.json({ error: "Invalid date format" }, { status: 400 });
    }

    // Set to start of day for query
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Check cache first
    const cached = await DailyHoroscope.findOne({
      userId,
      date: { $gte: startOfDay, $lte: endOfDay },
    });

    if (cached) {
      return Response.json({
        date: cached.solarDate,
        lunarDate: cached.lunarDate,
        zodiacSign: cached.zodiacSign,
        canChi: cached.canChi,
        fengShui: cached.fengShui,
        auspiciousHours: cached.auspiciousHours,
        badHours: cached.badHours,
        luckyColor: cached.luckyColor,
        luckyNumber: cached.luckyNumber,
        fortuneScore: cached.fortuneScore,
        categories: cached.categories,
        readings: cached.readings,
        cached: true,
      });
    }

    // Get user data
    const user = await User.findById(userId);
    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.birthdate) {
      return Response.json(
        { error: "User birthdate is required" },
        { status: 400 }
      );
    }

    // Calculate horoscope data using libraries
    const zodiacSign = getWesternZodiac(user.birthdate);
    const lunar = convertSolarToLunar(targetDate);
    const canChi = getCanChi(targetDate);
    const fengShui = getFengShui(user.birthdate, targetDate);
    const hours = calculateAuspiciousHours(targetDate);
    const luckyColor = getLuckyColor(zodiacSign, targetDate);
    const luckyNumber = getLuckyNumber(user.birthdate, targetDate);
    const categories = calculateFortuneScores(zodiacSign, targetDate);
    const fortuneScore = calculateOverallScore(categories);

    // Generate readings (simplified - in production use template system)
    const readings = {
      western: `Today is a ${fortuneScore >= 70 ? "favorable" : fortuneScore >= 50 ? "moderate" : "challenging"} day for ${zodiacSign}. ${categories.love >= 70 ? "Love prospects look bright." : ""} ${categories.career >= 70 ? "Career opportunities may arise." : ""}`,
      lunar: `Ngày ${lunar.day} tháng ${lunar.month} năm ${lunar.year} ${lunar.isLeap ? "(nhuận)" : ""} âm lịch. ${fengShui.compatibility === "Tốt" ? "Ngày tốt lành." : ""}`,
      canChi: `Can Chi: ${canChi}. ${fengShui.compatibility === "Tốt" ? "Hợp với tuổi của bạn." : ""}`,
      fengShui: `Ngũ hành: ${fengShui.element}. Tương thích: ${fengShui.compatibility}.`,
    };

    // Save to cache
    const horoscope = new DailyHoroscope({
      userId: user._id,
      date: targetDate,
      solarDate: format(targetDate, "yyyy-MM-dd"),
      lunarDate: lunar.lunarDateStr,
      zodiacSign,
      canChi,
      fengShui,
      auspiciousHours: hours.auspiciousHours,
      badHours: hours.badHours,
      luckyColor,
      luckyNumber,
      fortuneScore,
      categories,
      readings,
    });

    await horoscope.save();

    return Response.json({
      date: format(targetDate, "yyyy-MM-dd"),
      lunarDate: lunar.lunarDateStr,
      zodiacSign,
      canChi,
      fengShui,
      auspiciousHours: hours.auspiciousHours,
      badHours: hours.badHours,
      luckyColor,
      luckyNumber,
      fortuneScore,
      categories,
      readings,
      cached: false,
    });
  } catch (error) {
    console.error("===> Error getting horoscope:", error);
    return Response.json({ error: "Failed to get horoscope" }, { status: 500 });
  }
}
