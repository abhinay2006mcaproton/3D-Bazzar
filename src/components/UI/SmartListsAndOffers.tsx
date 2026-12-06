import React, { useState } from 'react';
import { PRESET_LISTS } from '../../data/offers';
import { useCartStore } from '../../store/cartStore';
import { useSocialStore } from '../../store/socialStore';
import { useInteractionStore } from '../../store/interactionStore';
import { liveSync } from '../../utils/liveSync';
import { Users, Check, Gift } from 'lucide-react';

export const SmartListsAndOffers: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const addMultipleItems = useCartStore((s) => s.addMultipleItems);
  const setIsOpen = useCartStore((s) => s.setIsOpen);

  const roomId = useSocialStore((s) => s.roomId);
  const joinRoom = useSocialStore((s) => s.joinRoom);
  const leaveRoom = useSocialStore((s) => s.leaveRoom);
  const partner = useSocialStore((s) => s.partner);
  const isLiveConnected = useSocialStore((s) => s.isLiveConnected);
  const appliedCoupon = useSocialStore((s) => s.appliedCoupon);

  const handleApplyPreset = (productIds: string[]) => {
    addMultipleItems(productIds, partner ? partner.name : 'You');
    setIsOpen(true);
  };

  const handleCreateRoom = () => {
    useInteractionStore.getState().releasePointerLock();
    const id = `room_${Math.random().toString(36).substring(2, 7)}`;
    window.location.hash = `#room=${id}`;
    joinRoom(id, 'Host');
    liveSync.joinRoom(id, 'Host');
    setShowShareModal(true);
  };

  const handleLeaveRoom = () => {
    if (roomId) {
      liveSync.leaveRoom(roomId, 'You');
    }
    leaveRoom();
    if (window.location.hash.startsWith('#room=')) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const shareUrl = roomId ? `${window.location.origin}/#room=${roomId}` : window.location.href;

  const handleCopyLink = async () => {
    const textToCopy = shareUrl;
    let success = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(textToCopy);
        success = true;
      } catch {
        success = false;
      }
    }

    if (!success) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        textarea.style.top = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        success = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      <div className="absolute top-16 left-4 z-30 flex flex-wrap items-center gap-2 max-w-[calc(100vw-220px)] overflow-x-auto scrollbar-none py-1">
        {/* Shop Together Button */}
        {roomId ? (
          <div className="flex items-center gap-2 bg-pink-950/80 border border-pink-600/70 text-pink-200 px-3 py-1.5 rounded-full text-xs shadow-lg backdrop-blur-md">
            <span className={`w-2 h-2 rounded-full ${isLiveConnected ? 'bg-emerald-400 animate-pulse' : 'bg-pink-400 animate-pulse'}`} />
            <span className="font-bold">
              {partner ? partner.name : 'Partner'}
            </span>
            <span className="text-[10px] text-pink-300/80 hidden sm:inline">
              ({isLiveConnected ? 'Live Sync' : 'Tab Sync'})
            </span>
            <button
              onClick={handleLeaveRoom}
              className="text-[10px] text-pink-400 hover:text-white underline ml-1 cursor-pointer"
            >
              Exit
            </button>
          </div>
        ) : (
          <button
            onClick={handleCreateRoom}
            className="flex items-center gap-1.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-bold px-3 py-1.5 rounded-full text-xs shadow-lg backdrop-blur-md transition transform active:scale-95"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Shop Together</span>
          </button>
        )}

        {/* Applied Coupon Pill */}
        {appliedCoupon && (
          <div className="flex items-center gap-1.5 bg-amber-950/80 border border-amber-600/70 text-amber-200 px-3 py-1.5 rounded-full text-xs shadow-lg backdrop-blur-md">
            <Gift className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-bold">{appliedCoupon.code} Active</span>
            <span className="text-[10px] text-amber-300">
              ({appliedCoupon.value}
              {appliedCoupon.discountType === 'percentage' ? '%' : '₹'} off)
            </span>
          </div>
        )}

        {/* Preset Lists Quick Chips */}
        {PRESET_LISTS.map((list) => (
          <button
            key={list.id}
            onClick={() => handleApplyPreset(list.productIds)}
            className="flex items-center gap-1.5 bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-700/80 px-2.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md transition shadow whitespace-nowrap"
          >
            <span>{list.emoji}</span>
            <span>{list.title}</span>
            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1 rounded-full">
              {list.badge}
            </span>
          </button>
        ))}
      </div>

      {/* Share room popup */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-pink-700/60 rounded-2xl max-w-sm w-full p-6 text-slate-100 shadow-2xl relative">
            <div className="text-3xl text-center mb-2">👫</div>
            <h3 className="text-base font-bold text-center">
              Shared Shopping Session Ready!
            </h3>
            <p className="text-xs text-slate-300 text-center mt-1 leading-relaxed">
              Your shopping companion has joined the store. You can both add to the same basket and spot each other in the aisles!
            </p>

            <div className="mt-4 p-2.5 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-between text-xs text-slate-400">
              <span className="truncate pr-2 font-mono select-all">
                {shareUrl}
              </span>
              <button
                onClick={handleCopyLink}
                className="bg-pink-600 hover:bg-pink-500 text-white font-bold px-3 py-1 rounded-lg transition flex items-center gap-1 text-[11px] flex-shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : null}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <div className="mt-2.5 text-center text-[11px]">
              {isLiveConnected ? (
                <span className="text-emerald-400 font-semibold">● Live Sync Connected (Port 8086)</span>
              ) : (
                <span className="text-amber-400">● Local Tab Sync only (Start <code className="bg-slate-800 px-1 rounded">npm run sync</code> for cross-device)</span>
              )}
            </div>

            <button
              onClick={() => setShowShareModal(false)}
              className="w-full mt-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2 rounded-xl text-xs transition"
            >
              Continue to Supermarket
            </button>
          </div>
        </div>
      )}
    </>
  );
};
