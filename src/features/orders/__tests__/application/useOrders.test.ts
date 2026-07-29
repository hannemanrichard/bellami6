import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { orderApplicationService } from "../../application/services/orderApplicationService";
import {
  useCreateOrder,
  useDeleteOrder,
  useOrder,
  useOrderItems,
  useOrderSummary,
  useOrders,
  useReplaceOrderItems,
  useUpdateOrder,
  useUpdateOrderStatus,
} from "../../application/useOrders";

jest.mock("../../application/services/orderApplicationService");
jest.mock("@/shared/hooks/use-toast", () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

const mockOrderApplicationService = orderApplicationService as jest.Mocked<
  typeof orderApplicationService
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

describe("Order hooks", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fetches orders list", async () => {
    const orders = [{ id: 1 }];
    mockOrderApplicationService.getOrders.mockResolvedValue(orders as any);

    const { result } = renderHook(() => useOrders(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(orders);
    expect(mockOrderApplicationService.getOrders).toHaveBeenCalled();
  });

  it("fetches order detail", async () => {
    const orderDetail = { order: { id: 1 }, items: [] };
    mockOrderApplicationService.getOrderDetail.mockResolvedValue(orderDetail as any);

    const { result } = renderHook(() => useOrder(1), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(orderDetail);
  });

  it("fetches order items", async () => {
    const items = [{ order_id: 1, item_id: 2 }];
    mockOrderApplicationService.getOrderItems.mockResolvedValue(items as any);

    const { result } = renderHook(() => useOrderItems(1), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(items);
  });

  it("fetches order summary", async () => {
    const summary = {
      total_orders: 10,
      total_processing: 2,
      total_delivered: 5,
      total_value: 500,
    };
    mockOrderApplicationService.getOrderSummary.mockResolvedValue(summary);

    const { result } = renderHook(() => useOrderSummary(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(summary);
  });

  it("creates order via mutation", async () => {
    mockOrderApplicationService.createOrder.mockResolvedValue({
      order: { id: 1 },
      items: [],
    } as any);

    const { result } = renderHook(() => useCreateOrder(), { wrapper: createWrapper() });

    await result.current.mutateAsync({
      order: {
        product_qty: 1,
        has_defect: false,
        is_auto_delivered: false,
        is_exchange_required: false,
        return_processed: false,
      } as any,
    });

    expect(mockOrderApplicationService.createOrder).toHaveBeenCalled();
  });

  it("updates order via mutation", async () => {
    mockOrderApplicationService.updateOrder.mockResolvedValue({
      order: { id: 1 },
      items: [],
    } as any);

    const { result } = renderHook(() => useUpdateOrder(), { wrapper: createWrapper() });

    await result.current.mutateAsync({
      orderId: 1,
      payload: {
        order: { status: "delivered" },
      },
    });

    expect(mockOrderApplicationService.updateOrder).toHaveBeenCalledWith(1, {
      order: { status: "delivered" },
    });
  });

  it("updates order status", async () => {
    mockOrderApplicationService.updateOrderStatus.mockResolvedValue({ id: 1 } as any);

    const { result } = renderHook(() => useUpdateOrderStatus(), {
      wrapper: createWrapper(),
    });

    await result.current.mutateAsync({ orderId: 1, status: "processed" });

    expect(mockOrderApplicationService.updateOrderStatus).toHaveBeenCalledWith(1, "processed");
  });

  it("replaces order items", async () => {
    mockOrderApplicationService.replaceOrderItems.mockResolvedValue([] as any);

    const { result } = renderHook(() => useReplaceOrderItems(), {
      wrapper: createWrapper(),
    });

    await result.current.mutateAsync({ orderId: 1, items: [{ item_id: 2, qty: 4 }] });

    expect(mockOrderApplicationService.replaceOrderItems).toHaveBeenCalledWith(1, [
      { item_id: 2, qty: 4 },
    ]);
  });

  it("deletes order", async () => {
    mockOrderApplicationService.deleteOrder.mockResolvedValue();

    const { result } = renderHook(() => useDeleteOrder(), { wrapper: createWrapper() });

    await result.current.mutateAsync(1);

    expect(mockOrderApplicationService.deleteOrder).toHaveBeenCalledWith(1);
  });
});

