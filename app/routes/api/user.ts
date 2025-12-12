import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { connectDB } from "~/lib/utils/db";
import { User } from "~/lib/models/User";
import { convertSolarToLunar } from "~/lib/utils/astrology";

/**
 * GET /api/user/me or /api/user?userId=xxx
 * Returns current user data
 */
export async function loader({ request }: LoaderFunctionArgs) {
  try {
    await connectDB();

    // Get userId from query params (simplified - in production use proper session)
    const url = new URL(request.url);
    const userId = url.searchParams.get("userId");
    if (!userId) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findById(userId).select("-__v");
    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json({
      id: user._id,
      email: user.email,
      name: user.name,
      picture: user.picture,
      birthdate: user.birthdate,
      lunarBirthdate: user.lunarBirthdate,
      gender: user.gender,
      timeOfBirth: user.timeOfBirth,
      job: user.job,
      relationshipStatus: user.relationshipStatus,
      location: user.location,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  } catch (error) {
    console.error("===> Error getting user:", error);
    return Response.json({ error: "Failed to get user" }, { status: 500 });
  }
}

/**
 * POST /api/user
 * Create or update user profile
 */
export async function action({ request }: ActionFunctionArgs) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      userId,
      birthdate,
      gender,
      timeOfBirth,
      job,
      relationshipStatus,
      location,
    } = body;

    if (!userId) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Convert solar to lunar if birthdate provided
    let lunarBirthdate;
    if (birthdate) {
      const solarDate = new Date(birthdate);
      const lunar = convertSolarToLunar(solarDate);
      lunarBirthdate = new Date(
        solarDate.getFullYear(),
        lunar.month - 1,
        lunar.day
      );
    }

    const updateData: any = {};
    if (birthdate) updateData.birthdate = new Date(birthdate);
    if (lunarBirthdate) updateData.lunarBirthdate = lunarBirthdate;
    if (gender) updateData.gender = gender;
    if (timeOfBirth !== undefined) updateData.timeOfBirth = timeOfBirth;
    if (job !== undefined) updateData.job = job;
    if (relationshipStatus !== undefined)
      updateData.relationshipStatus = relationshipStatus;
    if (location !== undefined) updateData.location = location;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json({
      id: user._id,
      email: user.email,
      name: user.name,
      birthdate: user.birthdate,
      lunarBirthdate: user.lunarBirthdate,
      gender: user.gender,
      timeOfBirth: user.timeOfBirth,
      job: user.job,
      relationshipStatus: user.relationshipStatus,
      location: user.location,
    });
  } catch (error) {
    console.error("===> Error updating user:", error);
    return Response.json({ error: "Failed to update user" }, { status: 500 });
  }
}
