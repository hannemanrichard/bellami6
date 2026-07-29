import type { Metadata } from "next";
import { StorefrontCartPageView } from "@/features/cart";
import { StorefrontLayout } from "@/shared/components/layout";

export const metadata: Metadata = {
  title: "Your Cart",
  description: "Review items in your cart before submitting your COD order.",
};

export default function CartPage() {
  return (
    <StorefrontLayout>
      <StorefrontCartPageView />
    </StorefrontLayout>
  );
}

