import {
  useStandardMutation,
  useStandardQuery,
} from "@/shared/hooks/useReactQuery";
import { useQueryClient } from "@tanstack/react-query";
import type {
  CreateProductPagePayload,
  CreateProductPayload,
  UpdateProductPagePayload,
  UpdateProductPayload,
} from "./services/productApplicationService";
import { productApplicationService } from "./services/productApplicationService";
import type { ProductEntity, ProductPageEntity } from "../domain";

const catalogKey = ["products", "catalog"];
const adminProductsKey = ["products", "admin"];
const productItemsKey = (productId: number) => [
  "products",
  productId.toString(),
  "items",
];
const productInventoryKey = (productId: number) => [
  "products",
  productId.toString(),
  "inventory",
];
const productPageKey = (slug: string) => ["product-pages", slug];
const productPagesSearchKey = (term: string) => [
  "product-pages",
  "search",
  term,
];
const productPagesRootKey = ["product-pages"];

export const useProductCatalog = (searchTerm?: string) => {
  const trimmed = searchTerm?.trim() ?? "";
  const enabled = !searchTerm || trimmed.length === 0 || trimmed.length > 1;

  return useStandardQuery(
    searchTerm ? [...catalogKey, "search", trimmed] : catalogKey,
    () => productApplicationService.getCatalog(trimmed),
    {
      enabled,
      staleTime: 2 * 60 * 1000,
    }
  );
};

export const useProductPage = (slug: string) => {
  return useStandardQuery(
    productPageKey(slug),
    () => productApplicationService.getProductPageBySlug(slug),
    {
      enabled: Boolean(slug),
      staleTime: 60 * 1000,
    }
  );
};

export const useProduct = (productId: number) => {
  return useStandardQuery(
    ["products", productId.toString()],
    () => productApplicationService.getProductById(productId) as Promise<ProductEntity | null>,
    {
      enabled: productId > 0,
      staleTime: 60 * 1000,
    }
  );
};

export const useProductPageSearch = (term: string) => {
  const trimmed = term.trim();
  return useStandardQuery(
    productPagesSearchKey(trimmed),
    () => productApplicationService.searchProductPages(trimmed),
    {
      enabled: trimmed.length === 0 || trimmed.length > 1,
      staleTime: 2 * 60 * 1000,
    }
  );
};

export const useAdminProducts = () => {
  return useStandardQuery(
    adminProductsKey,
    () => productApplicationService.getAdminProducts(),
    {
      staleTime: 60 * 1000,
    }
  );
};

export const useProductItems = (productId: number) => {
  return useStandardQuery(
    productItemsKey(productId),
    () => productApplicationService.getProductItems(productId),
    {
      enabled: productId > 0,
      staleTime: 60 * 1000,
    }
  );
};

export const useProductInventory = (productId: number) => {
  return useStandardQuery(
    productInventoryKey(productId),
    () => productApplicationService.getProductInventory(productId),
    {
      enabled: productId > 0,
      staleTime: 30 * 1000,
    }
  );
};

export const useCreateProduct = () => {
  return useStandardMutation(
    (payload: CreateProductPayload) =>
      productApplicationService.createProductWithRelations(payload),
    {
      invalidateQueries: [catalogKey, adminProductsKey],
      successMessage: "Product created successfully",
      errorMessage: "Failed to create product",
    }
  );
};

export const useCreateProductPage = () => {
  const queryClient = useQueryClient();

  return useStandardMutation(
    (payload: CreateProductPagePayload) =>
      productApplicationService.createProductPage(payload),
    {
      successMessage: "Product page created successfully",
      errorMessage: "Failed to create product page",
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: productPagesRootKey });
      },
    }
  );
};

export const useUpdateProductPage = () => {
  const queryClient = useQueryClient();

  return useStandardMutation(
    ({
      pageId,
      payload,
    }: {
      pageId: number;
      payload: Partial<ProductPageEntity>;
    }) => productApplicationService.updateProductPage(pageId, payload),
    {
      successMessage: "Product page updated successfully",
      errorMessage: "Failed to update product page",
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: productPagesRootKey });
        queryClient.invalidateQueries({ queryKey: productPageKey(data.slug) });
      },
    }
  );
};

export const useUpdateProductPageWithRelations = () => {
  const queryClient = useQueryClient();

  return useStandardMutation(
    ({
      pageId,
      payload,
    }: {
      pageId: number;
      payload: UpdateProductPagePayload;
    }) => productApplicationService.updateProductPageWithRelations(pageId, payload),
    {
      successMessage: "Product page updated successfully",
      errorMessage: "Failed to update product page",
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: productPagesRootKey });
        queryClient.invalidateQueries({ queryKey: productPageKey(data.page.slug) });
      },
    }
  );
};

export const useDeleteProductPage = () => {
  const queryClient = useQueryClient();

  return useStandardMutation(
    (pageId: number) => productApplicationService.deleteProductPage(pageId),
    {
      successMessage: "Product page deleted successfully",
      errorMessage: "Failed to delete product page",
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: productPagesRootKey });
      },
    }
  );
};

export const useCreateProductItem = () => {
  const queryClient = useQueryClient();

  return useStandardMutation(
    ({
      productId,
      variant,
    }: {
      productId: number;
      variant: Parameters<typeof productApplicationService.addProductItem>[1];
    }) => productApplicationService.addProductItem(productId, variant),
    {
      successMessage: "Variant added successfully",
      errorMessage: "Failed to add variant",
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({ queryKey: adminProductsKey });
        queryClient.invalidateQueries({
          queryKey: productItemsKey(variables.productId),
        });
        queryClient.invalidateQueries({
          queryKey: productInventoryKey(variables.productId),
        });
      },
    }
  );
};

export const useUpdateProduct = () => {
  return useStandardMutation(
    ({
      productId,
      payload,
    }: {
      productId: number;
      payload: UpdateProductPayload;
    }) =>
      productApplicationService.updateProductWithRelations(productId, payload),
    {
      invalidateQueries: [catalogKey, adminProductsKey],
      successMessage: "Product updated successfully",
      errorMessage: "Failed to update product",
    }
  );
};

export const useDeleteProduct = () => {
  return useStandardMutation(
    (productId: number) => productApplicationService.deleteProduct(productId),
    {
      invalidateQueries: [catalogKey, adminProductsKey],
      successMessage: "Product deleted successfully",
      errorMessage: "Failed to delete product",
    }
  );
};

export const useBulkInventoryUpdate = () => {
  return useStandardMutation(
    ({
      productId,
      adjustments,
    }: {
      productId: number;
      adjustments: Parameters<
        typeof productApplicationService.bulkUpdateInventory
      >[1];
    }) => productApplicationService.bulkUpdateInventory(productId, adjustments),
    {
      invalidateQueries: [catalogKey],
      successMessage: "Inventory updated successfully",
      errorMessage: "Failed to update inventory",
    }
  );
};
