import { useLoaderData, Link, useNavigate } from "react-router";
import { format } from "date-fns";
import type { Route } from "./+types/dashboard";
import { convertSolarToLunar } from "~/lib/utils/astrology";

/**
 * Dashboard loader - fetches today's horoscope and weather
 */
export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");

  if (!userId) {
    throw new Response("Unauthorized", { status: 401 });
  }

  const today = format(new Date(), "yyyy-MM-dd");
  const lunar = convertSolarToLunar(new Date());

  // Fetch today's horoscope
  const horoscopeResponse = await fetch(
    `${url.origin}/api/horoscope/${userId}/${today}`
  );
  let horoscope = null;
  if (horoscopeResponse.ok) {
    horoscope = await horoscopeResponse.json();
  }

  // Fetch weather (OpenWeather API)
  let weather = null;
  const weatherApiKey = process.env.OPENWEATHER_API_KEY;
  if (weatherApiKey) {
    try {
      // Default to Ho Chi Minh City for demo (can be user's location)
      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=Ho%20Chi%20Minh&appid=${weatherApiKey}&units=metric`
      );
      if (weatherResponse.ok) {
        weather = await weatherResponse.json();
      }
    } catch (error) {
      console.error("===> Error fetching weather:", error);
    }
  }

  return {
    userId,
    today,
    lunarDate: lunar.lunarDateStr,
    horoscope,
    weather,
  };
}

/**
 * Dashboard component
 */
export default function Dashboard({}: Route.ComponentProps) {
  const { userId, today, lunarDate, horoscope, weather } =
    useLoaderData<typeof loader>();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">
                Daily Horoscope
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/profile" className="text-gray-700 hover:text-gray-900">
                Profile
              </Link>
              <Link
                to="/settings"
                className="text-gray-700 hover:text-gray-900"
              >
                Settings
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Date Display */}
        <div className="mb-8 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Today</h2>
              <p className="text-gray-600 mt-1">
                Solar: {today} | Lunar: {lunarDate}
              </p>
            </div>
            {weather && (
              <div className="text-right">
                <p className="text-sm text-gray-600">{weather.name}</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(weather.main.temp)}°C
                </p>
                <p className="text-sm text-gray-600 capitalize">
                  {weather.weather[0].description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Horoscope Card */}
        {horoscope ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Horoscope */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">
                  Your Daily Horoscope
                </h3>
                <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                  {horoscope.zodiacSign}
                </span>
              </div>

              <div className="mb-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">
                      {horoscope.fortuneScore}
                    </div>
                    <div className="text-sm text-gray-600">Fortune Score</div>
                  </div>
                  <div className="flex-1">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-blue-500"
                        style={{ width: `${horoscope.fortuneScore}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Western Reading
                  </h4>
                  <p className="text-gray-700">{horoscope.readings.western}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Lunar Reading
                  </h4>
                  <p className="text-gray-700">{horoscope.readings.lunar}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Can Chi</h4>
                  <p className="text-gray-700">{horoscope.readings.canChi}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Feng Shui
                  </h4>
                  <p className="text-gray-700">{horoscope.readings.fengShui}</p>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Categories */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h4 className="font-bold text-gray-900 mb-4">Categories</h4>
                <div className="space-y-4">
                  {Object.entries(horoscope.categories).map(
                    ([key, value]) => {
                      const numValue = value as number;
                      return (
                      <div key={key}>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-gray-700 capitalize">
                            {key}
                          </span>
                          <span className="text-sm font-bold text-gray-900">
                            {numValue}
                          </span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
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
                <h4 className="font-bold text-gray-900 mb-4">Lucky Today</h4>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-600">Color:</span>
                    <span className="ml-2 font-semibold text-gray-900">
                      {horoscope.luckyColor}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Number:</span>
                    <span className="ml-2 font-semibold text-gray-900">
                      {horoscope.luckyNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">
                      Auspicious Hours:
                    </span>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {horoscope.auspiciousHours.map((hour: string) => (
                        <span
                          key={hour}
                          className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs"
                        >
                          {hour}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Bad Hours:</span>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {horoscope.badHours.map((hour: string) => (
                        <span
                          key={hour}
                          className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs"
                        >
                          {hour}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <p className="text-gray-600">
              Please complete your profile to see your horoscope.
            </p>
            <Link
              to="/profile"
              className="mt-4 inline-block px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Complete Profile
            </Link>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 flex gap-4">
          <button
            onClick={() => navigate(`/horoscope/${today}`)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            View Today
          </button>
          <button
            onClick={() => {
              const tomorrow = format(
                new Date(Date.now() + 86400000),
                "yyyy-MM-dd"
              );
              navigate(`/horoscope/${tomorrow}`);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            View Tomorrow
          </button>
        </div>
      </main>
    </div>
  );
}
