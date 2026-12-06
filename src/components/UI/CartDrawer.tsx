import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, Sparkles } from 'lucide-react';
import { useCartStore, productsMap } from '../../store/cartStore';
import { useSocialStore } from '../../store/socialStore';
import { formatINR } from '../../utils/format';
import { getProductImageUrl } from '../../utils/productImages';
import { CheckoutModal } from './CheckoutModal';

export const CartDrawer: React.FC = () => {
  const [showCheckout, setShowCheckout] = useState(false);
  const isOpen = useCartStore((s) => s.isOpen);
  const setIsOpen = useCartStore((s) => s.setIsOpen);
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  const totalMrp = useCartStore((s) => s.getTotalMrp());
  const savings = useCartStore((s) => s.getTotalSavings());
  const finalPrice = useCartStore((s) => s.getFinalDiscountedPrice());
  const appliedCoupon = useSocialStore((s) => s.appliedCoupon);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-700/80 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-850">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-100">Supermarket Basket</h2>
            <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold">
              {items.reduce((sum, i) => sum + i.qty, 0)} items
            </span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Savings banner */}
        {savings > 0 && (
          <div className="bg-gradient-to-r from-emerald-950 to-teal-950 px-4 py-2 border-b border-emerald-800/40 flex items-center justify-between text-xs text-emerald-300">
            <span className="flex items-center gap-1 font-semibold">
              <Sparkles className="w-4 h-4 text-emerald-400" /> Total Savings Today
            </span>
            <span className="font-bold text-emerald-400 text-sm">
              {formatINR(savings)}
            </span>
          </div>
        )}

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <div className="text-5xl mb-3">🛒</div>
              <p className="font-semibold text-slate-300">Your trolley is empty</p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Walk through aisles and click on shelves or tap products to drop them into your trolley.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const product = productsMap[item.productId];
              if (!product) return null;

              return (
                <div
                  key={item.productId}
                  className="bg-slate-800/70 border border-slate-700/60 rounded-xl p-3 flex gap-3 items-center"
                >
                  {/* Realistic Thumbnail */}
                  <div className="w-14 h-16 rounded-lg bg-slate-950 border border-slate-700/80 p-0.5 flex items-center justify-center flex-shrink-0 shadow-inner overflow-hidden">
                    <img
                      src={product.image || getProductImageUrl(product)}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getProductImageUrl(product);
                      }}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-slate-200 truncate">
                      {product.name}
                    </h4>
                    <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>{product.weight}</span>
                      {item.addedBy && (
                        <span className="text-[10px] bg-slate-700 px-1.5 py-0.2 rounded text-slate-300">
                          by {item.addedBy}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-emerald-400 mt-1">
                      {formatINR(product.price * item.qty)}
                      {product.mrp > product.price && (
                        <span className="text-xs line-through text-slate-500 ml-1.5 font-normal">
                          {formatINR(product.mrp * item.qty)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg p-1">
                    <button
                      onClick={() => updateQty(item.productId, -1)}
                      className="p-1 hover:bg-slate-800 rounded text-slate-300 transition"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold w-5 text-center text-slate-100">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => updateQty(item.productId, 1)}
                      className="p-1 hover:bg-slate-800 rounded text-slate-300 transition"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Billing Details */}
        {items.length > 0 && (
          <div className="p-4 border-t border-slate-800 bg-slate-900/95 space-y-3">
            <div className="space-y-1 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Subtotal (MRP)</span>
                <span>{formatINR(totalMrp)}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-medium">
                <span>Store Discount</span>
                <span>- {formatINR(savings)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-amber-400 font-medium">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>
                    -{' '}
                    {appliedCoupon.discountType === 'percentage'
                      ? `${appliedCoupon.value}%`
                      : formatINR(appliedCoupon.value)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery / Trolley fee</span>
                <span className="text-emerald-400 font-bold uppercase">Free</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-100 pt-2 border-t border-slate-800">
                <span>Total Amount</span>
                <span className="text-base text-emerald-400">{formatINR(finalPrice)}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={clearCart}
                className="px-3 py-2.5 rounded-xl border border-slate-700 text-xs font-semibold text-slate-400 hover:text-rose-400 hover:border-rose-800 transition"
              >
                Clear
              </button>
              <button
                onClick={() => setShowCheckout(true)}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-sm shadow-lg shadow-emerald-500/20 transition transform active:scale-98"
              >
                <span>Proceed to Billing</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <CheckoutModal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
      />
    </div>
  );
};
