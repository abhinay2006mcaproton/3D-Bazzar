import React, { useEffect } from 'react';
import { useCartStore } from '../../store/cartStore';

export const FlyingProductAnimation: React.FC = () => {
  const flyingProduct = useCartStore((s) => s.flyingProduct);
  const clearFlyingProduct = useCartStore((s) => s.clearFlyingProduct);

  useEffect(() => {
    if (!flyingProduct) return;
    const timer = setTimeout(() => {
      clearFlyingProduct();
    }, 700);
    return () => clearTimeout(timer);
  }, [flyingProduct, clearFlyingProduct]);

  if (!flyingProduct) return null;

  // Cart icon is at top-right or bottom trolley
  const targetX = window.innerWidth - 80;
  const targetY = 30;

  return (
    <div
      style={{
        left: `${flyingProduct.startX}px`,
        top: `${flyingProduct.startY}px`,
        '--target-x': `${targetX - flyingProduct.startX}px`,
        '--target-y': `${targetY - flyingProduct.startY}px`,
        backgroundColor: flyingProduct.product.imageColor
      } as React.CSSProperties}
      className="fixed z-50 pointer-events-none w-12 h-12 rounded-xl shadow-2xl flex items-center justify-center text-[10px] font-black text-white border-2 border-white animate-fly-cart"
    >
      +1
    </div>
  );
};
