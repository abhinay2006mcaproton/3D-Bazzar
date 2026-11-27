import React from 'react';
import layoutDataRaw from '../../data/store-layout.json';
import type { StoreLayout } from '../../types/store';
import { useCameraStore } from '../../store/cameraStore';
import { useFloorStore } from '../../store/floorStore';

const layout = layoutDataRaw as StoreLayout;

export const MiniMap: React.FC = () => {
  const userPosition = useCameraStore((s) => s.userPosition);
  const userRotation = useCameraStore((s) => s.userRotation);
  const setTargetNavigation = useCameraStore((s) => s.setTargetNavigation);
  const currentFloor = useFloorStore((s) => s.currentFloor);
  const floors = useFloorStore((s) => s.floors);
  const activeFloorData = floors.find((f) => f.floorNumber === currentFloor);

  // Map 3D coordinates [-15..15, -11..11] to MiniMap [0..180px, 0..130px]
  const mapWidth = 180;
  const mapHeight = 132;

  const toMapCoords = (x: number, z: number) => {
    const normX = (x + 15) / 30;
    const normZ = (z + 11) / 22;
    return {
      x: normX * mapWidth,
      y: normZ * mapHeight
    };
  };

  const userCoords = toMapCoords(userPosition[0], userPosition[2]);

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Convert back to 3D world coords
    const worldX = (clickX / mapWidth) * 30 - 15;
    const worldZ = (clickY / mapHeight) * 22 - 11;

    // Constrain to walkable bounds
    const clampedX = Math.max(-13, Math.min(13, worldX));
    const clampedZ = Math.max(-9.5, Math.min(9.5, worldZ));

    setTargetNavigation([clampedX, 1.6, clampedZ]);
  };

  return (
    <div className="absolute top-16 right-4 z-30 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-2.5 shadow-2xl">
      <div className="flex items-center justify-between mb-1.5 px-1">
        <span className="text-[11px] font-bold text-slate-300 tracking-wide flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          RADAR • {activeFloorData?.code} ({activeFloorData?.name.slice(0, 10)})
        </span>
        <span className="text-[10px] text-slate-500">Tap to walk</span>
      </div>

      <div
        onClick={handleMapClick}
        style={{ width: `${mapWidth}px`, height: `${mapHeight}px` }}
        className="relative bg-slate-950 rounded-xl overflow-hidden border border-slate-800 cursor-crosshair"
      >
        {/* Entrance marker */}
        <div
          style={{
            left: `${toMapCoords(layout.entrance[0], layout.entrance[2]).x - 14}px`,
            top: `${toMapCoords(layout.entrance[0], layout.entrance[2]).y - 6}px`
          }}
          className="absolute text-[8px] bg-emerald-800 text-emerald-200 px-1 rounded font-bold"
        >
          ENTRY
        </div>

        {/* Billing Counter marker */}
        <div
          style={{
            left: `${toMapCoords(layout.billingCounter[0], layout.billingCounter[2]).x - 10}px`,
            top: `${toMapCoords(layout.billingCounter[0], layout.billingCounter[2]).y - 6}px`
          }}
          className="absolute text-[8px] bg-rose-900/80 text-rose-200 px-1 rounded font-bold"
        >
          CASH
        </div>

        {/* Racks on map */}
        {layout.racks.map((rack) => {
          const coords = toMapCoords(rack.position[0], rack.position[2]);
          const isRotated = Math.abs(rack.rotation) > 0.1;
          const w = isRotated ? 6 : 22;
          const h = isRotated ? 22 : 6;

          return (
            <div
              key={rack.id}
              style={{
                left: `${coords.x - w / 2}px`,
                top: `${coords.y - h / 2}px`,
                width: `${w}px`,
                height: `${h}px`
              }}
              className="absolute bg-slate-700/80 rounded-[2px]"
            />
          );
        })}

        {/* Hanging Aisle signs on map */}
        {layout.aisles.map((aisle) => {
          const coords = toMapCoords(aisle.signPosition[0], aisle.signPosition[2]);
          return (
            <div
              key={aisle.id}
              title={aisle.name}
              className="absolute w-2 h-2 rounded-full border border-white/60"
              style={{
                left: `${coords.x - 4}px`,
                top: `${coords.y - 4}px`,
                backgroundColor: aisle.color
              }}
            />
          );
        })}

        {/* Player Avatar Position on MiniMap */}
        <div
          style={{
            left: `${userCoords.x}px`,
            top: `${userCoords.y}px`,
            transform: `translate(-50%, -50%) rotate(${-userRotation}rad)`
          }}
          className="absolute w-3.5 h-3.5 pointer-events-none transition-all duration-75 flex items-center justify-center"
        >
          {/* View direction arrow */}
          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[8px] border-b-emerald-400 absolute -top-1" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-950 shadow-md" />
        </div>
      </div>
    </div>
  );
};
