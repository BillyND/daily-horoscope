import type { LoaderFunctionArgs } from "react-router";
import { connectDB } from "~/lib/utils/db";
import { getWesternZodiac } from "~/lib/utils/astrology";

/**
 * GET /api/zodiac/:birthdate
 * Gets Western zodiac sign from birthdate
 */
export async function loader({ params }: LoaderFunctionArgs) {
  try {
    await connectDB();

    const birthdate = params.birthdate;
    if (!birthdate) {
      return Response.json(
        { error: "Birthdate parameter is required" },
        { status: 400 }
      );
    }

    const date = new Date(birthdate);
    if (isNaN(date.getTime())) {
      return Response.json({ error: "Invalid date format" }, { status: 400 });
    }

    const zodiacSign = getWesternZodiac(date);

    return Response.json({
      birthdate,
      zodiacSign,
    });
  } catch (error) {
    console.error("===> Error getting zodiac sign:", error);
    return Response.json(
      { error: "Failed to get zodiac sign" },
      { status: 500 }
    );
  }
}
