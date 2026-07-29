import type {
  CreateOrderInput,
  OrderEntity,
  OrderSummary,
  OrderWithItems,
  UpdateOrderInput,
} from "../../domain";
import {
  OrderApplicationService,
  type CreateOrderPayload,
} from "../../application/services/orderApplicationService";
import type {
  OrderItemRepository,
  OrderRepository,
} from "../../domain/repositories";

const createOrderRepositoryMock = (): jest.Mocked<OrderRepository> => ({
  getAll: jest.fn(),
  getById: jest.fn(),
  getByStatus: jest.fn(),
  search: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  getWithItems: jest.fn(),
  getSummary: jest.fn(),
});

const createOrderItemRepositoryMock = (): jest.Mocked<OrderItemRepository> => ({
  getByOrderId: jest.fn(),
  createMany: jest.fn(),
  updateMany: jest.fn(),
  deleteByOrderId: jest.fn(),
});

describe("OrderApplicationService", () => {
  let orderRepository: jest.Mocked<OrderRepository>;
  let orderItemRepository: jest.Mocked<OrderItemRepository>;
  let service: OrderApplicationService;

  const baseOrder: OrderEntity = {
    id: 1,
    status: "processing",
    first_name: "John",
    last_name: "Doe",
    phone: "123",
    phone2: undefined,
    address: undefined,
    commune: undefined,
    wilaya: undefined,
    channel: undefined,
    comment: undefined,
    objective: undefined,
    delivery_company: undefined,
    delivery_fees: undefined,
    delivery_notes: undefined,
    delivery_attempt: undefined,
    tracking_id: undefined,
    tracker_id: undefined,
    dc_recent_status: undefined,
    yalidine_status: undefined,
    agent_id: undefined,
    partner_id: undefined,
    product: undefined,
    product_color: undefined,
    product_size: undefined,
    product_price: undefined,
    product_qty: 1,
    shipping_price: undefined,
    is_auto_delivered: false,
    is_exchange_required: false,
    is_exchange: undefined,
    has_exchange: undefined,
    has_defect: false,
    is_free_shipping: undefined,
    is_stopdesk: undefined,
    is_wholesale: undefined,
    return_processed: false,
    stopdesk: undefined,
    created_at: undefined,
    modified_at: undefined,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    orderRepository = createOrderRepositoryMock();
    orderItemRepository = createOrderItemRepositoryMock();
    service = new OrderApplicationService(orderRepository, orderItemRepository);
  });

  describe("getOrders", () => {
    it("returns orders by status when provided", async () => {
      const orders: OrderEntity[] = [baseOrder];
      orderRepository.getByStatus.mockResolvedValue(orders);

      const result = await service.getOrders({ status: "processing" });

      expect(orderRepository.getByStatus).toHaveBeenCalledWith("processing");
      expect(result).toEqual(orders);
    });

    it("searches orders when search term provided", async () => {
      orderRepository.search.mockResolvedValue([baseOrder]);

      await service.getOrders({ search: "john" });

      expect(orderRepository.search).toHaveBeenCalledWith("john");
    });
  });

  describe("createOrder", () => {
    it("creates order and related items", async () => {
      const payload: CreateOrderPayload = {
        order: {
          ...baseOrder,
          id: undefined as unknown as number,
        } as CreateOrderInput,
        items: [
          {
            item_id: 10,
            qty: 2,
          },
        ],
      };

      orderRepository.create.mockResolvedValue(baseOrder);
      orderItemRepository.createMany.mockResolvedValue([
        {
          order_id: 1,
          item_id: 10,
          qty: 2,
          item: undefined,
        },
      ]);

      const result = await service.createOrder(payload);

      expect(orderRepository.create).toHaveBeenCalled();
      expect(orderItemRepository.createMany).toHaveBeenCalledWith(1, payload.items);
      expect(result.order.id).toBe(1);
      expect(result.items).toHaveLength(1);
    });
  });

  describe("updateOrder", () => {
    it("updates order and items", async () => {
      const updated: OrderWithItems = {
        order: { ...baseOrder, status: "delivered" },
        items: [],
      };

      orderRepository.getWithItems.mockResolvedValue(updated);

      await service.updateOrder(1, {
        order: { status: "delivered" } as UpdateOrderInput,
        items: [{ item_id: 2, qty: 3 }],
      });

      expect(orderRepository.update).toHaveBeenCalledWith(1, { status: "delivered" });
      expect(orderItemRepository.updateMany).toHaveBeenCalledWith(1, [
        { item_id: 2, qty: 3 },
      ]);
    });
  });

  describe("updateOrderStatus", () => {
    it("updates status via repository", async () => {
      orderRepository.update.mockResolvedValue({ ...baseOrder, status: "delivered" });

      const result = await service.updateOrderStatus(1, "delivered");

      expect(orderRepository.update).toHaveBeenCalledWith(1, { status: "delivered" });
      expect(result.status).toBe("delivered");
    });
  });

  describe("replaceOrderItems", () => {
    it("delegates to orderItemRepository", async () => {
      const items = [
        {
          order_id: 1,
          item_id: 5,
          qty: 1,
          item: undefined,
        },
      ];
      orderItemRepository.updateMany.mockResolvedValue(items);

      const result = await service.replaceOrderItems(1, [{ item_id: 5, qty: 1 }]);

      expect(orderItemRepository.updateMany).toHaveBeenCalledWith(1, [
        { item_id: 5, qty: 1 },
      ]);
      expect(result).toEqual(items);
    });
  });

  describe("deleteOrder", () => {
    it("deletes order after removing items", async () => {
      await service.deleteOrder(2);

      expect(orderItemRepository.deleteByOrderId).toHaveBeenCalledWith(2);
      expect(orderRepository.delete).toHaveBeenCalledWith(2);
    });
  });

  describe("getOrderSummary", () => {
    it("returns summary from repository", async () => {
      const summary: OrderSummary = {
        total_orders: 10,
        total_processing: 2,
        total_delivered: 5,
        total_value: 1000,
      };
      orderRepository.getSummary.mockResolvedValue(summary);

      const result = await service.getOrderSummary();

      expect(result).toEqual(summary);
    });
  });
});

