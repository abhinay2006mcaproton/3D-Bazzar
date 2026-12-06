import React, { useState } from 'react';
import { ArrowLeft, Plus, Check, Info } from 'lucide-react';
import { useCameraStore } from '../../store/cameraStore';
import { useCartStore, productsMap } from '../../store/cartStore';
import { formatINR } from '../../utils/format';
import { getProductImageUrl } from '../../utils/productImages';
import { ProductDetailModal } from './ProductDetailModal';
import type { Product } from '../../types/store';

export const RackOverlay: React.FC = () => {
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);
  const { mode, selectedRack, selectRack } = useCameraStore();
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);

  // Keyboard shortcut: ESC or Backspace to step back to aisle
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (mode === 'rack_view' && (e.key === 'Escape' || e.key === 'Backspace')) {
        selectRack(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, selectRack]);

  if (mode !== 'rack_view' || !selectedRack) return null;

  // Collect all unique products in this rack
  const rackProductIds = Array.from(
    new Set(selectedRack.shelves.flatMap((shelf) => shelf.productIds))
  );

  return (
    <div className="absolute inset-x-0 bottom-0 z-40 bg-gradient-to-t from-slate-950 via-slate-900/95 to-transparent pt-12 pb-6 px-4 border-t border-slate-700/50 shadow-2xl animate-in slide-in-from-bottom duration-300">
      <div className="max-w-5xl mx-auto">
        {/* Header & Back to aisle button */}
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => selectRack(null)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 px-3.5 py-1.5 rounded-xl text-xs font-bold transition shadow cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-400" />
            <span>Step Back to Aisle (ESC)</span>
          </button>

          <span className="text-xs text-slate-400 font-medium bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700">
            Shelf Inspection Mode • Tap any item to add
          </span>
        </div>

        {/* Shelf Products Horizontal Carousel */}
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-700">
          {rackProductIds.map((prodId) => {
            const product = productsMap[prodId];
            if (!product) return null;

            const inCart = cartItems.find((i) => i.productId === prodId);

            return (
              <div
                key={prodId}
                className="flex-shrink-0 w-44 bg-slate-800/90 border border-slate-700 rounded-xl p-3 flex flex-col justify-between hover:border-emerald-500/80 transition-all shadow-md group"
              >
                <div>
                  {/* Badge */}
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase truncate">
                      {product.brand}
                    </span>
                    {product.badge && (
                      <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 px-1.5 py-0.2 rounded font-bold">
                        {product.badge}
                      </span>
                    )}
                  </div>

                  {/* Thumbnail / Box */}
                  <div
                    onClick={() => setInspectProduct(product)}
                    className="w-full h-32 rounded-lg bg-slate-950 border border-slate-700/80 p-1 flex items-center justify-center mb-2 shadow-inner cursor-pointer relative group/thumb overflow-hidden"
                  >
                    <img
                      src={product.image || getProductImageUrl(product)}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getProductImageUrl(product);
                      }}
                      alt={product.name}
                      className="w-full h-full object-contain group-hover/thumb:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center rounded-lg transition-opacity">
                      <span className="text-[10px] text-white flex items-center gap-1 font-bold bg-slate-900/90 px-2 py-1 rounded border border-slate-700">
                        <Info className="w-3.5 h-3.5 text-emerald-400" /> Nutrition
                      </span>
                    </div>
                  </div>

                  <h4 className="text-xs font-semibold text-slate-200 line-clamp-2">
                    {product.name}
                  </h4>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {product.weight}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-700/60 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-black text-emerald-400">
                      {formatINR(product.price)}
                    </div>
                    {product.mrp > product.price && (
                      <div className="text-[10px] line-through text-slate-500">
                        {formatINR(product.mrp)}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={(e) => {
                      addItem(product.id, 'You', {
                        x: e.clientX,
                        y: e.clientY
                      });
                    }}
                    className={`p-2 rounded-lg font-bold text-xs flex items-center gap-1 transition ${
                      inCart
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    }`}
                  >
                    {inCart ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{inCart.qty}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ProductDetailModal
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
      />
    </div>
  );
};
