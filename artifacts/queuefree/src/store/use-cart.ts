import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { VendorSummary } from "@workspace/api-client-react";

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  isVeg?: boolean;
}

interface CartState {
  vendor: VendorSummary | null;
  items: CartItem[];
  addItem: (vendor: VendorSummary, item: Omit<CartItem, "quantity">) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      vendor: null,
      items: [],
      addItem: (vendor, item) => {
        set((state) => {
          if (state.vendor && state.vendor.id !== vendor.id) {
            // Need to clear previous cart if switching vendor
            return {
              vendor,
              items: [{ ...item, quantity: 1 }],
            };
          }
          
          const existingItem = state.items.find((i) => i.menuItemId === item.menuItemId);
          if (existingItem) {
            return {
              vendor,
              items: state.items.map((i) =>
                i.menuItemId === item.menuItemId
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            };
          }

          return {
            vendor,
            items: [...state.items, { ...item, quantity: 1 }],
          };
        });
      },
      removeItem: (menuItemId) => {
        set((state) => {
          const newItems = state.items.filter((i) => i.menuItemId !== menuItemId);
          return {
            items: newItems,
            vendor: newItems.length === 0 ? null : state.vendor,
          };
        });
      },
      updateQuantity: (menuItemId, quantity) => {
        set((state) => {
          if (quantity <= 0) {
            const newItems = state.items.filter((i) => i.menuItemId !== menuItemId);
            return {
              items: newItems,
              vendor: newItems.length === 0 ? null : state.vendor,
            };
          }
          return {
            items: state.items.map((i) =>
              i.menuItemId === menuItemId ? { ...i, quantity } : i
            ),
          };
        });
      },
      clearCart: () => set({ vendor: null, items: [] }),
      getCartTotal: () => {
        return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
      },
    }),
    {
      name: "queuefree-cart",
    }
  )
);
