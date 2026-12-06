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
import { DevScaleOverlay } from './components/UI/DevScaleOverlay';
import { CrosshairAndToast } from './components/UI/CrosshairAndToast';
import { StoreLoadingScreen } from './components/UI/StoreLoadingScreen';
import { useCameraStore } from './store/cameraStore';
import { useCartStore } from './store/cartStore';
import { useThemeStore } from './store/themeStore';
import { useSocialStore } from './store/socialStore';
import { useInteractionStore } from './store/interactionStore';
import { liveSync } from './utils/liveSync';

export function App() {
  const [hasEnteredMall, setHasEnteredMall] = useState(false);
  const viewMode = useCameraStore((s) => s.viewMode);
  const mode = useCameraStore((s) => s.mode);
  const hideHUD = useCameraStore((s) => s.hideHUD);
  const toggleHideHUD = useCameraStore((s) => s.toggleHideHUD);
  const cartOpen = useCartStore((s) => s.isOpen);
  const quality = useThemeStore((s) => s.quality);
  const mouseLookMode = useInteractionStore((s) => s.mouseLookMode);
  const isPointerLocked = useInteractionStore((s) => s.isPointerLocked);
  const joystickCallbackRef = useRef<((x: number, y: number) => void) | null>(null);

  // Release pointer lock automatically when any modal, drawer, shelf inspection, or 2D view opens
  useEffect(() => {
    if (cartOpen || mode === 'rack_view' || viewMode === 'classic' || !hasEnteredMall) {
      useInteractionStore.getState().releasePointerLock();
    }
  }, [cartOpen, mode, viewMode, hasEnteredMall]);

  // Initialize peer live broadcast + WebSocket sync and auto-join #room= if present in URL
  useEffect(() => {
    liveSync.init();

    const match = window.location.hash.match(/^#room=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      const roomId = match[1];
      useSocialStore.getState().joinRoom(roomId, 'Friend');
      liveSync.joinRoom(roomId, 'Friend');
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Immersive HUD on 'H' key (unless typing in search or input fields)
      if (e.key.toLowerCase() === 'h') {
        const activeTag = (document.activeElement?.tagName || '').toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea') {
          e.preventDefault();
          toggleHideHUD();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleHideHUD]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none">
      {/* 2D Top Navigation */}
      {!hideHUD && <TopBar />}

      {/* Preset Lists & Shared Shopping Quick Bar */}
      {!hideHUD && <SmartListsAndOffers />}

      {/* Immersive HUD Restore Pill when HUD is hidden */}
      {hideHUD && (
        <button
          onClick={toggleHideHUD}
          className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 px-4 py-1.5 rounded-full text-xs font-semibold shadow-xl backdrop-blur-md flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
        >
          <span>👁️ Immersive Mode Active</span>
          <span className="bg-slate-800 px-1.5 py-0.5 rounded text-[10px] text-emerald-400 font-mono">Press 'H' to Show HUD</span>
        </button>
      )}

      {/* Main View: 3D Store or 2D Classic Grid */}
      {viewMode === 'classic' ? (
        <ClassicView />
      ) : (
        <div className="w-full h-full">
          <Canvas
            shadows={quality === 'high'}
            dpr={quality === 'high' ? [1, 1.5] : 1}
            camera={{ position: [0, 1.58, 9.0], fov: 65, near: 0.08, far: 45 }}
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

          {/* Mini-Map Radar (Hidden in rack inspection mode or when HUD is hidden) */}
          {!hideHUD && mode !== 'rack_view' && <MiniMap />}

          {/* Vertical Elevator / Floor Switcher HUD */}
          {!hideHUD && mode !== 'rack_view' && <FloorSwitcherHUD />}

          {/* Social Partner Reaction Bar */}
          {!hideHUD && <PartnerReactionBar />}

          {/* Mobile Joystick Controls (bottom-left) */}
          {!hideHUD && mode !== 'rack_view' && (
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

          {/* Crosshair, floating product prompt & Undo Toast */}
          <CrosshairAndToast />

          {/* Desktop Controls Tip Overlay at bottom center */}
          {!hideHUD && mode !== 'rack_view' && (
            <div className="hidden md:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-20 bg-slate-900/90 backdrop-blur-md border border-slate-700/60 px-4 py-1.5 rounded-full text-xs text-slate-300 items-center gap-3 shadow-lg pointer-events-none font-mono">
              <span>⌨️ <b>WASD</b> Walk</span>
              <span className="text-slate-600">•</span>
              <span>⚡ <b>Shift</b> Run</span>
              <span className="text-slate-600">•</span>
              {mouseLookMode === 'drag' ? (
                <>
                  <span>🖱️ <b>Drag</b> Look</span>
                  <span className="text-slate-600">•</span>
                  <span>🛒 <b>Click Item</b> Add (+1)</span>
                  <span className="text-slate-600">•</span>
                  <span>📦 <b>Shift+Click</b> (+5)</span>
                  <span className="text-slate-600">•</span>
                  <span>🔒 <b>L</b> Locked Look</span>
                </>
              ) : (
                <>
                  <span>{isPointerLocked ? '🎯 Aim + E/Click Add (+1)' : '🔒 Click 3D View to Lock'}</span>
                  <span className="text-slate-600">•</span>
                  <span>🔓 <b>ESC</b> Unlock</span>
                  <span className="text-slate-600">•</span>
                  <span>🖱️ <b>L</b> Drag Look</span>
                </>
              )}
              <span className="text-slate-600">•</span>
              <span>👁️ <b>H</b> Hide HUD</span>
            </div>
          )}
        </div>
      )}

      {/* Slide-out Cart Drawer */}
      <CartDrawer />

      {/* Flying Product +1 Particle Animation */}
      <FlyingProductAnimation />

      {/* Dev Scale Overlay (F3 Toggle) */}
      <DevScaleOverlay />

      {/* First-time Tutorial Modal */}
      {hasEnteredMall && <TutorialModal />}

      {/* Cinematic Mall Entrance Landing Screen */}
      {!hasEnteredMall && (
        <MallEntranceLanding
          onEnterMall={() => setHasEnteredMall(true)}
        />
      )}

      {/* Asset Preload & Initial Frame Loading Screen */}
      <StoreLoadingScreen />
    </div>
  );
}

export default App;
