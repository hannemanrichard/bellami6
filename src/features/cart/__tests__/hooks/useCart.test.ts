import { renderHook, act } from "@testing-library/react";
import { useCart } from "../../hooks/useCart";
import type { CartItem } from "../../types";
import { useCartStore } from "../../store/cartStore";

const TEST_ITEM: CartItem = {
  productId: 1,
  itemId: 101,
  name: "Sample Product",
  price: 199,
  quantity: 2,
};

describe("useCart", () => {
  beforeEach(() => {
    useCartStore.setState({
      items: [],
      createdAt: new Date().toISOString(),
      actions: useCartStore.getState().actions,
    });
  });

  it("returns empty state initially", () => {
    const { result } = renderHook(() => useCart());

    expect(result.current.items).toHaveLength(0);
    expect(result.current.isEmpty).toBe(true);
    expect(result.current.totals).toEqual({
      itemsCount: 0,
      totalQuantity: 0,
      totalPrice: 0,
    });
  });

  it("reflects store updates", () => {
    const { result } = renderHook(() => useCart());

    act(() => {
      result.current.actions.addItem(TEST_ITEM);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.isEmpty).toBe(false);
    expect(result.current.totals).toEqual({
      itemsCount: 1,
      totalQuantity: 2,
      totalPrice: 398,
    });
  });
});

