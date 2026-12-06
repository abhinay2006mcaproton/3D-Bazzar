import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThree, useFrame } from '@react-three/fiber';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { useThemeStore } from '../../store/themeStore';
import { usePerfStore } from '../../store/perfStore';

const VignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    offset: { value: 1.05 },
    darkness: { value: 1.15 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float offset;
    uniform float darkness;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
      gl_FragColor = vec4(mix(texel.rgb, vec3(1.0 - darkness), dot(uv, uv)), texel.a);
    }
  `
};

export const PostProcessingEffects: React.FC = () => {
  const { gl, scene, camera, size } = useThree();
  const quality = useThemeStore((s) => s.quality);
  const enablePost = usePerfStore((s) => s.toggles.postProcessing);
  const composerRef = useRef<EffectComposer | null>(null);

  const isActive = quality === 'high' && enablePost;

  useEffect(() => {
    if (!isActive) {
      composerRef.current = null;
      usePerfStore.getState().setSceneRenderStats(null, null);
      return;
    }

    const composer = new EffectComposer(gl);
    const renderPass = new RenderPass(scene, camera);
    const origRender = renderPass.render.bind(renderPass);
    renderPass.render = (renderer, writeBuffer, readBuffer, deltaTime, maskActive) => {
      origRender(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
      usePerfStore.getState().setSceneRenderStats(renderer.info.render.calls, renderer.info.render.triangles);
    };
    composer.addPass(renderPass);

    // Subtle bloom targeting bright emissive LED troffers and lights only
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.32, // subtle strength
      0.4,  // radius
      0.88  // high threshold to avoid blurring entire scene
    );
    composer.addPass(bloomPass);

    // Cinematic photographic vignette
    const vignettePass = new ShaderPass(VignetteShader);
    composer.addPass(vignettePass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    composerRef.current = composer;

    return () => {
      composer.dispose();
      composerRef.current = null;
    };
  }, [gl, scene, camera, isActive, size.width, size.height]);

  useFrame(() => {
    if (isActive && composerRef.current) {
      composerRef.current.render();
    }
  }, 1);

  return null;
};
