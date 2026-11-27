import React from 'react';
import { useFloorStore } from '../../store/floorStore';
import { ChevronUp, ChevronDown } from 'lucide-react';

export const FloorSwitcherHUD: React.FC = () => {
  const currentFloor = useFloorStore((s) => s.currentFloor);
  const targetFloor = useFloorStore((s) => s.targetFloor);
  const isMoving = useFloorStore((s) => s.isElevatorMoving);
  const floors = useFloorStore((s) => s.floors);
  const goToFloor = useFloorStore((s) => s.goToFloor);

  return (
    <div className="absolute left-4 top-1/2 -translate-y-1/2 z-30 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-2 shadow-2xl flex flex-col items-center gap-1.5 select-none">
      <div className="text-[10px] font-black text-slate-400 tracking-wider uppercase mb-1">
        LIFT
      </div>

      {/* Up Button */}
      <button
        onClick={() => {
          if (currentFloor < 3) goToFloor(currentFloor + 1);
        }}
        disabled={currentFloor >= 3 || isMoving}
        className="p-1 rounded-lg text-slate-400 hover:text-white disabled:opacity-30 transition hover:bg-slate-800"
      >
        <ChevronUp className="w-4 h-4" />
      </button>

      {/* Floor Stack (3 -> 2 -> 1 -> G) */}
      <div className="flex flex-col gap-1.5">
        {[...floors].reverse().map((f) => {
          const isActive = currentFloor === f.floorNumber;
          const isTarget = targetFloor === f.floorNumber;

          return (
            <button
              key={f.floorNumber}
              onClick={() => goToFloor(f.floorNumber)}
              disabled={isMoving}
              className={`w-9 h-9 rounded-xl font-black text-xs flex flex-col items-center justify-center transition-all ${
                isActive
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30 scale-105 ring-2 ring-emerald-400'
                  : isTarget
                  ? 'bg-amber-500 text-slate-950 animate-pulse'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
              }`}
            >
              <span>{f.code}</span>
              <span className="text-[8px] font-medium leading-none opacity-80">
                {f.floorNumber === 0 ? 'Food' : f.floorNumber === 1 ? 'Cloth' : f.floorNumber === 2 ? 'Kids' : 'Tech'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Down Button */}
      <button
        onClick={() => {
          if (currentFloor > 0) goToFloor(currentFloor - 1);
        }}
        disabled={currentFloor <= 0 || isMoving}
        className="p-1 rounded-lg text-slate-400 hover:text-white disabled:opacity-30 transition hover:bg-slate-800"
      >
        <ChevronDown className="w-4 h-4" />
      </button>
    </div>
  );
};
