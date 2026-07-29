"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/shared/hooks/use-auth";
import { cn } from "@/shared/utils/utils";
import { useTranslations } from "next-intl";

export function MainNav() {
  const pathname = usePathname();
  const { isAdmin } = useAuth();
  const t = useTranslations();

  // Define routes based on roles
  const adminRoutes = [
    {
      href: "/dashboard",
      label: t("navigation.home"),
    },
    {
      href: "/leads",
      label: t("navigation.leads"),
    },
    {
      href: "/parcels",
      label: t("navigation.parcels"),
    },
    {
      href: "/products",
      label: t("navigation.products"),
    },
    {
      href: "/orders",
      label: t("navigation.orders"),
    },
    {
      href: "/partners",
      label: t("navigation.partners"),
    },
    {
      href: "/stats",
      label: t("navigation.stats"),
    },
  ];

  const partnerRoutes = [
    {
      href: "/dashboard",
      label: t("navigation.home"),
    },
    {
      href: "/leads",
      label: t("navigation.leads"),
    },
    {
      href: "/orders",
      label: t("navigation.orders"),
    },
    {
      href: "/products",
      label: t("navigation.products"),
    },
    {
      href: "/balance",
      label: t("navigation.balance"),
    },
    {
      href: "/settings",
      label: t("navigation.settings"),
    },
  ];

  // Select routes based on role
  const routes = isAdmin ? adminRoutes : partnerRoutes;

  return (
    <nav className="flex items-center space-x-4 lg:space-x-6">
      {routes.map((route) => (
        <Link
          key={route.href}
          href={route.href}
          className={cn(
            "text-sm font-medium transition-colors hover:text-primary",
            pathname === route.href
              ? "text-black dark:text-white"
              : "text-muted-foreground"
          )}
        >
          {route.label}
        </Link>
      ))}
    </nav>
  );
}
