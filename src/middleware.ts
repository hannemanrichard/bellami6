import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Protected routes that require authentication
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/leads(.*)",
  "/orders(.*)",
  "/partners(.*)",
  "/balance(.*)",
  "/stats(.*)",
  "/settings(.*)",
  "/profile(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  // For protected routes, check authentication
  if (isProtectedRoute(req)) {
    const { userId, redirectToSignIn } = await auth();

    if (!userId) {
      return redirectToSignIn({ returnBackUrl: req.url });
    }
  }

  // For all other routes (auth routes, public routes, API routes), allow access
  return NextResponse.next();
});

// Optimized matcher: ONLY run middleware on routes that need Clerk
// This excludes pure public routes entirely to prevent Clerk handshake
export const config = {
  matcher: [
    /*
     * Only match routes that need Clerk middleware.
     * This prevents Clerk from executing on pure public routes like:
     * - / (home)
     * - /search
     * - /products/*
     * - /cart
     * - /thank-you
     * - /terms
     *
     * Static files are automatically excluded by Next.js.
     */
    // Protected routes that require authentication
    "/dashboard(.*)",
    "/leads(.*)",
    "/orders(.*)",
    "/partners(.*)",
    "/balance(.*)",
    "/stats(.*)",
    "/settings(.*)",
    "/profile(.*)",
    // Auth routes that need Clerk
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/sign-out(.*)",
    // API routes that use Clerk
    "/api/set-role(.*)",
    "/api/clerk(.*)",
  ],
};
