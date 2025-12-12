import { useLoaderData, Link } from "react-router";
import { format } from "date-fns";
import type { Route } from "./+types/horoscope.$date";

/**
 * Loader for horoscope date page
 */
export async function loader({ params, request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");
  const date = params.date || format(new Date(), "yyyy-MM-dd");

  if (!userId) {
    throw new Response("Unauthorized", { status: 401 });
  }

  const horoscopeResponse = await fetch(
    `${url.origin}/api/horoscope/${userId}/${date}`
  );
  if (!horoscopeResponse.ok) {
    throw new Response("Failed to fetch horoscope", { status: 500 });
  }

  const horoscope = await horoscopeResponse.json();

  return {
    userId,
    date,
    horoscope,
  };
}

/**
 * Horoscope detail page for a specific date
 */
export default function HoroscopeDate({}: Route.ComponentProps) {
  const { userId, date, horoscope } = useLoaderData<typeof loader>();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/dashboard" className="text-xl font-bold text-gray-900">
                Daily Horoscope
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <Link
                to="/dashboard"
                className="text-gray-700 hover:text-gray-900"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link
            to="/dashboard"
            className="text-purple-600 hover:text-purple-700"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Horoscope for {format(new Date(date), "MMMM d, yyyy")}
          </h1>
          <p className="text-gray-600">
            Solar: {horoscope.date} | Lunar: {horoscope.lunarDate}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Fortune Score */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Fortune Score
              </h2>
              <div className="flex items-center gap-4">
                <div className="text-5xl font-bold text-purple-600">
                  {horoscope.fortuneScore}
                </div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
                      style={{ width: `${horoscope.fortuneScore}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {horoscope.fortuneScore >= 70
                      ? "Excellent day ahead!"
                      : horoscope.fortuneScore >= 50
                        ? "Moderate day"
                        : "Challenging day - stay cautious"}
                  </p>
                </div>
              </div>
            </div>

            {/* Readings */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Readings
              </h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Western Astrology
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {horoscope.readings.western}
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Lunar Calendar
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {horoscope.readings.lunar}
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Can Chi
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {horoscope.readings.canChi}
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Feng Shui
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {horoscope.readings.fengShui}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Categories */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Categories
              </h3>
              <div className="space-y-4">
                {Object.entries(horoscope.categories).map(
                  ([key, value]) => {
                    const numValue = value as number;
                    return (
                    <div key={key}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {key}
                        </span>
                        <span className="text-sm font-bold text-gray-900">
                          {numValue}/100
                        </span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            numValue >= 70
                              ? "bg-green-500"
                              : numValue >= 50
                              ? "bg-yellow-500"
                              : "bg-red-500"
                          }`}
                          style={{ width: `${numValue}%` }}
                        />
                      </div>
                    </div>
                  );
                  }
                )}
              </div>
            </div>

            {/* Lucky Info */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Lucky Elements
              </h3>
              <div className="space-y-4">
                <div>
                  <span className="text-sm text-gray-600 block mb-1">
                    Zodiac Sign
                  </span>
                  <span className="text-lg font-semibold text-gray-900">
                    {horoscope.zodiacSign}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-gray-600 block mb-1">
                    Can Chi
                  </span>
                  <span className="text-lg font-semibold text-gray-900">
                    {horoscope.canChi}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-gray-600 block mb-1">
                    Lucky Color
                  </span>
                  <span className="text-lg font-semibold text-gray-900">
                    {horoscope.luckyColor}
                  </span>
                </div>
                <div>
                  <span className="text-sm text-gray-600 block mb-1">
                    Lucky Number
                  </span>
                  <span className="text-lg font-semibold text-gray-900">
                    {horoscope.luckyNumber}
                  </span>
                </div>
              </div>
            </div>

            {/* Hours */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Auspicious Hours
              </h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {horoscope.auspiciousHours.map((hour: string) => (
                  <span
                    key={hour}
                    className="px-3 py-1 bg-green-100 text-green-800 rounded-lg text-sm font-medium"
                  >
                    {hour}
                  </span>
                ))}
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">
                Avoid These Hours
              </h4>
              <div className="flex flex-wrap gap-2">
                {horoscope.badHours.map((hour: string) => (
                  <span
                    key={hour}
                    className="px-3 py-1 bg-red-100 text-red-800 rounded-lg text-sm font-medium"
                  >
                    {hour}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
