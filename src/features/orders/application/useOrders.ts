import {
  useStandardMutation,
  useStandardQuery,
} from "@/shared/hooks/useReactQuery";
import type {
  OrderFilters,
  UpdateOrderItemInput,
} from "../domain";
import type {
  CreateOrderPayload,
  UpdateOrderPayload,
} from "./services/orderApplicationService";
import { orderApplicationService } from "./services/orderApplicationService";

const ordersKey = ["orders"];
const orderDetailKey = (orderId: number) => [...ordersKey, orderId.toString()];
const ordersStatusKey = (status: string) => [...ordersKey, "status", status];
const ordersSearchKey = (term: string) => [...ordersKey, "search", term];
const orderItemsKey = (orderId: number) => [...ordersKey, orderId.toString(), "items"];
const orderSummaryKey = [...ordersKey, "summary"];

export const useOrders = (filters?: OrderFilters) => {
  const { status, search } = filters ?? {};
  const trimmedSearch = search?.trim() ?? "";

  const key =
    trimmedSearch.length > 0
      ? ordersSearchKey(trimmedSearch)
      : status
      ? ordersStatusKey(status)
      : ordersKey;

  return useStandardQuery(key, () => orderApplicationService.getOrders(filters), {
    enabled: !trimmedSearch || trimmedSearch.length > 1,
    staleTime: 60 * 1000,
  });
};

export const useOrder = (orderId: number) => {
  return useStandardQuery(orderDetailKey(orderId), () => orderApplicationService.getOrderDetail(orderId), {
    enabled: orderId > 0,
    staleTime: 60 * 1000,
  });
};

export const useOrderItems = (orderId: number) => {
  return useStandardQuery(orderItemsKey(orderId), () => orderApplicationService.getOrderItems(orderId), {
    enabled: orderId > 0,
    staleTime: 60 * 1000,
  });
};

export const useOrderSummary = () => {
  return useStandardQuery(orderSummaryKey, () => orderApplicationService.getOrderSummary(), {
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateOrder = () => {
  return useStandardMutation(
    (payload: CreateOrderPayload) => orderApplicationService.createOrder(payload),
    {
      invalidateQueries: [ordersKey, orderSummaryKey],
      successMessage: "Order created successfully",
      errorMessage: "Failed to create order",
    }
  );
};

export const useUpdateOrder = () => {
  return useStandardMutation(
    ({
      orderId,
      payload,
    }: {
      orderId: number;
      payload: UpdateOrderPayload;
    }) => orderApplicationService.updateOrder(orderId, payload),
    {
      invalidateQueries: [ordersKey, orderSummaryKey],
      successMessage: "Order updated successfully",
      errorMessage: "Failed to update order",
    }
  );
};

export const useUpdateOrderStatus = () => {
  return useStandardMutation(
    ({
      orderId,
      status,
    }: {
      orderId: number;
      status: string;
    }) => orderApplicationService.updateOrderStatus(orderId, status),
    {
      invalidateQueries: [ordersKey, orderSummaryKey],
      successMessage: "Order status updated",
      errorMessage: "Failed to update status",
    }
  );
};

export const useReplaceOrderItems = () => {
  return useStandardMutation(
    ({
      orderId,
      items,
    }: {
      orderId: number;
      items: UpdateOrderItemInput[];
    }) => orderApplicationService.replaceOrderItems(orderId, items),
    {
      invalidateQueries: [ordersKey],
      successMessage: "Order items updated",
      errorMessage: "Failed to update order items",
    }
  );
};

export const useDeleteOrder = () => {
  return useStandardMutation(
    (orderId: number) => orderApplicationService.deleteOrder(orderId),
    {
      invalidateQueries: [ordersKey, orderSummaryKey],
      successMessage: "Order deleted",
      errorMessage: "Failed to delete order",
    }
  );
};

