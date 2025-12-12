import { redirect } from "react-router";
import type { Route } from "./+types/index";

/**
 * Root index route - redirects to dashboard or login
 */
export async function loader({ request }: Route.LoaderArgs) {
  // Check if user is logged in (simplified check)
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");

  if (userId) {
    return redirect("/dashboard");
  }

  return redirect("/login");
}
