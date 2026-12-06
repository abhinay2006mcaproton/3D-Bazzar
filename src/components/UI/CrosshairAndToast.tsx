import React from 'react';
import { useInteractionStore } from '../../store/interactionStore';
import { useCartStore, productsMap } from '../../store/cartStore';
import { formatINR } from '../../utils/format';

export const CrosshairAndToast: React.FC = () => {
  const mouseLookMode = useInteractionStore((s) => s.mouseLookMode);
  const isPointerLocked = useInteractionStore((s) => s.isPointerLocked);
  const aimedProductId = useInteractionStore((s) => s.aimedProductId);
  const isOutOfReach = useInteractionStore((s) => s.isOutOfReach);
  const toast = useInteractionStore((s) => s.toast);
  const clearToast = useInteractionStore((s) => s.clearToast);
  const updateQty = useCartStore((s) => s.updateQty);

  const aimedProduct = aimedProductId ? productsMap[aimedProductId] : null;

  const handleUndo = () => {
    if (toast) {
      updateQty(toast.productId, -toast.qty);
      clearToast();
    }
  };

  return (
    <>
      {/* 1. Crosshair in Locked Mode only */}
      {mouseLookMode === 'locked' && isPointerLocked && (
        <div className="fixed inset-0 pointer-events-none z-30 flex items-center justify-center">
          <div className="relative flex items-center justify-center">
            {/* Center dot */}
            <div
              className={`w-2 h-2 rounded-full transition-transform ${
                aimedProduct
                  ? isOutOfReach
                    ? 'bg-amber-400 scale-125'
                    : 'bg-emerald-400 scale-150 ring-2 ring-emerald-300/60'
                  : 'bg-white/80 ring-1 ring-black/40'
              }`}
            />
            {/* Outer reticle circle */}
            <div
              className={`absolute w-8 h-8 rounded-full border transition-all ${
                aimedProduct
                  ? isOutOfReach
                    ? 'border-amber-400/80 scale-110'
                    : 'border-emerald-400 scale-125'
                  : 'border-white/30'
              }`}
            />

            {/* Floating Aimed Product HUD Tooltip */}
            {aimedProduct && (
              <div className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900/90 text-slate-100 border border-emerald-500/60 px-3 py-1.5 rounded-lg shadow-xl backdrop-blur-md flex items-center gap-2.5">
                <span className="font-semibold text-xs">{aimedProduct.name}</span>
                <span className="text-emerald-400 font-bold text-xs">{formatINR(aimedProduct.price)}</span>
                {isOutOfReach ? (
                  <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded text-[10px]">
                    Move closer
                  </span>
                ) : (
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.5 rounded text-[10px] flex items-center gap-1 font-mono">
                    <kbd className="font-bold">E</kbd> or <kbd className="font-bold">Click</kbd> (+1)
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. Interactive Toast with Undo button */}
      {toast && (
        <div className="fixed bottom-16 right-6 z-50 bg-slate-900/95 text-slate-100 border border-emerald-500/70 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-4 animate-in slide-in-from-bottom duration-200">
          <div className="flex items-center gap-2">
            <span className="text-emerald-400 text-lg">🛒</span>
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
          <button
            onClick={handleUndo}
            className="bg-slate-800 hover:bg-slate-700 text-amber-400 hover:text-amber-300 border border-amber-500/40 text-xs px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer"
          >
            Undo
          </button>
          <button
            onClick={clearToast}
            className="text-slate-400 hover:text-slate-200 text-sm ml-1 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
};
