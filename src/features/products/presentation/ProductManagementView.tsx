"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { useAdminProducts, useDeleteProduct } from "../application";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { cn } from "@/shared/utils/utils";
import { Button } from "@/shared/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { CreateProductDialog } from "./CreateProductDialog";
import { AddProductVariantDialog } from "./AddProductVariantDialog";
import { BulkAdjustDialog } from "@/features/inventory/presentation/BulkAdjustDialog";
import { useProductInventory } from "@/features/inventory/application";
import type { InventoryWithItem } from "@/features/inventory/domain";
import { Separator } from "@/shared/components/ui/separator";

const formatCurrency = (value?: number | null) => {
  if (value == null) return "—";
  // Always use Western Arabic numerals (0-9) regardless of locale
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "DZD",
    numberingSystem: "latn",
  }).format(value);
};

const normalizeColor = (value?: string | null) => {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
};

const ProductVariantsCard = ({
  productId,
  productName,
}: {
  productId: number;
  productName: string;
}) => {
  const { data, isLoading } = useProductInventory(productId);

  const filteredItems = useMemo<InventoryWithItem[]>(
    () =>
      (data ?? []).filter(
        (entry) => normalizeColor(entry.item?.color) !== undefined
      ),
    [data]
  );

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Variants &amp; Inventory
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-40 w-full rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg font-semibold">
            Variants &amp; Inventory
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Manage product variants and adjust stock levels.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AddProductVariantDialog
            productId={productId}
            productName={productName}
          />
          <BulkAdjustDialog
            productId={productId}
            productName={productName}
            items={filteredItems}
            triggerLabel="Bulk adjust"
          />
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        {filteredItems.length === 0 ? (
          <div className="rounded-lg border border-dashed py-12 text-center text-sm text-muted-foreground">
            No variants with specified colours yet. Add a variant to begin
            tracking inventory.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Color</TableHead>
                <TableHead>Size</TableHead>
                <TableHead className="text-right">Inventory</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((entry) => (
                <TableRow key={entry.inventory.id}>
                  <TableCell className="font-medium">
                    {entry.item?.color}
                  </TableCell>
                  <TableCell>{entry.item?.size ?? "Unspecified"}</TableCell>
                  <TableCell className="text-right font-mono">
                    {entry.inventory.quantity ?? 0}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export const ProductManagementView = () => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<number | null>(null);
  const productsQuery = useAdminProducts();
  const products = productsQuery.data ?? [];
  const deleteProductMutation = useDeleteProduct();

  const filtered = useMemo(() => {
    if (!search.trim()) return products;
    const term = search.trim().toLowerCase();
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(term) ||
        (product.category ?? "").toLowerCase().includes(term)
    );
  }, [products, search]);

  useEffect(() => {
    if (!filtered.length) {
      setSelectedProductId(null);
      return;
    }

    if (
      !selectedProductId ||
      !filtered.some((product) => product.id === selectedProductId)
    ) {
      setSelectedProductId(filtered[0].id);
    }
  }, [filtered, selectedProductId]);

  const selectedProduct = useMemo(
    () => filtered.find((product) => product.id === selectedProductId) ?? null,
    [filtered, selectedProductId]
  );

  const handleDeleteClick = (productId: number, event: React.MouseEvent) => {
    event.stopPropagation();
    setProductToDelete(productId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!productToDelete) return;

    const wasSelectedProduct = selectedProductId === productToDelete;

    deleteProductMutation.mutate(productToDelete, {
      onSuccess: () => {
        setDeleteDialogOpen(false);
        setProductToDelete(null);
        if (wasSelectedProduct) {
          setSelectedProductId(null);
        }
      },
    });
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setProductToDelete(null);
  };

  if (productsQuery.isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg font-semibold">Products</CardTitle>
              <p className="text-sm text-muted-foreground">
                Manage base product information, pricing, and category details.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="max-w-xs"
                aria-label="Search products"
              />
              {selectedProduct ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() =>
                      router.push(
                        `/dashboard/products/edit/${selectedProduct.id}`
                      )
                    }
                  >
                    Edit product
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={(event) =>
                      handleDeleteClick(selectedProduct.id, event)
                    }
                    aria-label="Delete product"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </>
              ) : null}
              <CreateProductDialog
                onProductCreated={(id) => setSelectedProductId(id)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Pricing tiers</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((product) => (
                <TableRow
                  key={product.id}
                  className={cn(
                    "cursor-pointer transition-colors",
                    selectedProductId === product.id
                      ? "bg-muted"
                      : "hover:bg-muted/40"
                  )}
                  onClick={() => setSelectedProductId(product.id)}
                >
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    {product.category ? (
                      <Badge variant="secondary">{product.category}</Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Uncategorized
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-medium">
                        {formatCurrency(product.retail_price)}
                      </span>
                      {product.retail_price_2 ? (
                        <span className="text-xs text-muted-foreground">
                          2 units: {formatCurrency(product.retail_price_2)}
                        </span>
                      ) : null}
                      {product.retail_price_3 ? (
                        <span className="text-xs text-muted-foreground">
                          3 units: {formatCurrency(product.retail_price_3)}
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{0}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(event) => handleDeleteClick(product.id, event)}
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No products found matching “{search}”.
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Separator />

      {selectedProduct ? (
        <ProductVariantsCard
          key={selectedProduct.id}
          productId={selectedProduct.id}
          productName={selectedProduct.name}
        />
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Select a product to manage its variants.
          </CardContent>
        </Card>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this product? This action cannot
              be undone and will permanently delete the product, all its
              variants, inventory records, and associated product pages.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDeleteCancel}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={deleteProductMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteProductMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
