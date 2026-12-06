import React from 'react';
import { useProgress } from '@react-three/drei';

export const StoreLoadingScreen: React.FC = () => {
  const { active, progress, item } = useProgress();

  if (!active && progress >= 100) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center text-slate-100 select-none animate-in fade-in duration-300">
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-4xl shadow-2xl shadow-emerald-500/20 animate-pulse">
          🛒
        </div>
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 blur-lg opacity-30 animate-pulse" />
      </div>

      <h1 className="text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-200 to-cyan-300 mb-2">
        BAZAAR 3D MEGA MART
      </h1>
      <p className="text-xs text-slate-400 font-medium tracking-wide mb-6">
        Preparing 3D Supermarket, Real Packshots & Aisle Layout...
      </p>

      {/* Progress Bar */}
      <div className="w-64 h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700/60 p-0.5 shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${Math.max(8, progress)}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between w-64 text-[11px] font-mono text-slate-400">
        <span>{Math.round(progress)}% Loaded</span>
        <span className="truncate max-w-[120px] text-slate-500">{item ? item.split('/').pop() : 'Assets'}</span>
      </div>
    </div>
  );
};
