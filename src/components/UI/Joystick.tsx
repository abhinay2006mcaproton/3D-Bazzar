import React, { useRef, useState } from 'react';

interface JoystickProps {
  onMove: (x: number, y: number) => void;
}

export const Joystick: React.FC<JoystickProps> = ({ onMove }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });

  const maxRadius = 40;

  const handleTouch = (clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const distance = Math.hypot(dx, dy);

    if (distance === 0) {
      setKnobPos({ x: 0, y: 0 });
      onMove(0, 0);
      return;
    }

    const angle = Math.atan2(dy, dx);
    const clampedDist = Math.min(distance, maxRadius);
    const knobX = Math.cos(angle) * clampedDist;
    const knobY = Math.sin(angle) * clampedDist;

    setKnobPos({ x: knobX, y: knobY });

    // Normalize -1 to +1
    onMove(knobX / maxRadius, knobY / maxRadius);
  };

  return (
    <div
      ref={containerRef}
      onTouchStart={(e) => {
        setActive(true);
        handleTouch(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchMove={(e) => {
        if (!active) return;
        handleTouch(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchEnd={() => {
        setActive(false);
        setKnobPos({ x: 0, y: 0 });
        onMove(0, 0);
      }}
      className="w-28 h-28 rounded-full bg-slate-900/80 border-2 border-slate-700/80 backdrop-blur-md flex items-center justify-center relative touch-none select-none shadow-2xl"
    >
      {/* Direction guides */}
      <div className="absolute w-1 h-2 bg-slate-600 top-1.5 rounded-full" />
      <div className="absolute w-1 h-2 bg-slate-600 bottom-1.5 rounded-full" />
      <div className="absolute h-1 w-2 bg-slate-600 left-1.5 rounded-full" />
      <div className="absolute h-1 w-2 bg-slate-600 right-1.5 rounded-full" />

      {/* Joystick Knob */}
      <div
        style={{
          transform: `translate(${knobPos.x}px, ${knobPos.y}px)`
        }}
        className={`w-12 h-12 rounded-full border-2 border-emerald-400 shadow-lg flex items-center justify-center transition-transform duration-75 ${
          active ? 'bg-emerald-500 text-slate-950 scale-105' : 'bg-slate-800 text-emerald-400'
        }`}
      >
        <span className="text-[10px] font-black uppercase">MOVE</span>
      </div>
    </div>
  );
};
