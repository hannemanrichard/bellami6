import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { productApplicationService } from "../../application/services/productApplicationService";
import {
  useAdminProducts,
  useBulkInventoryUpdate,
  useCreateProduct,
  useProduct,
  useProductCatalog,
  useProductInventory,
  useProductItems,
  useProductPage,
  useProductPageSearch,
  useUpdateProduct,
  useUpdateProductPage,
} from "../../application/useProducts";

jest.mock("../../application/services/productApplicationService");
jest.mock("@/shared/hooks/use-toast", () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

const mockProductApplicationService = productApplicationService as jest.Mocked<
  typeof productApplicationService
>;

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
};

describe("Products hooks", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fetches catalog data", async () => {
    const mockCatalog = [{ id: 1, name: "Product" }];
    mockProductApplicationService.getCatalog.mockResolvedValue(mockCatalog as any);

    const { result } = renderHook(() => useProductCatalog(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockCatalog);
    expect(mockProductApplicationService.getCatalog).toHaveBeenCalledWith("");
  });

  it("searches product pages when term provided", async () => {
    const mockPages = [{ id: 1, slug: "product" }];
    mockProductApplicationService.searchProductPages.mockResolvedValue(mockPages as any);

    const { result } = renderHook(() => useProductPageSearch("pro"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockPages);
    expect(mockProductApplicationService.searchProductPages).toHaveBeenCalledWith("pro");
  });

  it("fetches product page by slug", async () => {
    const mockPage = { page: { id: 1, slug: "product" } };
    mockProductApplicationService.getProductPageBySlug.mockResolvedValue(mockPage as any);

    const { result } = renderHook(() => useProductPage("product"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockPage);
    expect(mockProductApplicationService.getProductPageBySlug).toHaveBeenCalledWith("product");
  });

  it("fetches admin products", async () => {
    const mockProducts = [{ id: 1, name: "Product" }];
    mockProductApplicationService.getAdminProducts.mockResolvedValue(mockProducts as any);

    const { result } = renderHook(() => useAdminProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockProducts);
  });

  it("fetches product items", async () => {
    const mockItems = [{ id: 1, product_id: 1 }];
    mockProductApplicationService.getProductItems.mockResolvedValue(mockItems as any);

    const { result } = renderHook(() => useProductItems(1), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockItems);
  });

  it("fetches product by id", async () => {
    const mockProduct = { id: 1, name: "Product" };
    mockProductApplicationService.getProductById.mockResolvedValue(mockProduct as any);

    const { result } = renderHook(() => useProduct(1), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockProduct);
    expect(mockProductApplicationService.getProductById).toHaveBeenCalledWith(1);
  });

  it("fetches product inventory", async () => {
    const mockInventory = { product_id: 1, in_stock: 10, ordered: 0, in_delivery: 0, delivered: 0 };
    mockProductApplicationService.getProductInventory.mockResolvedValue(mockInventory as any);

    const { result } = renderHook(() => useProductInventory(1), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockInventory);
  });

  it("creates product via mutation", async () => {
    const mockResponse = { product: { id: 1 } };
    mockProductApplicationService.createProductWithRelations.mockResolvedValue(mockResponse as any);

    const { result } = renderHook(() => useCreateProduct(), { wrapper: createWrapper() });

    await result.current.mutateAsync({
      product: {
        name: "Product",
        retail_price: 100,
      } as any,
    });

    expect(mockProductApplicationService.createProductWithRelations).toHaveBeenCalled();
  });

  it("updates product via mutation", async () => {
    mockProductApplicationService.updateProductWithRelations.mockResolvedValue();

    const { result } = renderHook(() => useUpdateProduct(), { wrapper: createWrapper() });

    await result.current.mutateAsync({
      productId: 1,
      payload: {
        product: { name: "Updated" },
      },
    });

    expect(mockProductApplicationService.updateProductWithRelations).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ product: { name: "Updated" } })
    );
  });

  it("updates product page via mutation", async () => {
    mockProductApplicationService.updateProductPage.mockResolvedValue({
      id: 1,
      slug: "product",
    } as any);

    const { result } = renderHook(() => useUpdateProductPage(), {
      wrapper: createWrapper(),
    });

    await result.current.mutateAsync({
      pageId: 1,
      slug: "product",
      payload: { headline: "Updated headline" },
    });

    expect(mockProductApplicationService.updateProductPage).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ headline: "Updated headline" })
    );
  });

  it("updates inventory via mutation", async () => {
    const snapshot = { product_id: 1, in_stock: 5, ordered: 0, in_delivery: 0, delivered: 0 };
    mockProductApplicationService.bulkUpdateInventory.mockResolvedValue(snapshot as any);

    const { result } = renderHook(() => useBulkInventoryUpdate(), {
      wrapper: createWrapper(),
    });

    await result.current.mutateAsync({
      productId: 1,
      adjustments: [{ itemId: 1, quantity: 10 }],
    });

    expect(mockProductApplicationService.bulkUpdateInventory).toHaveBeenCalledWith(1, [
      { itemId: 1, quantity: 10 },
    ]);
  });
});

