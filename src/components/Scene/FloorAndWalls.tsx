import React from 'react';
import * as THREE from 'three';
import { Text, MeshReflectorMaterial } from '@react-three/drei';
import { MALL_FLOORS } from '../../data/floors';
import { useThemeStore } from '../../store/themeStore';
import { usePerfStore } from '../../store/perfStore';

// Commercial polished supermarket porcelain terrazzo tile texture
function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Polished light off-white porcelain base
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle natural terrazzo aggregate specks (deterministic PRNG)
  let seed = 42;
  for (let i = 0; i < 400; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const x = (seed / 233280) * 512;
    seed = (seed * 9301 + 49297) % 233280;
    const y = (seed / 233280) * 512;
    seed = (seed * 9301 + 49297) % 233280;
    const r = (seed / 233280) * 1.5 + 0.5;
    seed = (seed * 9301 + 49297) % 233280;
    ctx.fillStyle = (seed / 233280) > 0.5 ? '#cbd5e1' : '#e2e8f0';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Commercial grout lines
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, 256, 256);
  ctx.strokeRect(256, 0, 256, 256);
  ctx.strokeRect(0, 256, 256, 256);
  ctx.strokeRect(256, 256, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(15, 11);
  return texture;
}

const staticFloorTexture = createFloorTexture();

export const FloorAndWalls: React.FC = () => {
  const floorTexture = staticFloorTexture;
  const quality = useThemeStore((s) => s.quality);
  const reflectiveFloor = usePerfStore((s) => s.toggles.reflectiveFloor);

  return (
    <group>
      {/* 4 Multi-Story Floor Slabs (Elevations: 0, 6, 12, 18) */}
      {MALL_FLOORS.map((floor) => {
        const isGround = floor.floorNumber === 0;

        return (
          <group key={floor.floorNumber} position={[0, floor.elevation, 0]}>
            {/* ========================================================
                FLOOR SLABS (Ground Floor is solid; Upper floors have Atrium Cutout)
                ======================================================== */}
            {isGround ? (
              // Solid Ground Floor Slab: High = Reflector (256px), Medium = Glossy tile, Low = Matte tile
              quality === 'high' && reflectiveFloor ? (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
                  <planeGeometry args={[30, 22]} />
                  <MeshReflectorMaterial
                    blur={[200, 80]}
                    resolution={256}
                    mirror={0.22}
                    mixBlur={1.0}
                    mixStrength={1.1}
                    roughness={0.16}
                    depthScale={1.0}
                    minDepthThreshold={0.4}
                    maxDepthThreshold={1.4}
                    color="#f8fafc"
                    metalness={0.06}
                  />
                </mesh>
              ) : (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow={quality === 'high'}>
                  <planeGeometry args={[30, 22]} />
                  <meshStandardMaterial
                    map={floorTexture}
                    roughness={quality === 'medium' ? 0.14 : 0.35}
                    metalness={quality === 'medium' ? 0.12 : 0.04}
                  />
                </mesh>
              )
            ) : (
              // Upper Floor with Open Central Atrium Void (X: -3.8 to 3.8, Z: -1.2 to -8.8)
              <group>
                {/* Front Floor Platform (Z: -1.2 to 11.0, depth: 12.2m) */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4.9]} receiveShadow>
                  <planeGeometry args={[30, 12.2]} />
                  <meshStandardMaterial map={floorTexture} roughness={0.18} metalness={0.08} />
                </mesh>

                {/* Back Floor Landing (Z: -8.8 to -11.0, depth: 2.2m) */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -9.9]} receiveShadow>
                  <planeGeometry args={[30, 2.2]} />
                  <meshStandardMaterial map={floorTexture} roughness={0.18} metalness={0.08} />
                </mesh>

                {/* Left Side Floor Wing (X: -15 to -3.8, depth: 7.6m) */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9.4, 0, -5.0]} receiveShadow>
                  <planeGeometry args={[11.2, 7.6]} />
                  <meshStandardMaterial map={floorTexture} roughness={0.18} metalness={0.08} />
                </mesh>

                {/* Right Side Floor Wing (X: 3.8 to 15, depth: 7.6m) */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9.4, 0, -5.0]} receiveShadow>
                  <planeGeometry args={[11.2, 7.6]} />
                  <meshStandardMaterial map={floorTexture} roughness={0.18} metalness={0.08} />
                </mesh>

                {/* Protective Glass Safety Balustrade around the Atrium Void */}
                {/* Left Balustrade Rail */}
                <mesh position={[-3.85, 0.5, -5.0]}>
                  <boxGeometry args={[0.06, 1.0, 7.6]} />
                  <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.35} transmission={0.9} roughness={0.1} />
                </mesh>
                <mesh position={[-3.85, 1.02, -5.0]}>
                  <cylinderGeometry args={[0.03, 0.03, 7.6, 12]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
                </mesh>

                {/* Right Balustrade Rail */}
                <mesh position={[3.85, 0.5, -5.0]}>
                  <boxGeometry args={[0.06, 1.0, 7.6]} />
                  <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.35} transmission={0.9} roughness={0.1} />
                </mesh>
                <mesh position={[3.85, 1.02, -5.0]}>
                  <cylinderGeometry args={[0.03, 0.03, 7.6, 12]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
                </mesh>
              </group>
            )}

            {/* Clean Commercial Off-White Acoustic Ceiling */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.8, 0]}>
              <planeGeometry args={[30, 22]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
            </mesh>

            {/* Back Wall */}
            <mesh position={[0, 2.4, -11]}>
              <planeGeometry args={[30, 4.8]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
            </mesh>

            {/* Front Wall */}
            {isGround ? (
              <>
                <mesh position={[-7.5, 2.4, 11]}>
                  <planeGeometry args={[15, 4.8]} />
                  <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
                </mesh>
                <mesh position={[7.5, 2.4, 11]}>
                  <planeGeometry args={[15, 4.8]} />
                  <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
                </mesh>
              </>
            ) : (
              <mesh position={[0, 2.4, 11]}>
                <planeGeometry args={[30, 4.8]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
              </mesh>
            )}

            {/* Left Wall */}
            <mesh rotation={[0, Math.PI / 2, 0]} position={[-15, 2.4, 0]}>
              <planeGeometry args={[22, 4.8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.7} />
            </mesh>

            {/* Right Wall */}
            <mesh rotation={[0, -Math.PI / 2, 0]} position={[15, 2.4, 0]}>
              <planeGeometry args={[22, 4.8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.7} />
            </mesh>

            {/* Supermarket Modular 60x60 LED Troffer Ceiling Panels */}
            {[-10, -5, 0, 5, 10].map((x) =>
              [-7, -2, 3, 8].map((z) => (
                <group key={`${x}-${z}`} position={[x, 4.78, z]}>
                  <mesh>
                    <boxGeometry args={[1.2, 0.04, 1.2]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.3} />
                  </mesh>
                  {/* Glowing Emissive LED Troffer Face */}
                  <mesh position={[0, -0.02, 0]}>
                    <planeGeometry args={[1.1, 1.1]} />
                    <meshStandardMaterial
                      color="#ffffff"
                      emissive="#ffffff"
                      emissiveIntensity={1.4}
                      roughness={0.1}
                    />
                  </mesh>
                </group>
              ))
            )}

            {/* Mall Concrete Structural Columns */}
            {[-7.5, 7.5].map((px) =>
              [-5, 5].map((pz) => (
                <group key={`col-${px}-${pz}`} position={[px, 2.4, pz]}>
                  <mesh>
                    <boxGeometry args={[0.8, 4.8, 0.8]} />
                    <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
                  </mesh>
                  <mesh position={[0, -2.1, 0]}>
                    <boxGeometry args={[0.84, 0.6, 0.84]} />
                    <meshStandardMaterial color="#ca8a04" roughness={0.4} />
                  </mesh>
                </group>
              ))
            )}
          </group>
        );
      })}

      {/* Ground Floor Billing Counters near entrance (EXIT SIDE) */}
      <group position={[-11, 0, 10.5]}>
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[3.2, 1.2, 1.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.25, 0.1]}>
          <boxGeometry args={[0.4, 0.35, 0.06]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <Text
          position={[0, 2.0, 0]}
          fontSize={0.2}
          color="#16a34a"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          EXPRESS CHECKOUT COUNTER
        </Text>
      </group>
    </group>
  );
};
