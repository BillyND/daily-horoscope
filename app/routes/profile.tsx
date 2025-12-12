import { useLoaderData, Form, useActionData, useNavigate } from "react-router";
import { format } from "date-fns";
import type { Route } from "./+types/profile";

/**
 * Loader for profile page
 */
export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");

  if (!userId) {
    throw new Response("Unauthorized", { status: 401 });
  }

  const userResponse = await fetch(`${url.origin}/api/user/me?userId=${userId}`);
  if (!userResponse.ok) {
    throw new Response("Failed to fetch user", { status: 500 });
  }

  const user = await userResponse.json();

  return {
    userId,
    user,
  };
}

/**
 * Action for updating profile
 */
export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const userId = formData.get("userId") as string;

  const updateData: any = {};
  if (formData.get("birthdate")) updateData.birthdate = formData.get("birthdate");
  if (formData.get("gender")) updateData.gender = formData.get("gender");
  if (formData.get("timeOfBirth")) updateData.timeOfBirth = formData.get("timeOfBirth");
  if (formData.get("job")) updateData.job = formData.get("job");
  if (formData.get("relationshipStatus")) updateData.relationshipStatus = formData.get("relationshipStatus");
  if (formData.get("location")) updateData.location = formData.get("location");

  const response = await fetch(`${new URL(request.url).origin}/api/user`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...updateData, userId }),
  });

  if (!response.ok) {
    return { error: "Failed to update profile" };
  }

  return { success: true };
}

/**
 * Profile page component
 */
export default function Profile({}: Route.ComponentProps) {
  const { userId, user } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button onClick={() => navigate("/dashboard")} className="text-xl font-bold text-gray-900">
                Daily Horoscope
              </button>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={() => navigate("/dashboard")} className="text-gray-700 hover:text-gray-900">
                Dashboard
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Profile</h1>

          {actionData?.success && (
            <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
              Profile updated successfully!
            </div>
          )}

          {actionData?.error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {actionData.error}
            </div>
          )}

          <Form method="post" className="space-y-6">
            <input type="hidden" name="userId" value={userId} />

            {/* Personal Info */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Personal Information</h2>
              <div className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    defaultValue={user.name}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    defaultValue={user.email}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>

                <div>
                  <label htmlFor="birthdate" className="block text-sm font-medium text-gray-700 mb-1">
                    Birthdate (Solar)
                  </label>
                  <input
                    type="date"
                    id="birthdate"
                    name="birthdate"
                    defaultValue={user.birthdate ? format(new Date(user.birthdate), "yyyy-MM-dd") : ""}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  {user.lunarBirthdate && (
                    <p className="mt-1 text-sm text-gray-600">
                      Lunar: {format(new Date(user.lunarBirthdate), "yyyy-MM-dd")}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                    Gender
                  </label>
                  <select
                    id="gender"
                    name="gender"
                    defaultValue={user.gender}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="timeOfBirth" className="block text-sm font-medium text-gray-700 mb-1">
                    Time of Birth (HH:mm)
                  </label>
                  <input
                    type="time"
                    id="timeOfBirth"
                    name="timeOfBirth"
                    defaultValue={user.timeOfBirth || ""}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Additional Info */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Additional Information</h2>
              <div className="space-y-4">
                <div>
                  <label htmlFor="job" className="block text-sm font-medium text-gray-700 mb-1">
                    Job
                  </label>
                  <input
                    type="text"
                    id="job"
                    name="job"
                    defaultValue={user.job || ""}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="relationshipStatus" className="block text-sm font-medium text-gray-700 mb-1">
                    Relationship Status
                  </label>
                  <input
                    type="text"
                    id="relationshipStatus"
                    name="relationshipStatus"
                    defaultValue={user.relationshipStatus || ""}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    id="location"
                    name="location"
                    defaultValue={user.location || ""}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </Form>
        </div>
      </main>
    </div>
  );
}
