import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItem, CartState, CartTotals } from "../types";

interface CartActions {
  addItem: (item: CartItem) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  removeItem: (itemId: number) => void;
  clearCart: () => void;
  setCart: (state: CartState) => void;
}

interface CartStore extends CartState {
  actions: CartActions;
}

const MAX_ITEMS = 100;

const calculateTotals = (items: CartItem[]): CartTotals => {
  return items.reduce<CartTotals>(
    (totals, item) => {
      totals.itemsCount += 1;
      totals.totalQuantity += item.quantity;
      totals.totalPrice += item.price * item.quantity;
      return totals;
    },
    {
      itemsCount: 0,
      totalQuantity: 0,
      totalPrice: 0,
    }
  );
};

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      createdAt: new Date().toISOString(),
      actions: {
        addItem: (item) => {
          set((state) => {
            const existing = state.items.find(
              (entry) => entry.itemId === item.itemId
            );

            if (existing) {
              const updatedQuantity = Math.min(
                existing.quantity + item.quantity,
                existing.maxQuantity ?? MAX_ITEMS
              );

              return {
                ...state,
                items: state.items.map((entry) =>
                  entry.itemId === item.itemId
                    ? { ...entry, quantity: updatedQuantity }
                    : entry
                ),
              };
            }

            if (state.items.length >= MAX_ITEMS) {
              return state;
            }

            return {
              ...state,
              items: [...state.items, item],
            };
          });
        },
        updateQuantity: (itemId, quantity) => {
          if (quantity <= 0) {
            set((state) => ({
              ...state,
              items: state.items.filter((entry) => entry.itemId !== itemId),
            }));
            return;
          }

          set((state) => ({
            ...state,
            items: state.items.map((entry) => {
              if (entry.itemId !== itemId) return entry;
              const maxQty = entry.maxQuantity ?? MAX_ITEMS;
              return {
                ...entry,
                quantity: Math.min(quantity, maxQty),
              };
            }),
          }));
        },
        removeItem: (itemId) => {
          set((state) => ({
            ...state,
            items: state.items.filter((entry) => entry.itemId !== itemId),
          }));
        },
        clearCart: () => {
          set({
            items: [],
            createdAt: new Date().toISOString(),
          });
        },
        setCart: (cartState) => {
          const normalizedItems = cartState.items.map((item) => ({
            ...item,
            quantity: Math.max(
              1,
              Math.min(item.quantity, item.maxQuantity ?? MAX_ITEMS)
            ),
          }));

          set({
            items: normalizedItems,
            createdAt: cartState.createdAt ?? new Date().toISOString(),
          });
        },
      },
    }),
    {
      name: "cart-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        createdAt: state.createdAt,
      }),
    }
  )
);

export const useCartItems = () => useCartStore((state) => state.items);
export const useCartActions = () => useCartStore((state) => state.actions);
export const useCartTotals = (): CartTotals => {
  const items = useCartStore((state) => state.items);
  return calculateTotals(items);
};
