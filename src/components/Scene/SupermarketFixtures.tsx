import React from 'react';
import { Text } from '@react-three/drei';
import { ProductMesh } from './ProductMesh';
import { productsMap } from '../../store/cartStore';

export const SupermarketFixtures: React.FC = () => {
  const dairyProds = ['prod_16', 'prod_17', 'prod_18', 'prod_19', 'prod_45', 'prod_46'];
  const produceProds = ['prod_28', 'prod_29', 'prod_30', 'prod_31', 'prod_32', 'prod_53', 'prod_54'];

  return (
    <group>
      {/* ========================================================
          1. CHILLED GLASS-DOOR FREEZERS (DAIRY & FROZEN SECTION)
          Location: Aisle 6 back perimeter wall [-10, 0, -9.2]
          ======================================================== */}
      <group position={[-10.2, 0, -9.2]}>
        {/* Contact Shadow */}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.4, 1.4]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.3} />
        </mesh>

        {/* Commercial White Insulated Outer Cabinet */}
        <mesh position={[0, 1.4, 0]}>
          <boxGeometry args={[4.2, 2.8, 1.1]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.2} />
        </mesh>

        {/* Chilled Interior Cavity */}
        <mesh position={[0, 1.35, 0.05]}>
          <boxGeometry args={[4.0, 2.3, 0.95]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>

        {/* Cool Blue Interior LED Strip Glow */}
        <pointLight position={[0, 2.3, 0.3]} intensity={1.8} color="#38bdf8" distance={4} />

        {/* Top Illuminated Brand Canopy */}
        <group position={[0, 2.65, 0.56]}>
          <mesh>
            <boxGeometry args={[4.2, 0.32, 0.04]} />
            <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.6} />
          </mesh>
          <Text
            position={[0, 0, 0.025]}
            fontSize={0.16}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            fontWeight="black"
          >
            CHILLED DAIRY & FROZEN (-18°C)
          </Text>
        </group>

        {/* Chilled Products inside the freezer */}
        {[0.6, 1.2, 1.8].map((tierY, idx) => (
          <group key={`freezer-tier-${idx}`}>
            {/* Wire Shelf */}
            <mesh position={[0, tierY, 0.1]}>
              <boxGeometry args={[3.95, 0.02, 0.8]} />
              <meshStandardMaterial color="#cbd5e1" wireframe metalness={0.8} />
            </mesh>
            {/* Dairy Products on Shelf */}
            {dairyProds.map((pId, pIdx) => {
              const product = productsMap[pId];
              if (!product) return null;
              const x = -1.6 + pIdx * 0.65;
              return (
                <ProductMesh
                  key={`freezer-${pId}-${idx}`}
                  product={product}
                  position={[x, tierY + 0.015, 0.1]}
                  rotationY={0}
                  interactive={true}
                />
              );
            })}
          </group>
        ))}

        {/* Double Commercial Glass Reach-in Doors */}
        {[-1.02, 1.02].map((doorX, dIdx) => (
          <group key={`door-${dIdx}`} position={[doorX, 1.35, 0.54]}>
            {/* Glass Pane with Frost Reflection */}
            <mesh>
              <boxGeometry args={[1.96, 2.3, 0.04]} />
              <meshPhysicalMaterial
                color="#e0f2fe"
                transparent
                opacity={0.35}
                transmission={0.85}
                roughness={0.08}
                metalness={0.1}
              />
            </mesh>
            {/* Vertical Chrome Door Handle */}
            <mesh position={[dIdx === 0 ? 0.85 : -0.85, 0, 0.06]}>
              <cylinderGeometry args={[0.02, 0.02, 0.7, 12]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.1} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ========================================================
          2. PRODUCE DISPLAY CRATES & TIMBER BINS (FRUITS & VEG)
          Location: Aisle 1 [-11.8, 0, 1.5]
          ======================================================== */}
      <group position={[-11.8, 0, 1.5]}>
        {/* Soft Floor Shadow */}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.8, 2.2]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.25} />
        </mesh>

        {/* Slanted Natural Timber Table Base */}
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[3.6, 1.0, 1.8]} />
          <meshStandardMaterial color="#78350f" roughness={0.85} />
        </mesh>

        {/* Chalkboard Produce Header Sign */}
        <group position={[0, 1.8, 0]}>
          <mesh>
            <boxGeometry args={[3.4, 0.35, 0.06]} />
            <meshStandardMaterial color="#0f172a" roughness={0.9} />
          </mesh>
          <Text
            position={[0, 0, 0.035]}
            fontSize={0.15}
            color="#4ade80"
            anchorX="center"
            anchorY="middle"
            fontWeight="black"
          >
            FARM FRESH • ORGANIC HARVEST
          </Text>
        </group>

        {/* Slanted Wooden Fruit & Vegetable Display Bins */}
        <group position={[0, 0.98, 0]} rotation={[0.2, 0, 0]}>
          {produceProds.map((pId, idx) => {
            const product = productsMap[pId];
            if (!product) return null;
            const x = -1.4 + (idx % 4) * 0.9;
            const z = idx >= 4 ? 0.45 : -0.45;
            return (
              <group key={`produce-bin-${pId}`} position={[x, 0.1, z]}>
                {/* Slanted Wooden Crate Box */}
                <mesh position={[0, 0.08, 0]}>
                  <boxGeometry args={[0.78, 0.16, 0.78]} />
                  <meshStandardMaterial color="#b45309" roughness={0.9} />
                </mesh>
                {/* Produce Item Mesh inside Crate */}
                <ProductMesh
                  product={product}
                  position={[0, 0.16, 0]}
                  rotationY={idx * 0.4}
                  interactive={true}
                />
              </group>
            );
          })}
        </group>
      </group>

      {/* ========================================================
          3. BILLING COUNTER CHECKOUT BAYS & TROLLEY PARKING
          Location: Near entrance/exit [-10.5, 0, 8.5]
          ======================================================== */}
      <group position={[-10.5, 0, 8.5]}>
        {/* Soft Floor Shadow */}
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.8, 2.6]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.28} />
        </mesh>

        {/* Twin Checkout Conveyor Counters */}
        {[-1.2, 1.2].map((cx, idx) => (
          <group key={`checkout-${idx}`} position={[cx, 0, 0]}>
            {/* Modern Charcoal Desk Cabinet */}
            <mesh position={[0, 0.48, 0]}>
              <boxGeometry args={[1.4, 0.96, 2.0]} />
              <meshStandardMaterial color="#1e293b" roughness={0.4} />
            </mesh>
            {/* Black Motorized Conveyor Belt */}
            <mesh position={[0, 0.97, -0.2]}>
              <boxGeometry args={[0.9, 0.02, 1.4]} />
              <meshStandardMaterial color="#020617" roughness={0.9} />
            </mesh>
            {/* Acrylic Sneeze / Divider Guard */}
            <mesh position={[0.55, 1.35, 0]}>
              <boxGeometry args={[0.04, 0.75, 1.8]} />
              <meshPhysicalMaterial color="#ffffff" transparent opacity={0.3} transmission={0.9} roughness={0.1} />
            </mesh>
            {/* POS Monitor & Barcode Beep Scanner */}
            <group position={[0.2, 1.15, 0.6]} rotation={[0, -0.4, 0]}>
              <mesh>
                <boxGeometry args={[0.3, 0.22, 0.04]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 0, 0.025]}>
                <planeGeometry args={[0.28, 0.2]} />
                <meshStandardMaterial color="#059669" emissive="#059669" emissiveIntensity={0.5} />
              </mesh>
              <mesh position={[0, -0.15, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.12, 10]} />
                <meshStandardMaterial color="#475569" />
              </mesh>
            </group>
          </group>
        ))}

        {/* Dedicated Trolley Parking Bay Shelter with Nested Wire Carts */}
        <group position={[3.2, 0, 0]}>
          {/* Chrome Guide Rails */}
          <mesh position={[-0.45, 0.45, 0]}>
            <boxGeometry args={[0.04, 0.9, 2.2]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
          </mesh>
          <mesh position={[0.45, 0.45, 0]}>
            <boxGeometry args={[0.04, 0.9, 2.2]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
          </mesh>

          {/* Nested Chrome Shopping Carts waiting in Bay */}
          {[-0.6, 0, 0.6].map((tz, cartIdx) => (
            <group key={`bay-cart-${cartIdx}`} position={[0, 0, tz]}>
              <mesh position={[0, 0.52, 0]}>
                <boxGeometry args={[0.55, 0.4, 0.65]} />
                <meshStandardMaterial color="#cbd5e1" wireframe metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.78, 0.28]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.018, 0.018, 0.54, 8]} />
                <meshStandardMaterial color="#dc2626" roughness={0.3} />
              </mesh>
            </group>
          ))}

          {/* Signboard above trolley park */}
          <group position={[0, 1.8, 0]}>
            <mesh>
              <boxGeometry args={[1.2, 0.28, 0.04]} />
              <meshStandardMaterial color="#0284c7" />
            </mesh>
            <Text
              position={[0, 0, 0.025]}
              fontSize={0.11}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
              fontWeight="bold"
            >
              TROLLEY RETURN
            </Text>
          </group>
        </group>
      </group>
    </group>
  );
};
