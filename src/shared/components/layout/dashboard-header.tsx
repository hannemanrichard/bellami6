"use client";

import { SidebarTrigger } from "@/shared/components/ui/sidebar";
import { useTranslations } from "next-intl";

export const DashboardHeader = () => {
  const t = useTranslations();

  return (
    <header className="flex h-14 items-center gap-4 border-b px-4 lg:h-[60px]">
      <SidebarTrigger />
      <div className="font-semibold sm:block hidden">
        {t("navigation.home")}
      </div>
    </header>
  );
};
