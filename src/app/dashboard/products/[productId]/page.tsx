import React from "react";
import { Metadata } from "next";
import { ProductEditor } from "@/features/products/presentation/ProductEditor";
import { Button } from "@/shared/components/ui/button";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

interface ProductPageProps {
  params: Promise<{
    productId: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { productId } = await params;
  // You can fetch product data here to generate dynamic metadata
  return {
    title: `Product ${productId} | Referio`,
    description: "Product details and performance metrics",
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { productId } = await params;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Product Details</h1>
          <p className="text-sm text-muted-foreground">
            View and manage product information
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/products">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Link>
        </Button>
      </div>

      <ProductEditor productId={Number(productId)} />
    </div>
  );
}
