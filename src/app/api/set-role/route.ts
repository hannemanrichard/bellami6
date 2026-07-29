import logger from "@/shared/utils/logger";
import { clerkClient, currentUser, getAuth } from "@clerk/nextjs/server";
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { userId } = getAuth(req);

  if (!userId) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  try {
    logger.debug("Setting role...");
    // Get the current user
    const user = await currentUser();

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Set the user's role in Clerk metadata
    // Only set role if not already initialized
    const clerk = await clerkClient();
    if (!user.publicMetadata?.role) {
      await clerk.users.updateUser(user.id, {
        publicMetadata: {
          role: "partner",
        },
      });
    }

    // Initialize Supabase client
    const supabase = createRouteHandlerClient({ cookies });

    // Add user to partners table
    const { error } = await supabase
      .from("partners")
      .upsert({
        email: user.emailAddresses[0].emailAddress,
        fullname: `${user.firstName} ${user.lastName}`,
        username: user.emailAddresses[0].emailAddress.split("@")[0],
        avatar: user.imageUrl,
      })
      .select()
      .single();

    if (error) {
      logger.error(
        "Error adding partner",
        error instanceof Error ? error : new Error(String(error))
      );
      // return new NextResponse("Error adding partner", { status: 500 });
    }

    await clerk.users.updateUser(user.id, {
      publicMetadata: {
        onboardingComplete: true,
      },
    });

    // Redirect to dashboard
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error(
      "Error in set-role",
      error instanceof Error ? error : new Error(String(error))
    );
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
