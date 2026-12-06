import React, { useState, useEffect } from 'react';
import { SCALE } from '../../config/scale';
import { useCameraStore } from '../../store/cameraStore';
import { usePerfStore, type PerfDebugToggles } from '../../store/perfStore';

export const DevScaleOverlay: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const perspective = useCameraStore((s) => s.perspective);
  const metrics = usePerfStore((s) => s.metrics);
  const toggles = usePerfStore((s) => s.toggles);
  const setToggle = usePerfStore((s) => s.setToggle);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F3') {
        e.preventDefault();
        setVisible((v) => !v);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!visible) return null;

  const userY = useCameraStore.getState().userPosition[1];
  const toggleItems: { key: keyof PerfDebugToggles; label: string }[] = [
    { key: 'reflectiveFloor', label: 'Reflective Floor' },
    { key: 'postProcessing', label: 'Post-Processing (Bloom/Vignette)' },
    { key: 'shadows', label: 'Shadows' },
    { key: 'npcs', label: 'NPCs' },
    { key: 'priceTags', label: 'Shelf Price Tags' },
    { key: 'hoverRaycast', label: 'Hover Raycasting' },
    { key: 'environment', label: 'Environment Lightformers' },
  ];

  return (
    <div className="fixed top-14 left-4 z-50 bg-slate-950/92 text-slate-100 p-4 rounded-xl border border-emerald-500/60 shadow-2xl backdrop-blur-md font-mono text-xs max-w-sm w-80 pointer-events-auto max-h-[85vh] overflow-y-auto">
      <div className="flex items-center justify-between border-b border-slate-700 pb-2 mb-2">
        <span className="font-bold text-emerald-400 flex items-center gap-1.5">
          <span>📊</span> DEV PERF & SCALE (F3)
        </span>
        <button
          onClick={() => setVisible(false)}
          className="text-slate-400 hover:text-white px-1.5 py-0.5 rounded hover:bg-slate-800 cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* Live WebGL / Frame Metrics */}
      <div className="space-y-1 mb-3">
        <div className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">Performance Telemetry</div>
        <div className="flex justify-between">
          <span className="text-slate-300">FPS / Frame Time:</span>
          <span className={`font-bold ${metrics.fps >= 30 ? 'text-emerald-400' : metrics.fps >= 15 ? 'text-amber-400' : 'text-rose-400'}`}>
            {metrics.fps} fps ({metrics.frameTimeMs} ms)
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-300">Draw Calls:</span>
          <span className="text-cyan-300 font-semibold">{metrics.calls.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-300">Triangles:</span>
          <span className="text-cyan-300 font-semibold">{metrics.triangles.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-300">Scene Meshes:</span>
          <span className="text-slate-200">{metrics.meshCount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-300">Geometries / Textures:</span>
          <span className="text-slate-200">{metrics.geometries} / {metrics.textures}</span>
        </div>
        <div className="text-[10px] text-slate-400 truncate" title={metrics.gpuRenderer}>
          GPU: {metrics.gpuRenderer}
        </div>
      </div>

      {/* Diagnostic Feature Toggles */}
      <div className="space-y-1 mb-3 pt-2 border-t border-slate-800">
        <div className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">Diagnostic Toggles</div>
        <div className="grid grid-cols-1 gap-1">
          {toggleItems.map((item) => (
            <label key={item.key} className="flex items-center justify-between cursor-pointer hover:bg-slate-900/60 px-1 py-0.5 rounded">
              <span className="text-slate-300 text-[11px]">{item.label}</span>
              <input
                type="checkbox"
                checked={toggles[item.key]}
                onChange={(e) => setToggle(item.key, e.target.checked)}
                className="accent-emerald-500 cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-1.5 pt-2 border-t border-slate-800">
        <div className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">Shopper & Store Scale</div>
        <div className="flex justify-between">
          <span className="text-slate-300">Human / Eye Height:</span>
          <span className="text-emerald-300 font-semibold">{SCALE.HUMAN_HEIGHT.toFixed(2)}m / {SCALE.EYE_HEIGHT.toFixed(2)}m</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-300">Camera Y / Perspective:</span>
          <span className="text-yellow-300 font-semibold">{userY.toFixed(2)}m ({perspective === 'first_person' ? '1P' : '3P'})</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-300">Gondola / Wall Rack:</span>
          <span className="text-emerald-300 font-semibold">{SCALE.GONDOLA_HEIGHT.toFixed(2)}m / {SCALE.WALL_RACK_HEIGHT.toFixed(2)}m</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-300">Aisle Sign / Min Width:</span>
          <span className="text-slate-200">{SCALE.AISLE_SIGN_HEIGHT.toFixed(2)}m / {SCALE.AISLE_MIN_WIDTH.toFixed(2)}m</span>
        </div>
      </div>

      <div className="mt-3 text-[10px] text-slate-400 border-t border-slate-800 pt-2 text-center">
        Press <kbd className="px-1 py-0.5 bg-slate-800 border border-slate-600 rounded text-slate-200">F3</kbd> to hide
      </div>
    </div>
  );
};
