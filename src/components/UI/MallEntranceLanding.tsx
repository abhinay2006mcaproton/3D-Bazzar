import React from 'react';
import { ShoppingBag, ArrowRight, ShieldCheck, Sparkles, Navigation, Users } from 'lucide-react';
import { MALL_FLOORS } from '../../data/floors';
import { useFloorStore } from '../../store/floorStore';
import { useCameraStore } from '../../store/cameraStore';
import { soundFX } from '../../utils/soundFX';

interface MallEntranceLandingProps {
  onEnterMall: (floorNumber: number) => void;
}

export const MallEntranceLanding: React.FC<MallEntranceLandingProps> = ({ onEnterMall }) => {
  const goToFloor = useFloorStore((s) => s.goToFloor);
  const setTargetNavigation = useCameraStore((s) => s.setTargetNavigation);
  const setUserPosition = useCameraStore((s) => s.setUserPosition);

  const handleStart = (floor: number = 0) => {
    soundFX.playPop();

    // Start outside the mall on the street promenade at Z = 18.0, looking straight IN into the mall (-Z)
    setUserPosition([0, 1.6, 18.0]);
    useCameraStore.getState().setUserRotation(0); // 0 = Facing straight into the mall towards -Z!
    goToFloor(floor);
    onEnterMall(floor);

    // Smooth entry walkthrough: character pushes trolley forward from outdoor sidewalk (Z=18)
    // through the opening automatic doors (Z=11) and into the main aisle (Z=6.5)
    setTimeout(() => {
      setTargetNavigation([0, 1.6, 6.5], [0, 1.6, -4]);
    }, 200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
      {/* Background mall ambiance glow */}
      <div className="absolute inset-0 bg-radial from-emerald-900/20 via-slate-950/90 to-slate-950 pointer-events-none" />

      <div className="relative max-w-2xl w-full bg-slate-900/90 border border-slate-700/80 rounded-3xl p-6 sm:p-8 text-slate-100 shadow-2xl overflow-hidden">
        {/* Top Decorative Banner */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-slate-950 font-black text-2xl shadow-lg shadow-emerald-500/20">
              🛒
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-wide text-white">
                  BAZAAR 3D MEGA MART
                </h1>
                <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full uppercase">
                  Flagship Store
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                4-Story Department Store • Push Your Trolley Through The Aisles
              </p>
            </div>
          </div>
        </div>

        {/* Mall Floor Directory Quick Selection */}
        <div className="my-6">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Navigation className="w-4 h-4 text-emerald-400" />
            <span>Select Your Entry Floor</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MALL_FLOORS.map((f) => (
              <button
                key={f.floorNumber}
                onClick={() => handleStart(f.floorNumber)}
                className="p-3.5 rounded-2xl border border-slate-800 bg-slate-950/60 hover:bg-slate-800/80 hover:border-slate-600 transition-all text-left flex items-center justify-between group shadow"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm text-slate-950 shadow"
                    style={{ backgroundColor: f.accentColor }}
                  >
                    {f.code}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {f.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                      {f.tagline}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
              </button>
            ))}
          </div>
        </div>

        {/* Key Features Badges */}
        <div className="grid grid-cols-3 gap-2 py-3 border-t border-slate-800 text-center text-[11px] text-slate-300">
          <div className="flex items-center justify-center gap-1.5 p-2 bg-slate-950/50 rounded-xl border border-slate-800/60">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Live 3D Trolley</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 p-2 bg-slate-950/50 rounded-xl border border-slate-800/60">
            <Users className="w-3.5 h-3.5 text-pink-400" />
            <span>Couple Shopping</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 p-2 bg-slate-950/50 rounded-xl border border-slate-800/60">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Express Delivery</span>
          </div>
        </div>

        {/* Big Entry Button */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => handleStart(0)}
            className="flex-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-xl shadow-emerald-500/25 transition transform active:scale-98"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Enter Supermarket (Floor G)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
