import * as THREE from 'three';
import type { Product } from '../types/store';
import { getProductImageUrl } from './productImages';

// Texture cache keyed by product ID for high performance
const textureCache = new Map<string, THREE.CanvasTexture>();

export function getProductTexture(product: Product): THREE.CanvasTexture {
  if (textureCache.has(product.id)) {
    return textureCache.get(product.id)!;
  }

  // 512x648 matches the 300x380 SVG aspect ratio (~0.79)
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 648;
  const ctx = canvas.getContext('2d')!;

  // 1. Initial High-Quality Packaging Background (avoiding any black frame flash)
  const brandBg = product.imageColor || '#1e3a8a';
  const bgGrad = ctx.createLinearGradient(0, 0, 512, 648);
  bgGrad.addColorStop(0, brandBg);
  bgGrad.addColorStop(0.5, '#1e293b');
  bgGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 648);

  // Top brand band
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(20, 24, 472, 88);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(product.brand.toUpperCase(), 256, 68);

  // Center product name placeholder
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(product.name.slice(0, 22), 256, 320);

  // Price tag placeholder
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 36px sans-serif';
  ctx.fillText(`₹${product.price}`, 256, 420);

  // Three.js Canvas Texture
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;

  // 2. Texture Loading Order:
  // Priority 1: Real photographic packshot (product.image or /products/<id>.webp)
  // Priority 2: In-repo generated high-resolution SVG artwork fallback
  const primaryUri = product.image || `/products/${product.id}.webp`;
  const svgFallbackUri = getProductImageUrl(product);

  const applyImageToCanvas = (srcUri: string, isFallback: boolean) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      ctx.clearRect(0, 0, 512, 648);
      ctx.drawImage(img, 0, 0, 512, 648);

      // Apply photorealistic plastic/foil shrink-wrap specular highlights
      const sheenGrad = ctx.createLinearGradient(0, 0, 512, 0);
      sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sheenGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0.12)');
      sheenGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.03)');
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, 0, 512, 648);

      // Subtle packaging outer border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 504, 640);

      texture.needsUpdate = true;
    };

    img.onerror = () => {
      if (!isFallback) {
        // Fall back to authentic procedural SVG artwork
        applyImageToCanvas(svgFallbackUri, true);
      } else {
        // Branded colored card fallback
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, 500, 636);
        texture.needsUpdate = true;
      }
    };

    img.src = srcUri;
  };

  applyImageToCanvas(primaryUri, false);

  textureCache.set(product.id, texture);
  return texture;
}
