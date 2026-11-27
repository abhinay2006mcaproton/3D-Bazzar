import React from 'react';
import { X, Flame, Clock, MapPin, Plus, Check } from 'lucide-react';
import type { Product } from '../../types/store';
import { getProductNutrition } from '../../utils/nutritionData';
import { useCartStore } from '../../store/cartStore';
import { formatINR } from '../../utils/format';
import { getProductImageUrl } from '../../utils/productImages';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose
}) => {
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);

  if (!product) return null;

  const nutrition = getProductNutrition(product);
  const inCart = cartItems.find((i) => i.productId === product.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-md w-full p-6 text-slate-100 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 p-1"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Product Hero */}
        <div className="flex gap-4 items-center pb-4 border-b border-slate-800">
          <div className="w-24 h-28 rounded-xl overflow-hidden shadow-lg border border-slate-700 bg-slate-950 flex-shrink-0 p-1 flex items-center justify-center">
            <img
              src={getProductImageUrl(product)}
              alt={product.name}
              className="w-full h-full object-contain drop-shadow"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              {/* Indian Green Veg-Dot Badge */}
              <div
                title="100% Vegetarian"
                className="w-4 h-4 border-2 border-emerald-500 rounded-sm flex items-center justify-center p-0.5 bg-slate-950"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wide">
                {product.category}
              </span>
              {product.badge && (
                <span className="text-[10px] bg-rose-500/20 text-rose-300 border border-rose-500/30 px-1.5 py-0.2 rounded font-bold">
                  {product.badge}
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-slate-100 leading-snug">
              {product.name}
            </h3>
            <div className="text-xs text-slate-400 mt-1">Pack Net Weight: {product.weight}</div>
          </div>
        </div>

        {/* Nutrition Grid (Per 100g / Serving) */}
        <div className="mt-4">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Nutritional Values (Approx. per 100g)</span>
          </h4>
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2">
              <div className="text-[10px] text-slate-400">Energy</div>
              <div className="text-xs font-bold text-amber-400 mt-0.5">{nutrition.calories}</div>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2">
              <div className="text-[10px] text-slate-400">Protein</div>
              <div className="text-xs font-bold text-emerald-400 mt-0.5">{nutrition.protein}</div>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2">
              <div className="text-[10px] text-slate-400">Carbs</div>
              <div className="text-xs font-bold text-sky-400 mt-0.5">{nutrition.carbs}</div>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2">
              <div className="text-[10px] text-slate-400">Fats</div>
              <div className="text-xs font-bold text-rose-400 mt-0.5">{nutrition.fat}</div>
            </div>
          </div>
        </div>

        {/* Ingredients & Source */}
        <div className="mt-4 space-y-2 text-xs bg-slate-950/50 border border-slate-800/80 rounded-xl p-3">
          <div>
            <span className="text-slate-400 font-medium">Ingredients: </span>
            <span className="text-slate-200">{nutrition.ingredients}</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400 pt-1 border-t border-slate-800/60">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>Shelf Life: {nutrition.shelfLife}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-500" />
              <span>Origin: {nutrition.origin}</span>
            </div>
          </div>
        </div>

        {/* Bottom Price & Add Action */}
        <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-lg font-black text-emerald-400">
              {formatINR(product.price)}
            </div>
            {product.mrp > product.price && (
              <div className="text-xs line-through text-slate-500">
                MRP: {formatINR(product.mrp)}
              </div>
            )}
          </div>

          <button
            onClick={() => addItem(product.id, 'You')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shadow-lg ${
              inCart
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {inCart ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added ({inCart.qty} in trolley)</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Add to Trolley</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
