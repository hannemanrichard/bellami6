'use client';

import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import type { CartItem } from "../types";
import { useCartActions } from "../store/cartStore";
import { Button } from "@/shared/components/ui/button";

interface CartItemRowProps {
  item: CartItem;
  showThumbnail?: boolean;
}

export const CartItemRow = ({ item, showThumbnail = true }: CartItemRowProps) => {
  const t = useTranslations("storefront.cartItem");
  const formatter = useFormatter();
  const { updateQuantity, removeItem } = useCartActions();

  const handleIncrement = () => updateQuantity(item.itemId, item.quantity + 1);
  const handleDecrement = () => updateQuantity(item.itemId, item.quantity - 1);

  const formatCurrency = (value: number) =>
    // Always use Western Arabic numerals (0-9) regardless of locale
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "DZD",
      numberingSystem: "latn",
    }).format(value);

  return (
    <div className="flex gap-4 rounded-2xl border border-[#f0f0f0] bg-white/95 p-4 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-transform duration-200 hover:-translate-y-[2px] hover:shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
      {showThumbnail ? (
        <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-[#f5f5f5] bg-[#fafafa]">
          {item.thumbnail ? (
            <Image
              src={item.thumbnail}
              alt={item.name}
              fill
              className="object-cover"
              sizes="96px"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[11px] text-muted-foreground">
              {t("noImage")}
            </div>
          )}
        </div>
      ) : null}
      <div className="flex w-full flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-base font-semibold text-[#222]">{item.name}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
              {item.color ? (
                <span className="flex items-center gap-1.5">
                  {item.colorHex ? (
                    <span
                      className="h-3 w-3 rounded-full border border-[#d0d0d0]"
                      style={{ backgroundColor: item.colorHex }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{item.color}</span>
                </span>
              ) : null}
              {item.size ? <span>{`${t("size")}: ${item.size}`}</span> : null}
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-[#ff5a5f]">
              {formatCurrency(item.price * item.quantity)}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(item.price)} {t("each")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-3 rounded-full border border-[#e6e6e6] bg-white px-3 py-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={item.quantity <= 1}
              onClick={handleDecrement}
              className="h-7 w-7 rounded-full border border-[#e6e6e6] text-sm"
            >
              –
            </Button>
            <span className="min-w-[2rem] text-center text-sm font-semibold">{item.quantity}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleIncrement}
              disabled={item.maxQuantity ? item.quantity >= item.maxQuantity : false}
              className="h-7 w-7 rounded-full border border-[#e6e6e6] text-sm"
            >
              +
            </Button>
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.itemId)}
            className="text-xs font-medium text-muted-foreground underline-offset-4 transition hover:text-[#ff5a5f] hover:underline"
          >
            {t("remove")}
          </button>
        </div>
      </div>
    </div>
  );
};
