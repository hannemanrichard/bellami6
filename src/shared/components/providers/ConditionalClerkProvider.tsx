"use client";

import { usePathname } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
import dynamic from "next/dynamic";

// Dynamically import ClerkProvider with no SSR to defer loading
const ClerkProvider = dynamic(
  () => import("@clerk/nextjs").then((mod) => ({ default: mod.ClerkProvider })),
  { ssr: false }
);

// Define protected routes that need Clerk
const PROTECTED_ROUTE_PATTERNS = [
  /^\/dashboard/,
  /^\/leads/,
  /^\/orders/,
  /^\/partners/,
  /^\/balance/,
  /^\/stats/,
  /^\/settings/,
  /^\/profile/,
  /^\/sign-in/,
  /^\/sign-up/,
  /^\/sign-out/,
];

const needsClerk = (pathname: string | null): boolean => {
  if (!pathname) return false;

  // Always return true for auth routes
  if (pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up")) {
    return true;
  }

  // Check if pathname matches any protected route pattern
  return PROTECTED_ROUTE_PATTERNS.some((pattern) => pattern.test(pathname));
};

interface ConditionalClerkProviderProps {
  children: React.ReactNode;
}

export const ConditionalClerkProvider = ({
  children,
}: ConditionalClerkProviderProps) => {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Ensure component is mounted before checking pathname to avoid hydration issues
  useEffect(() => {
    setMounted(true);
  }, []);

  const shouldLoadClerk = useMemo(() => {
    if (!mounted) return false;
    return needsClerk(pathname);
  }, [pathname, mounted]);

  if (!shouldLoadClerk) {
    // Don't load Clerk on public routes - return children directly
    return <>{children}</>;
  }

  // Load ClerkProvider only on protected/auth routes
  return (
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
    >
      {children}
    </ClerkProvider>
  );
};
