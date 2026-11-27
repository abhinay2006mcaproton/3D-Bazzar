import React from 'react';
import { Text } from '@react-three/drei';

export const OutdoorMallPlaza: React.FC = () => {
  return (
    <group position={[0, 0, 18]}>
      {/* ========================================================
          OUTDOOR ASPHALT DRIVEWAY & PEDESTRIAN PAVEMENT
          ======================================================== */}
      {/* Exterior Roadway / Driveway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[36, 14]} />
        <meshStandardMaterial color="#090d16" roughness={0.9} />
      </mesh>

      {/* Road White Lane Markings */}
      {[-10, -5, 0, 5, 10].map((x, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, 3]}>
          <planeGeometry args={[2.5, 0.18]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}

      {/* Paved Pedestrian Promenade Sidewalk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, -3.5]}>
        <planeGeometry args={[34, 7]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      {/* Curbside Granite Edge */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[34, 0.16, 0.25]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>

      {/* ========================================================
          GRAND MALL EXTERIOR GLASS & STEEL FACADE
          ======================================================== */}
      {/* Multi-story Exterior Glass Curtain Wall */}
      <mesh position={[0, 11, -7]}>
        <planeGeometry args={[34, 22]} />
        <meshPhysicalMaterial
          color="#0284c7"
          metalness={0.9}
          roughness={0.1}
          transmission={0.4}
          reflectivity={0.9}
        />
      </mesh>

      {/* Huge Glowing Rooftop Brand Lettering */}
      <group position={[0, 20.5, -6.8]}>
        <mesh>
          <boxGeometry args={[16, 2.2, 0.3]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} />
        </mesh>
        <Text
          position={[0, 0.1, 0.2]}
          fontSize={1.1}
          color="#38bdf8"
          fontWeight="black"
          anchorX="center"
          anchorY="middle"
        >
          BAZAAR MEGA MART
        </Text>
      </group>

      {/* Modern Stainless Entrance Canopy / Awning Overhang */}
      <mesh position={[0, 4.6, -5]} rotation={[0.08, 0, 0]}>
        <boxGeometry args={[14, 0.35, 4.5]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Canopy Downlight Spotlights illuminating the arrival sidewalk */}
      {[-4, 0, 4].map((x, i) => (
        <group key={i} position={[x, 4.4, -5]}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.2, 0.05, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight color="#ffffff" intensity={1.8} distance={7} />
        </group>
      ))}

      {/* Exterior Street Lamps along the sidewalk */}
      {[-8, 8].map((x, i) => (
        <group key={i} position={[x, 0, -1]}>
          <mesh position={[0, 2.2, 0]}>
            <cylinderGeometry args={[0.08, 0.1, 4.4, 8]} />
            <meshStandardMaterial color="#0f172a" metalness={0.8} />
          </mesh>
          <mesh position={[0, 4.4, 0]}>
            <sphereGeometry args={[0.25, 12, 12]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <pointLight position={[0, 4.4, 0]} intensity={1.5} distance={8} color="#fef08a" />
        </group>
      ))}

      {/* Trolley Bay Pickup Shelter on the Sidewalk */}
      <group position={[-6.5, 0, -3.5]}>
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[3.2, 2.4, 1.4]} />
          <meshStandardMaterial color="#0284c7" wireframe />
        </mesh>
        <Text
          position={[0, 2.2, 0.72]}
          fontSize={0.2}
          color="#38bdf8"
          fontWeight="bold"
        >
          TROLLEY RETURN & PICKUP
        </Text>
      </group>

      {/* Welcome Banner Flagpoles */}
      {[-12, 12].map((x, i) => (
        <group key={i} position={[x, 0, -2]}>
          <mesh position={[0, 3.5, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 7, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
          <mesh position={[0.6, 6, 0]}>
            <planeGeometry args={[1.2, 1.8]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
        </group>
      ))}
    </group>
  );
};
