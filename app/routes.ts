import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/index.tsx"),
  route("login", "routes/login.tsx"),
  route("dashboard", "routes/dashboard.tsx"),
  route("horoscope/:date", "routes/horoscope.$date.tsx"),
  route("profile", "routes/profile.tsx"),
  route("settings", "routes/settings.tsx"),
  route("admin", "routes/admin.tsx"),
  // API routes
  route("api/lunar/convert", "routes/api/lunar.ts"),
  route("api/zodiac/:birthdate", "routes/api/zodiac.ts"),
  route("api/user/*", "routes/api/user.ts"),
  route("api/horoscope/:userId/:date", "routes/api/horoscope.ts"),
  route("api/auth/google", "routes/api/auth.google.ts"),
] satisfies RouteConfig;
