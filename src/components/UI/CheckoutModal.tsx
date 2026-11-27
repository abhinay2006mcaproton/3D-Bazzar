import React, { useState } from 'react';
import { X, CheckCircle2, CreditCard, Smartphone, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCartStore } from '../../store/cartStore';
import { useSocialStore } from '../../store/socialStore';
import { formatINR } from '../../utils/format';
import { soundFX } from '../../utils/soundFX';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<'details' | 'success'>('details');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [orderId] = useState(() => Math.floor(100000 + Math.random() * 900000));

  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const finalPrice = useCartStore((s) => s.getFinalDiscountedPrice());
  const totalMrp = useCartStore((s) => s.getTotalMrp());
  const appliedCoupon = useSocialStore((s) => s.appliedCoupon);

  if (!isOpen) return null;

  const handlePlaceOrder = () => {
    soundFX.playCashRegister();
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }
    setStep('success');
  };

  const handleComplete = () => {
    clearCart();
    setStep('details');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full p-6 text-slate-100 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 p-1"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'details' ? (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">💳</span>
              <div>
                <h3 className="text-base font-bold text-slate-100">Supermarket Checkout</h3>
                <p className="text-xs text-slate-400">Review your Indian grocery basket & select payment</p>
              </div>
            </div>

            {/* Price Summary Breakdown */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-1.5 text-xs text-slate-300 mb-4">
              <div className="flex justify-between">
                <span>Total Items</span>
                <span>{items.reduce((acc, i) => acc + i.qty, 0)} items</span>
              </div>
              <div className="flex justify-between">
                <span>Total MRP</span>
                <span>{formatINR(totalMrp)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-amber-400 font-semibold">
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
                <span>Delivery Charge</span>
                <span className="text-emerald-400 font-bold">FREE</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-slate-800">
                <span>Payable Amount</span>
                <span className="text-emerald-400">{formatINR(finalPrice)}</span>
              </div>
            </div>

            {/* Payment Options */}
            <div className="space-y-2 mb-5">
              <span className="text-xs font-semibold text-slate-400">Select Payment Mode:</span>

              <button
                onClick={() => setPaymentMethod('upi')}
                className={`w-full p-3 rounded-xl border flex items-center justify-between transition ${
                  paymentMethod === 'upi'
                    ? 'border-emerald-500 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <div className="text-left">
                    <div className="text-xs font-bold text-slate-100">UPI Instant Pay</div>
                    <div className="text-[10px] text-slate-400">Google Pay, PhonePe, Paytm, BHIM</div>
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  paymentMethod === 'upi' ? 'border-emerald-400 bg-emerald-400' : 'border-slate-600'
                }`}>
                  {paymentMethod === 'upi' && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                </div>
              </button>

              <button
                onClick={() => setPaymentMethod('card')}
                className={`w-full p-3 rounded-xl border flex items-center justify-between transition ${
                  paymentMethod === 'card'
                    ? 'border-emerald-500 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="w-4 h-4 text-sky-400" />
                  <div className="text-left">
                    <div className="text-xs font-bold text-slate-100">Credit / Debit Card</div>
                    <div className="text-[10px] text-slate-400">Visa, Mastercard, RuPay</div>
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  paymentMethod === 'card' ? 'border-emerald-400 bg-emerald-400' : 'border-slate-600'
                }`}>
                  {paymentMethod === 'card' && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                </div>
              </button>

              <button
                onClick={() => setPaymentMethod('cod')}
                className={`w-full p-3 rounded-xl border flex items-center justify-between transition ${
                  paymentMethod === 'cod'
                    ? 'border-emerald-500 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-base">💵</span>
                  <div className="text-left">
                    <div className="text-xs font-bold text-slate-100">Cash on Delivery</div>
                    <div className="text-[10px] text-slate-400">Pay when your groceries arrive at your doorstep</div>
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  paymentMethod === 'cod' ? 'border-emerald-400 bg-emerald-400' : 'border-slate-600'
                }`}>
                  {paymentMethod === 'cod' && <div className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                </div>
              </button>
            </div>

            <button
              onClick={handlePlaceOrder}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black py-3 rounded-xl text-sm shadow-lg flex items-center justify-center gap-2 transition transform active:scale-98"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Confirm & Pay {formatINR(finalPrice)}</span>
            </button>
          </div>
        ) : (
          <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-200">
            <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
            <h3 className="text-xl font-black text-slate-100">Order Placed Successfully!</h3>
            <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
              Your grocery items are being packed from the supermarket racks. Estimated express delivery in <b>25 minutes</b>!
            </p>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 max-w-xs mx-auto">
              <span>Order ID: </span>
              <span className="font-mono text-emerald-400 font-bold">
                BM-2026-{orderId}
              </span>
            </div>
            <button
              onClick={handleComplete}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition"
            >
              Return to 3D Store
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
