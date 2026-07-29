'use client';

import { useFormatter, useTranslations } from "next-intl";
import { Button } from "@/shared/components/ui/button";
import { useCart } from "../hooks/useCart";

interface CartSummaryCardProps {
  onCheckout?: () => void;
  checkoutLabel?: string;
}

export const CartSummaryCard = ({
  onCheckout,
  checkoutLabel,
}: CartSummaryCardProps) => {
  const t = useTranslations("storefront.cart.summary");
  const formatter = useFormatter();
  const { totals } = useCart();

  const formatCurrency = (value: number) =>
    // Always use Western Arabic numerals (0-9) regardless of locale
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "DZD",
      numberingSystem: "latn",
    }).format(value);

  const buttonLabel = checkoutLabel ?? t("checkout");

  return (
    <aside className="rounded-3xl border border-[#f0f0f0] bg-white p-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-[#222]">{t("title")}</h2>
          <p className="text-xs text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="space-y-3 rounded-2xl bg-[#fafafa] p-4 text-sm">
          <div className="flex items-center justify-between">
            <span>{t("items")}</span>
            <span className="font-medium">{totals.itemsCount}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>{t("quantity")}</span>
            <span className="font-medium">{totals.totalQuantity}</span>
          </div>
          <div className="flex items-center justify-between text-base font-semibold text-[#222]">
            <span>{t("total")}</span>
            <span>{formatCurrency(totals.totalPrice)}</span>
          </div>
        </div>

        <Button
          className="w-full rounded-full bg-[#ff5a5f] text-white hover:bg-[#ff5a5f]/90"
          disabled={totals.itemsCount === 0}
          onClick={onCheckout}
        >
          {buttonLabel}
        </Button>
        <p className="text-[11px] text-muted-foreground">{t("disclaimer")}</p>
      </div>
    </aside>
  );
};

