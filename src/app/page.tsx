import type { Metadata } from "next";
import { StorefrontHomePageContent } from "@/features/products";
import { StorefrontLayout } from "@/shared/components/layout";

export const metadata: Metadata = {
  title: "Bellami Fashion store",
  description: "Bellami Fashion store - Buy the best quality fashion products",
};

export default function Home() {
  return (
    <StorefrontLayout>
      <StorefrontHomePageContent />
    </StorefrontLayout>
  );
}
