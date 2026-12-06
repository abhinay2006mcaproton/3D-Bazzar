import React from 'react';
import { useSocialStore } from '../../store/socialStore';
import { useCameraStore } from '../../store/cameraStore';
import { liveSync } from '../../utils/liveSync';

export const PartnerReactionBar: React.FC = () => {
  const roomId = useSocialStore((s) => s.roomId);
  const partner = useSocialStore((s) => s.partner);
  const sendPing = useSocialStore((s) => s.sendPing);
  const setTargetNavigation = useCameraStore((s) => s.setTargetNavigation);

  if (!roomId || !partner) return null;

  const handleWalkToPartner = () => {
    // Navigate smoothly to where partner is standing
    setTargetNavigation([partner.position[0], 1.6, partner.position[2] + 1.8], [
      partner.position[0],
      1.2,
      partner.position[2]
    ]);
  };

  return (
    <div className="absolute bottom-6 right-6 z-30 bg-slate-900/90 backdrop-blur-md border border-pink-600/60 rounded-2xl p-2.5 shadow-2xl flex flex-col gap-2">
      <div className="flex items-center justify-between text-[11px] font-bold text-pink-300 px-1">
        <span>👫 {partner.name}</span>
        <button
          onClick={handleWalkToPartner}
          className="bg-pink-600 hover:bg-pink-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold shadow"
        >
          📍 Find Partner
        </button>
      </div>

      {/* Quick reaction emojis */}
      <div className="flex gap-1.5">
        {['👋 Hello', '❤️ Love this', '🛒 Check this', '🏃 Coming!'].map((emoji) => (
          <button
            key={emoji}
            onClick={() => {
              sendPing(emoji);
              liveSync.broadcastPing(emoji);
            }}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] font-semibold px-2 py-1 rounded-lg transition active:scale-95 cursor-pointer"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};
