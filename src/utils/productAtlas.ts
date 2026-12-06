import * as THREE from 'three';
import productsData from '../data/products.json';
import type { Product } from '../types/store';
import { getProductImageUrl } from './productImages';

const GRID_SIZE = 8; // 8x8 = 64 cells (covers all 60 products)
const ART_CELL_W = 256;
const ART_CELL_H = 256;
const TAG_CELL_W = 128;
const TAG_CELL_H = 64;

const products = productsData as Product[];
const productIndexMap = new Map<string, number>();
products.forEach((p, idx) => {
  productIndexMap.set(p.id, idx);
});

let cachedArtworkAtlas: THREE.CanvasTexture | null = null;
let cachedPriceTagAtlas: THREE.CanvasTexture | null = null;
let pendingUpdate = false;

function scheduleAtlasUpload(tex: THREE.CanvasTexture) {
  if (pendingUpdate) return;
  pendingUpdate = true;
  requestAnimationFrame(() => {
    pendingUpdate = false;
    tex.needsUpdate = true;
  });
}

export function getProductAtlasIndex(productId: string): number {
  return productIndexMap.get(productId) ?? 0;
}

export function getAtlasUvRect(index: number): [number, number, number, number] {
  const col = index % GRID_SIZE;
  const row = Math.floor(index / GRID_SIZE);
  const uScale = 1 / GRID_SIZE;
  const vScale = 1 / GRID_SIZE;
  const uOffset = col * uScale;
  // Canvas Y=0 is top; Three.js UV V=0 is bottom
  const vOffset = 1 - (row + 1) * vScale;
  return [uOffset, vOffset, uScale, vScale];
}

export function getProductArtworkAtlas(): THREE.CanvasTexture {
  if (cachedArtworkAtlas) return cachedArtworkAtlas;

  const canvas = document.createElement('canvas');
  canvas.width = GRID_SIZE * ART_CELL_W;
  canvas.height = GRID_SIZE * ART_CELL_H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;

  // Draw immediate brand-colored placeholders + async real artwork
  products.forEach((product, idx) => {
    const col = idx % GRID_SIZE;
    const row = Math.floor(idx / GRID_SIZE);
    const x = col * ART_CELL_W;
    const y = row * ART_CELL_H;

    // Placeholder
    ctx.fillStyle = product.imageColor || '#334155';
    ctx.fillRect(x, y, ART_CELL_W, ART_CELL_H);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(x + 12, y + 72, ART_CELL_W - 24, 112);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(product.brand.slice(0, 14), x + ART_CELL_W / 2, y + 116);
    ctx.fillStyle = '#334155';
    ctx.font = '15px sans-serif';
    ctx.fillText(product.name.slice(0, 18), x + ART_CELL_W / 2, y + 148);

    // Load WebP packshot or SVG fallback
    const drawSvgFallback = () => {
      const svgImg = new Image();
      svgImg.crossOrigin = 'anonymous';
      svgImg.onload = () => {
        ctx.drawImage(svgImg, x, y, ART_CELL_W, ART_CELL_H);
        scheduleAtlasUpload(texture);
      };
      svgImg.src = getProductImageUrl(product);
    };

    if (product.image) {
      const photoImg = new Image();
      photoImg.crossOrigin = 'anonymous';
      photoImg.onload = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, ART_CELL_W, ART_CELL_H);
        ctx.drawImage(photoImg, x, y, ART_CELL_W, ART_CELL_H);
        scheduleAtlasUpload(texture);
      };
      photoImg.onerror = drawSvgFallback;
      photoImg.src = product.image;
    } else {
      drawSvgFallback();
    }
  });

  texture.needsUpdate = true;
  cachedArtworkAtlas = texture;
  return texture;
}

export function getPriceTagAtlas(): THREE.CanvasTexture {
  if (cachedPriceTagAtlas) return cachedPriceTagAtlas;

  const canvas = document.createElement('canvas');
  canvas.width = GRID_SIZE * TAG_CELL_W;
  canvas.height = GRID_SIZE * TAG_CELL_H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  products.forEach((product, idx) => {
    const col = idx % GRID_SIZE;
    const row = Math.floor(idx / GRID_SIZE);
    const x = col * TAG_CELL_W;
    const y = row * TAG_CELL_H;

    // Clean white retail tag with subtle border
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x, y, TAG_CELL_W, TAG_CELL_H);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, TAG_CELL_W - 2, TAG_CELL_H - 2);

    // Red bold price on left
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`₹${product.price}`, x + 8, y + TAG_CELL_H / 2);

    // Brand name on right
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(product.brand.slice(0, 8), x + TAG_CELL_W - 8, y + TAG_CELL_H / 2);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  cachedPriceTagAtlas = texture;
  return texture;
}

export function createAtlasStandardMaterial(
  map: THREE.Texture,
  options: { roughness?: number; metalness?: number; side?: THREE.Side } = {}
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map,
    roughness: options.roughness ?? 0.28,
    metalness: options.metalness ?? 0.08,
    side: options.side ?? THREE.FrontSide,
  });

  mat.customProgramCacheKey = () => 'atlas-uv-rect-v1';
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        'void main() {',
        'attribute vec4 aUvRect;\nvoid main() {'
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
#ifdef USE_MAP
  vMapUv = vMapUv * aUvRect.zw + aUvRect.xy;
#endif`
      );
  };

  return mat;
}

export function disposeProductAtlases() {
  if (cachedArtworkAtlas) {
    cachedArtworkAtlas.dispose();
    cachedArtworkAtlas = null;
  }
  if (cachedPriceTagAtlas) {
    cachedPriceTagAtlas.dispose();
    cachedPriceTagAtlas = null;
  }
}
