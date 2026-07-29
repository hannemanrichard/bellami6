import { useMemo } from "react";
import {
  useCartActions,
  useCartItems,
  useCartTotals,
} from "../store/cartStore";
import type { CartItem, CartTotals } from "../types";

export interface UseCartResult {
  items: CartItem[];
  totals: CartTotals;
  isEmpty: boolean;
  actions: ReturnType<typeof useCartActions>;
}

export const useCart = (): UseCartResult => {
  const items = useCartItems();
  const totals = useCartTotals();
  const actions = useCartActions();

  const isEmpty = useMemo(() => items.length === 0, [items]);

  return {
    items,
    totals,
    isEmpty,
    actions,
  };
};
