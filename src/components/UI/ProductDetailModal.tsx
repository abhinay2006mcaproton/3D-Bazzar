import React, { useState } from 'react';
import { X, Flame, Clock, MapPin, Plus, Check, RotateCw } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { Product } from '../../types/store';
import { getProductNutrition } from '../../utils/nutritionData';
import { useCartStore } from '../../store/cartStore';
import { formatINR } from '../../utils/format';
import { getProductImageUrl } from '../../utils/productImages';
import { ProductMesh } from '../Scene/ProductMesh';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose
}) => {
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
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
          {/* Interactive 3D Packshot Rotator / Photo Container */}
          <div className="w-32 h-36 rounded-xl overflow-hidden shadow-lg border border-slate-700 bg-slate-950 flex-shrink-0 flex items-center justify-center relative">
            {viewMode === '3d' ? (
              <Canvas camera={{ position: [0, 0.22, 0.72], fov: 42 }}>
                <ambientLight intensity={1.1} />
                <directionalLight position={[2, 4, 3]} intensity={1.3} />
                <directionalLight position={[-2, 1, -2]} intensity={0.5} />
                <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={2.5} />
                <ProductMesh product={product} position={[0, -0.16, 0]} interactive={false} />
              </Canvas>
            ) : (
              <img
                src={product.image || getProductImageUrl(product)}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = getProductImageUrl(product);
                }}
                alt={product.name}
                className="w-full h-full object-contain p-2 drop-shadow"
              />
            )}
            {/* View Mode Toggle Pill */}
            <button
              onClick={() => setViewMode(viewMode === '3d' ? 'photo' : '3d')}
              className="absolute bottom-1 right-1 bg-slate-800/90 hover:bg-slate-700 text-[9px] text-emerald-400 font-bold px-1.5 py-0.5 rounded border border-slate-600 transition flex items-center gap-1 shadow"
            >
              <RotateCw className="w-2.5 h-2.5" />
              <span>{viewMode === '3d' ? '3D Rotate' : 'Photo'}</span>
            </button>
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
            {product.ean && (
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">EAN: {product.ean}</div>
            )}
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
              <Clock className="w-3 h-3 text-emerald-400" />
              <span>Shelf Life: {nutrition.shelfLife}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-sky-400" />
              <span>Origin: {nutrition.origin}</span>
            </div>
          </div>
        </div>

        {/* Action Bottom Bar */}
        <div className="mt-6 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400">Special Bazaar Price</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-400">
                {formatINR(product.price)}
              </span>
              {product.mrp > product.price && (
                <span className="text-sm line-through text-slate-500">
                  {formatINR(product.mrp)}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => addItem(product.id, 'You')}
            className={`flex items-center gap-2 font-bold px-5 py-2.5 rounded-xl transition text-sm shadow-lg ${
              inCart
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {inCart ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added ({inCart.qty})</span>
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
