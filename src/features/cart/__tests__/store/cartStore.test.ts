import { act } from "@testing-library/react";
import { useCartStore } from "../../store/cartStore";
import type { CartItem } from "../../types";

const TEST_ITEM: CartItem = {
  productId: 1,
  itemId: 101,
  name: "Sample Product",
  price: 199,
  quantity: 2,
};

describe("cartStore", () => {
  beforeEach(() => {
    useCartStore.setState({
      items: [],
      createdAt: new Date().toISOString(),
      actions: useCartStore.getState().actions,
    });
    localStorage.clear();
  });

  it("adds new item to cart", () => {
    act(() => {
      useCartStore.getState().actions.addItem(TEST_ITEM);
    });

    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].itemId).toBe(TEST_ITEM.itemId);
  });

  it("increments quantity when adding existing item", () => {
    act(() => {
      useCartStore.getState().actions.addItem(TEST_ITEM);
      useCartStore.getState().actions.addItem({ ...TEST_ITEM, quantity: 3 });
    });

    expect(useCartStore.getState().items[0].quantity).toBe(5);
  });

  it("caps quantity at maxQuantity", () => {
    act(() => {
      useCartStore.getState().actions.addItem({
        ...TEST_ITEM,
        maxQuantity: 3,
      });
      useCartStore
        .getState()
        .actions.addItem({ ...TEST_ITEM, quantity: 10, maxQuantity: 3 });
    });

    expect(useCartStore.getState().items[0].quantity).toBe(3);
  });

  it("updates quantity directly", () => {
    act(() => {
      useCartStore.getState().actions.addItem(TEST_ITEM);
      useCartStore.getState().actions.updateQuantity(TEST_ITEM.itemId, 7);
    });

    expect(useCartStore.getState().items[0].quantity).toBe(7);
  });

  it("removes item when quantity set to zero", () => {
    act(() => {
      useCartStore.getState().actions.addItem(TEST_ITEM);
      useCartStore.getState().actions.updateQuantity(TEST_ITEM.itemId, 0);
    });

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("removes item explicitly", () => {
    act(() => {
      useCartStore.getState().actions.addItem(TEST_ITEM);
      useCartStore.getState().actions.removeItem(TEST_ITEM.itemId);
    });

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("clears cart", () => {
    act(() => {
      useCartStore.getState().actions.addItem(TEST_ITEM);
      useCartStore.getState().actions.clearCart();
    });

    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("sets cart state", () => {
    const createdAt = new Date("2024-01-01T00:00:00Z").toISOString();

    act(() => {
      useCartStore.getState().actions.setCart({
        items: [TEST_ITEM],
        createdAt,
      });
    });

    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().createdAt).toBe(createdAt);
  });
});

