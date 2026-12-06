import React, { useState } from 'react';
import productsData from '../../data/products.json';
import type { Product } from '../../types/store';
import { useCartStore } from '../../store/cartStore';
import { formatINR } from '../../utils/format';
import { getProductImageUrl } from '../../utils/productImages';
import { Plus, Check, ShoppingBag } from 'lucide-react';

const products = productsData as Product[];

export const ClassicView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);

  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];

  const filtered =
    selectedCategory === 'All'
      ? products
      : products.filter((p) => p.category === selectedCategory);

  return (
    <div className="absolute inset-0 pt-16 z-20 bg-slate-950 overflow-y-auto p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-emerald-900 to-teal-900 border border-emerald-700/50 p-5 rounded-2xl flex items-center justify-between text-slate-100 shadow-xl">
          <div>
            <h1 className="text-xl sm:text-2xl font-black flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-emerald-400" />
              Online Supermarket Catalog (Classic Grid)
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Browse Indian staples, dairy, snacks, and daily essentials with fast filter options.
            </p>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((prod) => {
            const inCart = cartItems.find((i) => i.productId === prod.id);

            return (
              <div
                key={prod.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between hover:border-slate-700 transition shadow"
              >
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">
                      {prod.brand}
                    </span>
                    {prod.badge && (
                      <span className="text-[9px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/30 px-1 rounded">
                        {prod.badge}
                      </span>
                    )}
                  </div>

                  <div className="w-full h-36 rounded-lg bg-slate-950 border border-slate-800 p-1 flex items-center justify-center mb-2.5 shadow-inner overflow-hidden">
                    <img
                      src={prod.image || getProductImageUrl(prod)}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getProductImageUrl(prod);
                      }}
                      alt={prod.name}
                      className="w-full h-full object-contain hover:scale-105 transition-transform"
                    />
                  </div>

                  <h3 className="text-xs font-semibold text-slate-200 line-clamp-2">
                    {prod.name}
                  </h3>
                  <div className="text-[11px] text-slate-400 mt-0.5">{prod.weight}</div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-black text-emerald-400">
                      {formatINR(prod.price)}
                    </div>
                    {prod.mrp > prod.price && (
                      <div className="text-[10px] line-through text-slate-500">
                        {formatINR(prod.mrp)}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => addItem(prod.id)}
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
    </div>
  );
};
