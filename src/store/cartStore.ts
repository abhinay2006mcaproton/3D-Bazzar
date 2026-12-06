import { create } from 'zustand';
import productsData from '../data/products.json';
import type { Product, CartItem } from '../types/store';
import { useSocialStore } from './socialStore';
import { soundFX } from '../utils/soundFX';
import { liveSync } from '../utils/liveSync';

export const productsMap: Record<string, Product> = (productsData as Product[]).reduce(
  (acc, prod) => {
    acc[prod.id] = prod;
    return acc;
  },
  {} as Record<string, Product>
);

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  flyingProduct: {
    product: Product;
    startX: number;
    startY: number;
  } | null;
  addItem: (productId: string, addedBy?: string, screenCoords?: { x: number; y: number }) => void;
  addMultipleItems: (productIds: string[], addedBy?: string) => void;
  removeItem: (productId: string) => void;
  updateQty: (productId: string, delta: number) => void;
  applyRemoteCartAdd: (productId: string, addedBy: string) => void;
  applyRemoteUpdateQty: (productId: string, delta: number) => void;
  applyRemoteRemove: (productId: string) => void;
  clearCart: () => void;
  setIsOpen: (isOpen: boolean) => void;
  clearFlyingProduct: () => void;
  getTotalPrice: () => number;
  getTotalMrp: () => number;
  getTotalSavings: () => number;
  getItemCount: () => number;
  getFinalDiscountedPrice: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [
    { productId: 'prod_1', qty: 1, addedBy: 'You' },
    { productId: 'prod_7', qty: 2, addedBy: 'You' }
  ],
  isOpen: false,
  flyingProduct: null,

  addItem: (productId, addedBy = 'You', screenCoords) => {
    const product = productsMap[productId];
    if (!product || !product.inStock) return;

    soundFX.playPop();
    liveSync.broadcastCartAdd(productId, addedBy);

    if (screenCoords) {
      set({
        flyingProduct: {
          product,
          startX: screenCoords.x,
          startY: screenCoords.y
        }
      });
    }

    set((state) => {
      const existing = state.items.find((item) => item.productId === productId);
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.productId === productId
              ? { ...item, qty: item.qty + 1 }
              : item
          )
        };
      }
      return {
        items: [...state.items, { productId, qty: 1, addedBy }]
      };
    });
  },

  addMultipleItems: (productIds, addedBy = 'You') => {
    soundFX.playPop();
    set((state) => {
      const newItems = [...state.items];
      for (const id of productIds) {
        const prod = productsMap[id];
        if (!prod || !prod.inStock) continue;
        const existing = newItems.find((item) => item.productId === id);
        if (existing) {
          existing.qty += 1;
        } else {
          newItems.push({ productId: id, qty: 1, addedBy });
        }
        liveSync.broadcastCartAdd(id, addedBy);
      }
      return { items: newItems };
    });
  },

  removeItem: (productId) => {
    liveSync.broadcastRemove(productId);
    set((state) => ({
      items: state.items.filter((item) => item.productId !== productId)
    }));
  },

  updateQty: (productId, delta) => {
    liveSync.broadcastUpdateQty(productId, delta);
    set((state) => {
      const existing = state.items.find((item) => item.productId === productId);
      if (!existing) return state;
      const newQty = existing.qty + delta;
      if (newQty <= 0) {
        return {
          items: state.items.filter((item) => item.productId !== productId)
        };
      }
      return {
        items: state.items.map((item) =>
          item.productId === productId ? { ...item, qty: newQty } : item
        )
      };
    });
  },

  applyRemoteCartAdd: (productId, addedBy) => {
    const product = productsMap[productId];
    if (!product || !product.inStock) return;
    soundFX.playPop();
    set((state) => {
      const existing = state.items.find((item) => item.productId === productId);
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.productId === productId ? { ...item, qty: item.qty + 1 } : item
          )
        };
      }
      return {
        items: [...state.items, { productId, qty: 1, addedBy }]
      };
    });
  },

  applyRemoteUpdateQty: (productId, delta) => {
    set((state) => {
      const existing = state.items.find((item) => item.productId === productId);
      if (!existing) return state;
      const newQty = existing.qty + delta;
      if (newQty <= 0) {
        return { items: state.items.filter((item) => item.productId !== productId) };
      }
      return {
        items: state.items.map((item) =>
          item.productId === productId ? { ...item, qty: newQty } : item
        )
      };
    });
  },

  applyRemoteRemove: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.productId !== productId)
    }));
  },

  clearCart: () => set({ items: [] }),
  setIsOpen: (isOpen) => set({ isOpen }),
  clearFlyingProduct: () => set({ flyingProduct: null }),

  getTotalPrice: () => {
    return get().items.reduce((total, item) => {
      const prod = productsMap[item.productId];
      return total + (prod ? prod.price * item.qty : 0);
    }, 0);
  },

  getTotalMrp: () => {
    return get().items.reduce((total, item) => {
      const prod = productsMap[item.productId];
      return total + (prod ? prod.mrp * item.qty : 0);
    }, 0);
  },

  getTotalSavings: () => {
    return get().getTotalMrp() - get().getTotalPrice();
  },

  getItemCount: () => {
    return get().items.reduce((count, item) => count + item.qty, 0);
  },

  getFinalDiscountedPrice: () => {
    const total = get().getTotalPrice();
    const coupon = useSocialStore.getState().appliedCoupon;
    if (!coupon || total < coupon.minOrder) return total;

    if (coupon.discountType === 'percentage') {
      const discount = (total * coupon.value) / 100;
      return Math.max(0, Math.round(total - discount));
    } else {
      return Math.max(0, total - coupon.value);
    }
  }
}));
