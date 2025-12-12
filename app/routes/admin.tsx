import { useLoaderData, Form, useActionData } from "react-router";
import { connectDB } from "~/lib/utils/db";
import { CustomTextTemplate } from "~/lib/models/CustomTextTemplate";
import { User } from "~/lib/models/User";
import type { Route } from "./+types/admin";

/**
 * Admin loader - fetches templates and users
 */
export async function loader({ request }: Route.LoaderArgs) {
  // TODO: Add admin authentication check
  await connectDB();

  const templates = await CustomTextTemplate.find({ isActive: true }).sort({
    createdAt: -1,
  });
  const users = await User.find()
    .select("name email createdAt")
    .sort({ createdAt: -1 })
    .limit(50);

  return {
    templates: templates.map((t: any) => ({
      id: t._id.toString(),
      category: t.category,
      zodiacSign: t.zodiacSign,
      title: t.title,
      content: t.content,
    })),
    users: users.map((u: any) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      createdAt: u.createdAt,
    })),
  };
}

/**
 * Admin action - creates/updates templates
 */
export async function action({ request }: Route.ActionArgs) {
  await connectDB();

  const formData = await request.formData();
  const action = formData.get("action") as string;

  if (action === "create-template") {
    const template = new CustomTextTemplate({
      category: formData.get("category"),
      zodiacSign: formData.get("zodiacSign") || undefined,
      title: formData.get("title"),
      content: formData.get("content"),
    });
    await template.save();
    return { success: true, message: "Template created successfully" };
  }

  return { success: false, message: "Unknown action" };
}

/**
 * Admin panel component
 */
export default function Admin({}: Route.ComponentProps) {
  const { templates, users } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Admin Panel</h1>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {actionData?.success && (
          <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
            {actionData.message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Templates */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Text Templates
            </h2>

            <Form method="post" className="space-y-4 mb-6">
              <input type="hidden" name="action" value="create-template" />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  name="category"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="zodiac">Zodiac</option>
                  <option value="lunar">Lunar</option>
                  <option value="canchi">Can Chi</option>
                  <option value="fengshui">Feng Shui</option>
                  <option value="general">General</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Zodiac Sign (optional)
                </label>
                <input
                  type="text"
                  name="zodiacSign"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Content
                </label>
                <textarea
                  name="content"
                  required
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <button
                type="submit"
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Create Template
              </button>
            </Form>

            <div className="space-y-4">
              {templates.map((template: any) => (
                <div
                  key={template.id}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900">
                      {template.title}
                    </h3>
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                      {template.category}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{template.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Users */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Users ({users.length})
            </h2>
            <div className="space-y-2">
              {users.map((user: any) => (
                <div
                  key={user.id}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="font-semibold text-gray-900">{user.name}</div>
                  <div className="text-sm text-gray-600">{user.email}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    Joined: {new Date(user.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
