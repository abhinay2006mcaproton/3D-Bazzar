import React, { useState, useEffect } from 'react';
import { STORE_COLLIDERS } from '../../utils/collision';

export const DevCollisionOverlay: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F4') {
        e.preventDefault();
        setVisible((v) => !v);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!visible) return null;

  return (
    <group position={[0, 0.04, 0]}>
      {STORE_COLLIDERS.map((box) => (
        <group
          key={box.id}
          position={[box.cx, 0, box.cz]}
          rotation={[0, box.rotation, 0]}
        >
          {/* 2D Floor Collider Footprint Wireframe */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[box.halfW * 2, box.halfD * 2]} />
            <meshBasicMaterial
              color={box.type === 'rack' ? '#ef4444' : box.type === 'wall' ? '#3b82f6' : '#eab308'}
              wireframe
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[box.halfW * 2, box.halfD * 2]} />
            <meshBasicMaterial
              color={box.type === 'rack' ? '#ef4444' : box.type === 'wall' ? '#3b82f6' : '#eab308'}
              transparent
              opacity={0.25}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};
