import type {
  CreateOrderItemInput,
  OrderEntity,
  OrderItemEntity,
  OrderSummary,
  OrderWithItems,
  UpdateOrderItemInput,
} from "./entities";
import type { OrderStatus } from "./valueObjects";

export type CreateOrderInput = Omit<OrderEntity, "id" | "created_at" | "modified_at">;
export type UpdateOrderInput = Partial<Omit<OrderEntity, "id">>;

export interface OrderRepository {
  getAll(): Promise<OrderEntity[]>;
  getById(id: number): Promise<OrderEntity | null>;
  getByStatus(status: OrderStatus): Promise<OrderEntity[]>;
  search(term: string): Promise<OrderEntity[]>;
  create(data: CreateOrderInput): Promise<OrderEntity>;
  update(id: number, data: UpdateOrderInput): Promise<OrderEntity>;
  delete(id: number): Promise<void>;
  getWithItems(id: number): Promise<OrderWithItems | null>;
  getSummary(): Promise<OrderSummary>;
}

export interface OrderItemRepository {
  getByOrderId(orderId: number): Promise<OrderItemEntity[]>;
  createMany(orderId: number, items: CreateOrderItemInput[]): Promise<OrderItemEntity[]>;
  updateMany(orderId: number, items: UpdateOrderItemInput[]): Promise<OrderItemEntity[]>;
  deleteByOrderId(orderId: number): Promise<void>;
}

