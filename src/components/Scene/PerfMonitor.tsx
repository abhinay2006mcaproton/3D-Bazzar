import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { usePerfStore } from '../../store/perfStore';
import { useThemeStore } from '../../store/themeStore';

export const PerfMonitor: React.FC = () => {
  const { gl, scene } = useThree();
  const framesRef = useRef(0);
  const accumTimeRef = useRef(0);
  const lastUpdateRef = useRef(0);
  const lowFpsStreakRef = useRef(0);
  const gpuNameRef = useRef<string>('Unknown GPU');

  useEffect(() => {
    lastUpdateRef.current = performance.now();
    try {
      const ctx = gl.getContext();
      const ext = ctx.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        const rendererStr = ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL);
        if (rendererStr) gpuNameRef.current = String(rendererStr);
      } else {
        const basicRenderer = ctx.getParameter(ctx.RENDERER);
        if (basicRenderer) gpuNameRef.current = String(basicRenderer);
      }
    } catch {
      gpuNameRef.current = 'WebGL Renderer';
    }
  }, [gl]);

  useFrame((_, delta) => {
    framesRef.current += 1;
    accumTimeRef.current += delta;

    const now = performance.now();
    const elapsedMs = now - lastUpdateRef.current;

    if (elapsedMs >= 300) {
      const avgFrameMs = (accumTimeRef.current / framesRef.current) * 1000;
      const fps = Math.round(1000 / Math.max(0.1, avgFrameMs));

      let meshCount = 0;
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          meshCount++;
        }
      });

      const state = usePerfStore.getState();
      const calls = state.sceneCallsOverride ?? gl.info.render.calls;
      const triangles = state.sceneTrianglesOverride ?? gl.info.render.triangles;

      state.setMetrics({
        fps,
        frameTimeMs: Number(avgFrameMs.toFixed(1)),
        calls,
        triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        meshCount,
        gpuRenderer: gpuNameRef.current,
      });

      // Auto-downgrade quality if FPS stays < 30 for ~3 seconds (10 consecutive 300ms samples)
      if (fps > 0 && fps < 30) {
        lowFpsStreakRef.current += 1;
        if (lowFpsStreakRef.current >= 10) {
          const themeState = useThemeStore.getState();
          if (themeState.quality === 'high') {
            themeState.setQuality('medium', true);
          } else if (themeState.quality === 'medium') {
            themeState.setQuality('low', true);
          }
          lowFpsStreakRef.current = 0;
        }
      } else {
        lowFpsStreakRef.current = 0;
      }

      framesRef.current = 0;
      accumTimeRef.current = 0;
      lastUpdateRef.current = now;
    }
  });

  return null;
};
