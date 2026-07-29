export interface CartItem {
  colorHex?: string;
  productId: number;
  productPageId?: number;
  itemId: number;
  name: string;
  thumbnail?: string;
  color?: string;
  size?: string;
  price: number;
  quantity: number;
  maxQuantity?: number;
}

export interface CartState {
  items: CartItem[];
  createdAt: string;
}

export interface CartTotals {
  itemsCount: number;
  totalQuantity: number;
  totalPrice: number;
}

