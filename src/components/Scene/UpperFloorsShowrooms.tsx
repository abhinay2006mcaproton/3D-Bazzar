import React from 'react';
import { Text } from '@react-three/drei';

export const UpperFloorsShowrooms: React.FC = () => {
  return (
    <group>
      {/* ========================================================
          FLOOR 1: FASHION & APPAREL (Elevation: Y = 6.0)
          ======================================================== */}
      <group position={[0, 6, 0]}>
        {/* Overhead Department Header Signboard */}
        <group position={[0, 4.0, 4.0]}>
          <mesh>
            <boxGeometry args={[10.5, 0.7, 0.15]} />
            <meshStandardMaterial color="#831843" roughness={0.3} metalness={0.7} />
          </mesh>
          <Text
            position={[0, 0.08, 0.09]}
            fontSize={0.24}
            color="#fbcfe8"
            anchorX="center"
            anchorY="middle"
            fontWeight="black"
          >
            FASHION & APPAREL SHOWROOM
          </Text>
          <Text
            position={[0, -0.16, 0.09]}
            fontSize={0.13}
            color="#fdf2f8"
            anchorX="center"
            anchorY="middle"
          >
            SAREES • ETHNIC KURTAS • FORMAL SHIRTS • DENIMS • FOOTWEAR
          </Text>
        </group>

        {/* Fashion Clothing Racks Left (Women's Sarees & Kurtis) */}
        {[-10, -6].map((x, i) => (
          <group key={`fashion-left-${i}`} position={[x, 0, 4.5]}>
            {/* Chrome Garment Rack Frame */}
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[3.2, 0.04, 0.04]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.1} />
            </mesh>
            <mesh position={[-1.5, 0.45, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.9, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
            </mesh>
            <mesh position={[1.5, 0.45, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.9, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
            </mesh>
            {/* Hanging Clothes / Saree Fabrics */}
            {[-1.2, -0.7, -0.2, 0.3, 0.8, 1.2].map((cx, ci) => (
              <mesh key={ci} position={[cx, 0.45, 0]}>
                <boxGeometry args={[0.15, 0.75, 0.45]} />
                <meshStandardMaterial
                  color={ci % 3 === 0 ? '#db2777' : ci % 3 === 1 ? '#e11d48' : '#7c3aed'}
                  roughness={0.8}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Fashion Clothing Racks Right (Men's Formals & Casuals) */}
        {[6, 10].map((x, i) => (
          <group key={`fashion-right-${i}`} position={[x, 0, 4.5]}>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[3.2, 0.04, 0.04]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.1} />
            </mesh>
            <mesh position={[-1.5, 0.45, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.9, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
            </mesh>
            <mesh position={[1.5, 0.45, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.9, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
            </mesh>
            {/* Hanging Shirts & Jackets */}
            {[-1.2, -0.7, -0.2, 0.3, 0.8, 1.2].map((cx, ci) => (
              <mesh key={ci} position={[cx, 0.45, 0]}>
                <boxGeometry args={[0.15, 0.75, 0.45]} />
                <meshStandardMaterial
                  color={ci % 3 === 0 ? '#0284c7' : ci % 3 === 1 ? '#0f172a' : '#15803d'}
                  roughness={0.7}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Mannequin Fashion Pedestals */}
        {[-4, 4].map((mx) => (
          <group key={`mannequin-${mx}`} position={[mx, 0, 1.0]}>
            {/* White Display Platform */}
            <mesh position={[0, 0.15, 0]}>
              <cylinderGeometry args={[0.6, 0.65, 0.3, 16]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.2} />
            </mesh>
            {/* Mannequin Torso */}
            <mesh position={[0, 0.9, 0]}>
              <cylinderGeometry args={[0.16, 0.2, 0.7, 12]} />
              <meshStandardMaterial color={mx < 0 ? '#ec4899' : '#0284c7'} roughness={0.5} />
            </mesh>
            {/* Mannequin Head */}
            <mesh position={[0, 1.35, 0]}>
              <sphereGeometry args={[0.11, 14, 14]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
            </mesh>
          </group>
        ))}

        {/* Central Footwear Island */}
        <group position={[0, 0, 7.5]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[4.5, 0.8, 1.6]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <Text
            position={[0, 0.4, 0.82]}
            fontSize={0.18}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            fontWeight="bold"
          >
            PREMIUM FOOTWEAR & LEATHER BAGS
          </Text>
        </group>
      </group>

      {/* ========================================================
          FLOOR 2: KIDS, TOYS & LIVING (Elevation: Y = 12.0)
          ======================================================== */}
      <group position={[0, 12, 0]}>
        {/* Overhead Department Header Signboard */}
        <group position={[0, 4.0, 4.0]}>
          <mesh>
            <boxGeometry args={[10.5, 0.7, 0.15]} />
            <meshStandardMaterial color="#92400e" roughness={0.3} metalness={0.7} />
          </mesh>
          <Text
            position={[0, 0.08, 0.09]}
            fontSize={0.24}
            color="#fef08a"
            anchorX="center"
            anchorY="middle"
            fontWeight="black"
          >
            KIDS, TOYS & HOME LIVING
          </Text>
          <Text
            position={[0, -0.16, 0.09]}
            fontSize={0.13}
            color="#fffbeb"
            anchorX="center"
            anchorY="middle"
          >
            INDIAN BOARD GAMES • LEGO BLOCKS • PLUSH TOYS • HOME FURNISHING
          </Text>
        </group>

        {/* Toy Counters Left */}
        {[-9, -5].map((tx, i) => (
          <group key={`toys-${i}`} position={[tx, 0, 4.5]}>
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[2.8, 1.0, 1.4]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.3} />
            </mesh>
            {/* Colorful Toy Boxes */}
            {[-0.8, 0, 0.8].map((bx, bi) => (
              <mesh key={bi} position={[bx, 1.2, 0]}>
                <boxGeometry args={[0.4, 0.4, 0.4]} />
                <meshStandardMaterial
                  color={bi === 0 ? '#ef4444' : bi === 1 ? '#3b82f6' : '#10b981'}
                  roughness={0.3}
                />
              </mesh>
            ))}
          </group>
        ))}

        {/* Home Living & Furnishing Right */}
        {[5, 9].map((hx, i) => (
          <group key={`living-${i}`} position={[hx, 0, 4.5]}>
            <mesh position={[0, 0.45, 0]}>
              <boxGeometry args={[3.0, 0.9, 1.6]} />
              <meshStandardMaterial color="#065f46" roughness={0.4} />
            </mesh>
            {/* Decorative Cushions */}
            {[-0.8, 0, 0.8].map((cx, ci) => (
              <mesh key={ci} position={[cx, 1.05, 0]}>
                <boxGeometry args={[0.35, 0.35, 0.25]} />
                <meshStandardMaterial
                  color={ci === 0 ? '#f59e0b' : ci === 1 ? '#d97706' : '#fbbf24'}
                  roughness={0.7}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ========================================================
          FLOOR 3: TECH & ELECTRONICS (Elevation: Y = 18.0)
          ======================================================== */}
      <group position={[0, 18, 0]}>
        {/* Overhead Department Header Signboard */}
        <group position={[0, 4.0, 4.0]}>
          <mesh>
            <boxGeometry args={[10.5, 0.7, 0.15]} />
            <meshStandardMaterial color="#0c4a6e" roughness={0.3} metalness={0.8} />
          </mesh>
          <Text
            position={[0, 0.08, 0.09]}
            fontSize={0.24}
            color="#38bdf8"
            anchorX="center"
            anchorY="middle"
            fontWeight="black"
          >
            TECH & HOME ELECTRONICS
          </Text>
          <Text
            position={[0, -0.16, 0.09]}
            fontSize={0.13}
            color="#f0f9ff"
            anchorX="center"
            anchorY="middle"
          >
            5G SMARTPHONES • GAMING LAPTOPS • 4K OLED SMART TVS • AUDIO
          </Text>
        </group>

        {/* Modern Smartphone & Laptop Showcase Tables */}
        {[-7, 0, 7].map((tx, ti) => (
          <group key={`tech-table-${ti}`} position={[tx, 0, 5.0]}>
            {/* White High-Gloss Table */}
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[4.2, 1.0, 1.6]} />
              <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Glowing Tech Top Plate */}
            <mesh position={[0, 1.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[4.0, 1.4]} />
              <meshStandardMaterial
                color="#0284c7"
                emissive="#0369a1"
                emissiveIntensity={0.4}
              />
            </mesh>
            {/* Laptop / Tablet Devices */}
            {[-1.2, -0.4, 0.4, 1.2].map((lx, li) => (
              <group key={li} position={[lx, 1.05, 0]}>
                <mesh>
                  <boxGeometry args={[0.34, 0.02, 0.24]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.12, -0.11]} rotation={[0.3, 0, 0]}>
                  <boxGeometry args={[0.34, 0.22, 0.02]} />
                  <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.6} />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* Back Wall 4K OLED Smart TV Displays */}
        {[-9, 0, 9].map((tvx, tvi) => (
          <group key={`tv-${tvi}`} position={[tvx, 2.5, 10.8]}>
            <mesh>
              <boxGeometry args={[4.2, 2.4, 0.1]} />
              <meshStandardMaterial color="#020617" roughness={0.3} />
            </mesh>
            {/* Glowing Screen */}
            <mesh position={[0, 0, 0.06]}>
              <planeGeometry args={[4.0, 2.2]} />
              <meshBasicMaterial color={tvi === 0 ? '#38bdf8' : tvi === 1 ? '#f43f5e' : '#10b981'} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
