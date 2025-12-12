import type { LoaderFunctionArgs } from "react-router";
import { connectDB } from "~/lib/utils/db";
import { convertSolarToLunar } from "~/lib/utils/astrology";

/**
 * GET /api/lunar/convert?date=YYYY-MM-DD
 * Converts solar date to lunar date
 */
export async function loader({ request }: LoaderFunctionArgs) {
  try {
    await connectDB();

    const url = new URL(request.url);
    const dateParam = url.searchParams.get("date");

    if (!dateParam) {
      return Response.json(
        { error: "Date parameter is required" },
        { status: 400 }
      );
    }

    const date = new Date(dateParam);
    if (isNaN(date.getTime())) {
      return Response.json(
        { error: "Invalid date format. Use YYYY-MM-DD" },
        { status: 400 }
      );
    }

    const lunar = convertSolarToLunar(date);

    return Response.json({
      solar: dateParam,
      lunar: lunar.lunarDateStr,
      year: lunar.year,
      month: lunar.month,
      day: lunar.day,
      isLeap: lunar.isLeap,
    });
  } catch (error) {
    console.error("===> Error converting lunar date:", error);
    return Response.json({ error: "Failed to convert date" }, { status: 500 });
  }
}
