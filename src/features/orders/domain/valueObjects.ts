export type OrderStatus =
  | "initial"
  | "processing"
  | "delivered"
  | "cancelled"
  | "returned"
  | "archived"
  | string;

export interface OrderFilters {
  status?: OrderStatus;
  search?: string;
  agentId?: number;
  partnerId?: number;
}

