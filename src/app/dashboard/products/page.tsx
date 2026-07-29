import type { Metadata } from "next";
import { Shell } from "@/shared/components";
import { ProductManagementView } from "@/features/products";

export const metadata: Metadata = {
  title: "Products | Referio",
  description: "Browse and manage affiliate products",
};

export default function ProductsPage() {
  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        </div>
        <ProductManagementView />
      </div>
    </Shell>
  );
}
