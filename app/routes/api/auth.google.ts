import { redirect, type LoaderFunctionArgs } from "react-router";
import { connectDB } from "~/lib/utils/db";
import { User } from "~/lib/models/User";

/**
 * GET /api/auth/google
 * Initiates Google OAuth login
 */
export async function loader({ request }: LoaderFunctionArgs) {
  try {
    const url = new URL(request.url);
    const code = url.searchParams.get("code");

    if (!code) {
      // Redirect to Google OAuth
      const clientId = process.env.GOOGLE_CLIENT_ID;
      const redirectUri =
        process.env.GOOGLE_REDIRECT_URI || `${url.origin}/api/auth/google`;
      const scope = "openid email profile";

      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent`;

      return redirect(authUrl);
    }

    // Exchange code for token
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI || `${url.origin}/api/auth/google`;

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        code,
        client_id: clientId!,
        client_secret: clientSecret!,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenResponse.ok) {
      return Response.json(
        { error: "Failed to exchange code for token" },
        { status: 400 }
      );
    }

    const tokens = await tokenResponse.json();

    // Get user info from Google
    const userInfoResponse = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
        },
      }
    );

    if (!userInfoResponse.ok) {
      return Response.json(
        { error: "Failed to get user info" },
        { status: 400 }
      );
    }

    const userInfo = await userInfoResponse.json();

    await connectDB();

    // Find or create user
    let user = await User.findOne({ googleId: userInfo.id });
    if (!user) {
      user = new User({
        googleId: userInfo.id,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
        gender: "other", // Default, user can update later
      });
      await user.save();
    } else {
      // Update user info
      user.email = userInfo.email;
      user.name = userInfo.name;
      user.picture = userInfo.picture;
      await user.save();
    }

    // Set session (simplified - in production use proper session management)
    // For now, redirect with user ID in query param (not secure, but works for demo)
    // In production, use httpOnly cookies with session ID

    return redirect(`/dashboard?userId=${user._id}`);
  } catch (error) {
    console.error("===> Error in Google OAuth:", error);
    return Response.json({ error: "Authentication failed" }, { status: 500 });
  }
}
