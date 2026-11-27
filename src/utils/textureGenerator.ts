import * as THREE from 'three';
import type { Product } from '../types/store';
import { getProductImageUrl } from './productImages';

// Texture cache keyed by product ID for high performance
const textureCache = new Map<string, THREE.CanvasTexture>();

export function getProductTexture(product: Product): THREE.CanvasTexture {
  if (textureCache.has(product.id)) {
    return textureCache.get(product.id)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // 1. Initial High-Quality Packaging Background (avoiding any black frame flash)
  const bgGrad = ctx.createLinearGradient(0, 0, 512, 512);
  bgGrad.addColorStop(0, product.imageColor || '#1e293b');
  bgGrad.addColorStop(0.6, '#0f172a');
  bgGrad.addColorStop(1, '#020617');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Top brand band
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(20, 20, 472, 80);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(product.brand.toUpperCase(), 256, 72);

  // Three.js Canvas Texture
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  // 2. Load the Crisp Realistic Photorealistic SVG Artwork onto the Canvas Texture
  const imgUri = getProductImageUrl(product);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.clearRect(0, 0, 512, 512);
    // Draw the full realistic packaging artwork
    ctx.drawImage(img, 0, 0, 512, 512);

    // Apply photorealistic plastic/foil shrink-wrap specular highlights
    const sheenGrad = ctx.createLinearGradient(0, 0, 512, 0);
    sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheenGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0.12)');
    sheenGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.03)');
    sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle packaging outer border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 504);

    texture.needsUpdate = true;
  };
  img.src = imgUri;

  textureCache.set(product.id, texture);
  return texture;
}
