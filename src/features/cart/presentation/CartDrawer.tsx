'use client';

import { useTranslations } from "next-intl";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { Button } from "@/shared/components/ui/button";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { CartItemRow } from "./CartItemRow";
import { CartSummaryCard } from "./CartSummaryCard";
import { useCart } from "../hooks/useCart";

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCheckout?: () => void;
}

export const CartDrawer = ({ open, onOpenChange, onCheckout }: CartDrawerProps) => {
  const t = useTranslations("storefront.cart");
  const { items, isEmpty } = useCart();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-4 overflow-hidden p-0 sm:max-w-lg">
        <SheetHeader className="border-b p-6">
          <SheetTitle>{t("drawerTitle")}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 space-y-4 overflow-hidden p-6">
          {isEmpty ? (
            <div className="rounded-lg border bg-muted/20 p-10 text-center text-sm text-muted-foreground">
              {t("drawerEmpty")}
            </div>
          ) : (
            <ScrollArea className="h-full">
              <div className="flex flex-col gap-4 pr-4">
                {items.map((item) => (
                  <CartItemRow key={item.itemId} item={item} />
                ))}
              </div>
            </ScrollArea>
          )}
          <CartSummaryCard
            onCheckout={onCheckout}
            checkoutLabel={t("drawerCheckout")}
          />
        </div>
        <SheetFooter className="border-t bg-muted/20 p-6">
          <SheetClose asChild>
            <Button variant="outline" className="w-full">
              {t("drawerContinue")}
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

