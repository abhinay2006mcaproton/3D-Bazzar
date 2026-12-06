import { create } from 'zustand';

export type MouseLookMode = 'drag' | 'locked';

interface ToastData {
  id: string;
  message: string;
  productId: string;
  qty: number;
}

interface InteractionState {
  mouseLookMode: MouseLookMode;
  isPointerLocked: boolean;
  aimedProductId: string | null;
  aimedDistance: number | null;
  isOutOfReach: boolean;
  toast: ToastData | null;

  setMouseLookMode: (mode: MouseLookMode) => void;
  toggleMouseLookMode: () => void;
  setPointerLocked: (locked: boolean) => void;
  releasePointerLock: () => void;
  setAimedProduct: (productId: string | null, distance: number | null, isOutOfReach: boolean) => void;
  showToast: (productId: string, qty: number, productName: string) => void;
  clearToast: () => void;
}

// Synchronous gesture tracker so R3F onClick handlers can reliably distinguish
// a short click (< 250ms, < 6px) from a drag/hold look gesture.
export const pointerGestureTracker = {
  downTime: 0,
  downX: 0,
  downY: 0,
  isDrag: false,
  wasClick: true,
};

export const useInteractionStore = create<InteractionState>((set, get) => ({
  mouseLookMode: 'drag',
  isPointerLocked: false,
  aimedProductId: null,
  aimedDistance: null,
  isOutOfReach: false,
  toast: null,

  setMouseLookMode: (mouseLookMode) => {
    if (mouseLookMode === 'drag' && typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    set({
      mouseLookMode,
      ...(mouseLookMode === 'drag' ? { aimedProductId: null, aimedDistance: null, isOutOfReach: false } : {}),
    });
  },

  toggleMouseLookMode: () => {
    const next: MouseLookMode = get().mouseLookMode === 'drag' ? 'locked' : 'drag';
    get().setMouseLookMode(next);
  },

  setPointerLocked: (locked) =>
    set({
      isPointerLocked: locked,
      ...(!locked ? { aimedProductId: null, aimedDistance: null, isOutOfReach: false } : {}),
    }),

  releasePointerLock: () => {
    if (typeof document !== 'undefined' && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    set({ isPointerLocked: false, aimedProductId: null, aimedDistance: null, isOutOfReach: false });
  },

  setAimedProduct: (productId, distance, isOutOfReach) =>
    set({ aimedProductId: productId, aimedDistance: distance, isOutOfReach }),

  showToast: (productId, qty, productName) =>
    set({
      toast: {
        id: `${Date.now()}_${Math.random()}`,
        message: `Added ${qty}x ${productName}`,
        productId,
        qty,
      },
    }),

  clearToast: () => set({ toast: null }),
}));
