import { Suspense, useRef, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { StoreScene } from './components/Scene/StoreScene';
import { TopBar } from './components/UI/TopBar';
import { CartDrawer } from './components/UI/CartDrawer';
import { MiniMap } from './components/UI/MiniMap';
import { Joystick } from './components/UI/Joystick';
import { RackOverlay } from './components/UI/RackOverlay';
import { ClassicView } from './components/UI/ClassicView';
import { TutorialModal } from './components/UI/TutorialModal';
import { SmartListsAndOffers } from './components/UI/SmartListsAndOffers';
import { PartnerReactionBar } from './components/UI/PartnerReactionBar';
import { FloorSwitcherHUD } from './components/UI/FloorSwitcherHUD';
import { MallEntranceLanding } from './components/UI/MallEntranceLanding';
import { FlyingProductAnimation } from './components/UI/FlyingProductAnimation';
import { useCameraStore } from './store/cameraStore';
import { liveSync } from './utils/liveSync';

export function App() {
  const [hasEnteredMall, setHasEnteredMall] = useState(false);
  const viewMode = useCameraStore((s) => s.viewMode);
  const mode = useCameraStore((s) => s.mode);
  const joystickCallbackRef = useRef<((x: number, y: number) => void) | null>(null);

  // Initialize peer live broadcast sync
  useEffect(() => {
    liveSync.init();
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none">
      {/* 2D Top Navigation */}
      <TopBar />

      {/* Preset Lists & Shared Shopping Quick Bar */}
      <SmartListsAndOffers />

      {/* Main View: 3D Store or 2D Classic Grid */}
      {viewMode === 'classic' ? (
        <ClassicView />
      ) : (
        <div className="w-full h-full">
          <Canvas
            shadows
            dpr={[1, 1.5]} // Performance optimization: capped DPR for smooth 60 FPS
            camera={{ position: [0, 1.6, 9.0], fov: 65, near: 0.1, far: 50 }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: 4, // ACESFilmicToneMapping for photorealistic lighting
              toneMappingExposure: 1.15
            }}
          >
            <Suspense fallback={null}>
              <StoreScene
                setJoystickInputRef={(fn) => {
                  joystickCallbackRef.current = fn;
                }}
              />
            </Suspense>
          </Canvas>

          {/* Mini-Map Radar (Hidden in rack inspection mode) */}
          {mode !== 'rack_view' && <MiniMap />}

          {/* Vertical Elevator / Floor Switcher HUD */}
          {mode !== 'rack_view' && <FloorSwitcherHUD />}

          {/* Social Partner Reaction Bar */}
          <PartnerReactionBar />

          {/* Mobile Joystick Controls (bottom-left) */}
          {mode !== 'rack_view' && (
            <div className="absolute bottom-6 left-6 z-30 md:hidden">
              <Joystick
                onMove={(x, y) => {
                  if (joystickCallbackRef.current) {
                    joystickCallbackRef.current(x, y);
                  }
                }}
              />
            </div>
          )}

          {/* Rack inspection bottom carousel overlay */}
          <RackOverlay />

          {/* Desktop Controls Tip Overlay at bottom center */}
          {mode !== 'rack_view' && (
            <div className="hidden md:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-20 bg-slate-900/80 backdrop-blur-sm border border-slate-700/60 px-4 py-1.5 rounded-full text-xs text-slate-300 items-center gap-3 shadow-lg pointer-events-none">
              <span>⌨️ <b>WASD</b> Walk</span>
              <span className="text-slate-600">•</span>
              <span>🖱️ <b>Drag</b> Look</span>
              <span className="text-slate-600">•</span>
              <span>📜 <b>Scroll</b> Zoom FOV</span>
              <span className="text-slate-600">•</span>
              <span>⚡ <b>2x Click</b> Walk to Point</span>
              <span className="text-slate-600">•</span>
              <span>🛗 <b>Lift HUD</b> Switch Floors</span>
            </div>
          )}
        </div>
      )}

      {/* Slide-out Cart Drawer */}
      <CartDrawer />

      {/* Flying Product +1 Particle Animation */}
      <FlyingProductAnimation />

      {/* First-time Tutorial Modal */}
      {hasEnteredMall && <TutorialModal />}

      {/* Cinematic Mall Entrance Landing Screen */}
      {!hasEnteredMall && (
        <MallEntranceLanding
          onEnterMall={() => setHasEnteredMall(true)}
        />
      )}
    </div>
  );
}

export default App;
