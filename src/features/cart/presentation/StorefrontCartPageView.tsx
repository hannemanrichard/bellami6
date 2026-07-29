"use client";

import { useTranslations } from "next-intl";
import { CartPageContent } from "./CartPageContent";

export const StorefrontCartPageView = () => {
  const t = useTranslations("storefront.cart");

  return (
    <div className="container mx-auto space-y-10 px-4">
      <header className="space-y-2 text-center md:text-left">
        <h1 className="text-3xl font-bold tracking-tight">{t("pageTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("pageSubtitle")}</p>
      </header>
      <CartPageContent />
    </div>
  );
};

