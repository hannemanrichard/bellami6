import {
  SupabaseOrderItemService,
  SupabaseOrderService,
} from "../../data";
import type {
  CreateOrderInput,
  CreateOrderItemInput,
  OrderEntity,
  OrderItemEntity,
  OrderSummary,
  OrderWithItems,
  UpdateOrderInput,
  UpdateOrderItemInput,
} from "../../domain";
import { OrderError, OrderItemError } from "../../domain";
import type { OrderRepository, OrderItemRepository } from "../../domain/repositories";
import type { OrderFilters } from "../../domain/valueObjects";

export interface CreateOrderPayload {
  order: CreateOrderInput;
  items?: CreateOrderItemInput[];
}

export interface UpdateOrderPayload {
  order?: UpdateOrderInput;
  items?: UpdateOrderItemInput[];
}

export class OrderApplicationService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly orderItemRepository: OrderItemRepository
  ) {}

  async getOrders(filters?: OrderFilters): Promise<OrderEntity[]> {
    try {
      if (filters?.search?.trim()) {
        return await this.orderRepository.search(filters.search.trim());
      }

      if (filters?.status) {
        return await this.orderRepository.getByStatus(filters.status);
      }

      return await this.orderRepository.getAll();
    } catch {
      throw new OrderError("Failed to load orders", "ORDER_FETCH_FAILED");
    }
  }

  async getOrderDetail(orderId: number): Promise<OrderWithItems> {
    try {
      const result = await this.orderRepository.getWithItems(orderId);
      if (!result) {
        throw new OrderError("Order not found", "ORDER_NOT_FOUND");
      }
      return result;
    } catch (error) {
      if (error instanceof OrderError) throw error;
      throw new OrderError("Failed to load order", "ORDER_FETCH_FAILED");
    }
  }

  async getOrderItems(orderId: number): Promise<OrderItemEntity[]> {
    try {
      return await this.orderItemRepository.getByOrderId(orderId);
    } catch {
      throw new OrderItemError("Failed to load order items", "ORDER_ITEM_FETCH_FAILED");
    }
  }

  async getOrderSummary(): Promise<OrderSummary> {
    try {
      return await this.orderRepository.getSummary();
    } catch {
      throw new OrderError("Failed to load order summary", "ORDER_SUMMARY_FETCH_FAILED");
    }
  }

  async createOrder(payload: CreateOrderPayload): Promise<OrderWithItems> {
    try {
      const order = await this.orderRepository.create(payload.order);

      let items: OrderItemEntity[] = [];
      if (payload.items?.length) {
        items = await this.orderItemRepository.createMany(order.id, payload.items);
      }

      return { order, items };
    } catch {
      throw new OrderError("Failed to create order", "ORDER_CREATE_FAILED");
    }
  }

  async updateOrder(orderId: number, payload: UpdateOrderPayload): Promise<OrderWithItems> {
    try {
      if (payload.order) {
        await this.orderRepository.update(orderId, payload.order);
      }

      if (payload.items) {
        await this.orderItemRepository.updateMany(orderId, payload.items);
      }

      const updated = await this.orderRepository.getWithItems(orderId);
      if (!updated) {
        throw new OrderError("Order not found after update", "ORDER_NOT_FOUND");
      }

      return updated;
    } catch (error) {
      if (error instanceof OrderError) throw error;
      throw new OrderError("Failed to update order", "ORDER_UPDATE_FAILED");
    }
  }

  async updateOrderStatus(orderId: number, status: string): Promise<OrderEntity> {
    try {
      return await this.orderRepository.update(orderId, { status });
    } catch {
      throw new OrderError("Failed to update order status", "ORDER_STATUS_UPDATE_FAILED");
    }
  }

  async replaceOrderItems(
    orderId: number,
    items: UpdateOrderItemInput[]
  ): Promise<OrderItemEntity[]> {
    try {
      return await this.orderItemRepository.updateMany(orderId, items);
    } catch {
      throw new OrderItemError(
        "Failed to update order items",
        "ORDER_ITEM_UPDATE_FAILED"
      );
    }
  }

  async deleteOrder(orderId: number): Promise<void> {
    try {
      await this.orderItemRepository.deleteByOrderId(orderId);
      await this.orderRepository.delete(orderId);
    } catch {
      throw new OrderError("Failed to delete order", "ORDER_DELETE_FAILED");
    }
  }
}

const orderService = new SupabaseOrderService();
const orderItemService = new SupabaseOrderItemService();

export const orderApplicationService = new OrderApplicationService(
  orderService,
  orderItemService
);

