import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { inventoryApplicationService } from "../../application/services/inventoryApplicationService";
import {
  useBulkAdjustInventory,
  useItemInventory,
  useProductInventory,
  useProductInventoryPhases,
  useSoldUnitsByDateRange,
  useUpdateInventoryQuantity,
} from "../../application/useInventory";

jest.mock("../../application/services/inventoryApplicationService");
jest.mock("@/shared/hooks/use-toast", () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

const mockInventoryApplicationService = inventoryApplicationService as jest.Mocked<
  typeof inventoryApplicationService
>;

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
};

describe("Inventory hooks", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fetches inventory by product", async () => {
    const inventory = [{ inventory: { id: 1, item_id: 2, quantity: 5 } }];
    mockInventoryApplicationService.getInventoryByProduct.mockResolvedValue(inventory as any);

    const { result } = renderHook(() => useProductInventory(5), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(inventory);
  });

  it("fetches inventory by item", async () => {
    const record = { id: 1, item_id: 2, quantity: 8 };
    mockInventoryApplicationService.getInventoryByItem.mockResolvedValue(record as any);

    const { result } = renderHook(() => useItemInventory(2), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(record);
  });

  it("fetches phase summary", async () => {
    const summary = {
      product_id: 7,
      in_stock: 20,
      ordered: 5,
      in_delivery: 2,
      delivered: 10,
    };
    mockInventoryApplicationService.getInventoryPhaseSummary.mockResolvedValue(summary as any);

    const { result } = renderHook(() => useProductInventoryPhases(7), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(summary);
  });

  it("fetches sold units by date range", async () => {
    mockInventoryApplicationService.getNumberOfUnitsSoldByDateRange.mockResolvedValue(
      [
        { key: "product1", value: 33 },
        { key: "product2", value: 12 },
      ] as any
    );

    const { result } = renderHook(
      () =>
        useSoldUnitsByDateRange({
          fromDate: "2026-03-01",
          toDate: "2026-03-31",
        }),
      {
        wrapper: createWrapper(),
      }
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([
      { key: "product1", value: 33 },
      { key: "product2", value: 12 },
    ]);
  });

  it("updates inventory quantity via mutation", async () => {
    mockInventoryApplicationService.updateInventoryQuantity.mockResolvedValue({
      id: 1,
      item_id: 2,
      quantity: 15,
    } as any);

    const { result } = renderHook(() => useUpdateInventoryQuantity(), {
      wrapper: createWrapper(),
    });

    await result.current.mutateAsync({ inventoryId: 1, quantity: 15 });

    expect(mockInventoryApplicationService.updateInventoryQuantity).toHaveBeenCalledWith(
      1,
      15
    );
  });

  it("bulk adjusts inventory via mutation", async () => {
    const summary = {
      product_id: 5,
      in_stock: 25,
      ordered: 4,
      in_delivery: 1,
      delivered: 12,
    };
    mockInventoryApplicationService.bulkAdjustProductInventory.mockResolvedValue(summary as any);

    const { result } = renderHook(() => useBulkAdjustInventory(), {
      wrapper: createWrapper(),
    });

    await result.current.mutateAsync({
      productId: 5,
      adjustments: [{ itemId: 2, quantity: 5 }],
    });

    expect(mockInventoryApplicationService.bulkAdjustProductInventory).toHaveBeenCalledWith(5, [
      { itemId: 2, quantity: 5 },
    ]);
  });
});

