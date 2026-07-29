'use client';

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useCart } from "../hooks/useCart";
import { CartItemRow } from "./CartItemRow";
import { CartSummaryCard } from "./CartSummaryCard";

interface CartPageContentProps {
  onCheckout?: () => void;
}

export const CartPageContent = ({ onCheckout }: CartPageContentProps) => {
  const t = useTranslations("storefront.cart");
  const { items, isEmpty } = useCart();

  if (isEmpty) {
    return (
      <div className="rounded-3xl border border-dashed border-muted-foreground/40 bg-white py-16 text-center shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
        <p className="text-sm text-muted-foreground">
          {t("emptyMessage")}{" "}
          <Link href="/search" className="font-semibold text-[#ff5a5f] hover:underline">
            {t("emptyLink")}
          </Link>{" "}
          {t("emptySuffix")}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[2.2fr_1fr]">
      <div className="space-y-4">
        {items.map((item) => (
          <CartItemRow key={item.itemId} item={item} />
        ))}
      </div>
      <CartSummaryCard onCheckout={onCheckout} />
    </div>
  );
};

