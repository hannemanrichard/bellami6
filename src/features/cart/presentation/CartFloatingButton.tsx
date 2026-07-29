'use client';

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { ShoppingBag } from "lucide-react";
import { CartDrawer } from "./CartDrawer";
import { useCart } from "../hooks/useCart";

interface CartFloatingButtonProps {
  onCheckout?: () => void;
}

export const CartFloatingButton = ({ onCheckout }: CartFloatingButtonProps) => {
  const t = useTranslations("storefront.cart");
  const { totals } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <>
      <CartDrawer open={open} onOpenChange={setOpen} onCheckout={onCheckout} />
      <Button
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 shadow-lg"
        size="lg"
        onClick={() => setOpen(true)}
      >
        <ShoppingBag className="h-5 w-5" />
        {t("floatingButton")}
        {totals.totalQuantity > 0 ? (
          <Badge variant="secondary">{totals.totalQuantity}</Badge>
        ) : null}
      </Button>
    </>
  );
};

