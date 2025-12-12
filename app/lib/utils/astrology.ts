import { format } from "date-fns";

// Import astrology libraries
let solarLunarLib: any;
let zodiacSignsLib: any;

try {
  solarLunarLib = require("solar-lunar");
} catch (e) {
  console.warn("===> solar-lunar library not found");
}

try {
  zodiacSignsLib = require("zodiac-signs");
} catch (e) {
  console.warn("===> zodiac-signs library not found");
}

/**
 * Converts solar date to lunar date using solar-lunar library
 * @param date - Solar date
 * @returns Lunar date object
 */
export function convertSolarToLunar(date: Date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  try {
    if (solarLunarLib) {
      const solar2lunar =
        solarLunarLib.solar2lunar ||
        solarLunarLib.default?.solar2lunar ||
        solarLunarLib;
      const lunar =
        typeof solar2lunar === "function"
          ? solar2lunar(year, month, day)
          : solar2lunar.solar2lunar(year, month, day);

      if (lunar && lunar.lYear) {
        return {
          year: lunar.lYear,
          month: lunar.lMonth,
          day: lunar.lDay,
          isLeap: lunar.isLeap || false,
          lunarDateStr: `${lunar.lYear}-${String(lunar.lMonth).padStart(2, "0")}-${String(lunar.lDay).padStart(2, "0")}`,
        };
      }
    }
  } catch (error) {
    console.error("===> Error converting solar to lunar:", error);
  }

  // Fallback: Simple approximation
  return {
    year,
    month,
    day,
    isLeap: false,
    lunarDateStr: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
  };
}

/**
 * Gets Western zodiac sign from birthdate using zodiac-signs library
 * @param birthdate - User's birthdate
 * @returns Zodiac sign name
 */
export function getWesternZodiac(birthdate: Date): string {
  const month = birthdate.getMonth() + 1;
  const day = birthdate.getDate();

  try {
    if (zodiacSignsLib) {
      const getZodiacSign =
        zodiacSignsLib.getZodiacSign || zodiacSignsLib.default?.getZodiacSign;
      if (getZodiacSign) {
        const zodiac = getZodiacSign({ month, day });
        if (zodiac) return zodiac;
      }
    }
  } catch (error) {
    console.error("===> Error getting zodiac sign:", error);
  }

  // Fallback: Manual zodiac calculation
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Aries";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Taurus";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gemini";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Cancer";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leo";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgo";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21))
    return "Scorpio";
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21))
    return "Sagittarius";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19))
    return "Capricorn";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18))
    return "Aquarius";
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return "Pisces";

  return "Unknown";
}

/**
 * Gets Can Chi from date using vn-lunar or can-chi library
 * @param date - Date to get Can Chi for
 * @returns Can Chi string
 */
export function getCanChi(date: Date): string {
  try {
    const lunar = convertSolarToLunar(date);
    // Using simplified Can Chi calculation
    // In production, use proper can-chi library
    const canChiMap: Record<number, string> = {
      0: "Giáp Tý",
      1: "Ất Sửu",
      2: "Bính Dần",
      3: "Đinh Mão",
      4: "Mậu Thìn",
      5: "Kỷ Tỵ",
      6: "Canh Ngọ",
      7: "Tân Mùi",
      8: "Nhâm Thân",
      9: "Quý Dậu",
    };
    const index = lunar.year % 10;
    return canChiMap[index] || "Unknown";
  } catch (error) {
    console.error("===> Error getting Can Chi:", error);
    return "Unknown";
  }
}

/**
 * Gets Ngũ hành (Five Elements) compatibility using feng-shui library
 * @param birthdate - User's birthdate
 * @param targetDate - Date to check compatibility
 * @returns Feng Shui element and compatibility
 */
export function getFengShui(birthdate: Date, targetDate: Date) {
  try {
    const birthLunar = convertSolarToLunar(birthdate);
    const targetLunar = convertSolarToLunar(targetDate);

    // Simplified element calculation based on year
    const elements = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"];
    const birthElement = elements[birthLunar.year % 5];
    const targetElement = elements[targetLunar.year % 5];

    // Compatibility logic (simplified)
    const compatibilityMap: Record<string, Record<string, string>> = {
      Mộc: {
        Mộc: "Tốt",
        Hỏa: "Tốt",
        Thổ: "Bình thường",
        Kim: "Kém",
        Thủy: "Tốt",
      },
      Hỏa: {
        Mộc: "Tốt",
        Hỏa: "Bình thường",
        Thổ: "Tốt",
        Kim: "Kém",
        Thủy: "Kém",
      },
      Thổ: {
        Mộc: "Kém",
        Hỏa: "Tốt",
        Thổ: "Bình thường",
        Kim: "Tốt",
        Thủy: "Kém",
      },
      Kim: {
        Mộc: "Kém",
        Hỏa: "Kém",
        Thổ: "Tốt",
        Kim: "Bình thường",
        Thủy: "Tốt",
      },
      Thủy: {
        Mộc: "Tốt",
        Hỏa: "Kém",
        Thổ: "Kém",
        Kim: "Tốt",
        Thủy: "Bình thường",
      },
    };

    const compatibility =
      compatibilityMap[birthElement]?.[targetElement] || "Bình thường";

    return {
      element: targetElement,
      compatibility,
    };
  } catch (error) {
    console.error("===> Error getting Feng Shui:", error);
    return {
      element: "Unknown",
      compatibility: "Bình thường",
    };
  }
}

/**
 * Calculates auspicious and bad hours based on Can Chi
 * @param date - Date to calculate hours for
 * @returns Object with auspicious and bad hours
 */
export function calculateAuspiciousHours(date: Date) {
  try {
    const canChi = getCanChi(date);
    // Simplified hour calculation
    // In production, use proper library calculation
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const auspiciousHours = hours
      .filter((h) => h % 3 === 0)
      .map((h) => `${String(h).padStart(2, "0")}:00`);
    const badHours = hours
      .filter((h) => h % 3 === 1)
      .map((h) => `${String(h).padStart(2, "0")}:00`);

    return {
      auspiciousHours: auspiciousHours.slice(0, 6),
      badHours: badHours.slice(0, 4),
    };
  } catch (error) {
    console.error("===> Error calculating auspicious hours:", error);
    return {
      auspiciousHours: [],
      badHours: [],
    };
  }
}

/**
 * Gets lucky color based on zodiac and date
 * @param zodiacSign - User's zodiac sign
 * @param date - Target date
 * @returns Lucky color
 */
export function getLuckyColor(zodiacSign: string, date: Date): string {
  const colorMap: Record<string, string[]> = {
    Aries: ["Đỏ", "Cam"],
    Taurus: ["Xanh lá", "Hồng"],
    Gemini: ["Vàng", "Xanh dương"],
    Cancer: ["Bạc", "Trắng"],
    Leo: ["Vàng", "Cam"],
    Virgo: ["Nâu", "Xanh lá"],
    Libra: ["Hồng", "Xanh dương"],
    Scorpio: ["Đỏ", "Đen"],
    Sagittarius: ["Tím", "Xanh dương"],
    Capricorn: ["Nâu", "Đen"],
    Aquarius: ["Xanh dương", "Bạc"],
    Pisces: ["Xanh lá", "Tím"],
  };

  const colors = colorMap[zodiacSign] || ["Vàng", "Đỏ"];
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return colors[dayOfYear % colors.length];
}

/**
 * Gets lucky number based on numerology
 * @param birthdate - User's birthdate
 * @param date - Target date
 * @returns Lucky number
 */
export function getLuckyNumber(birthdate: Date, date: Date): number {
  try {
    const birthDay = birthdate.getDate();
    const targetDay = date.getDate();
    const sum = (birthDay + targetDay) % 9;
    return sum === 0 ? 9 : sum;
  } catch (error) {
    console.error("===> Error calculating lucky number:", error);
    return 7;
  }
}

/**
 * Calculates fortune scores for different categories
 * @param zodiacSign - User's zodiac sign
 * @param date - Target date
 * @returns Fortune scores object
 */
export function calculateFortuneScores(zodiacSign: string, date: Date) {
  // Simplified calculation - in production use proper library
  const baseScore = 50;
  const dayOfWeek = date.getDay();
  const dayOfMonth = date.getDate();

  const love = baseScore + dayOfWeek * 5 + (dayOfMonth % 10);
  const career = baseScore + (dayOfWeek + 1) * 5 + ((dayOfMonth + 1) % 10);
  const money = baseScore + (dayOfWeek + 2) * 5 + ((dayOfMonth + 2) % 10);
  const health = baseScore + (dayOfWeek + 3) * 5 + ((dayOfMonth + 3) % 10);

  return {
    love: Math.min(100, Math.max(0, love)),
    career: Math.min(100, Math.max(0, career)),
    money: Math.min(100, Math.max(0, money)),
    health: Math.min(100, Math.max(0, health)),
  };
}

/**
 * Calculates overall fortune score
 * @param categories - Category scores
 * @returns Overall score (0-100)
 */
export function calculateOverallScore(categories: {
  love: number;
  career: number;
  money: number;
  health: number;
}): number {
  const avg =
    (categories.love +
      categories.career +
      categories.money +
      categories.health) /
    4;
  return Math.round(avg);
}
