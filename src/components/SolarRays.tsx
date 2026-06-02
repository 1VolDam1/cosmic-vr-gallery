import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function SolarRays() {
  const groupRef = useRef<THREE.Group>(null!);

  const rayCount = 12;
  const rays = useMemo(() => {
    return Array.from({ length: rayCount }, (_, i) => ({
      angle: (i / rayCount) * Math.PI * 2,
      length: 15 + Math.random() * 10,
      width: 0.3 + Math.random() * 0.5,
      speed: 0.5 + Math.random() * 0.5,
      offset: Math.random() * Math.PI * 2,
    }));
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.02;
      groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {rays.map((ray, i) => (
        <mesh key={i} rotation={[Math.PI / 2, ray.angle, 0]}>
          <coneGeometry args={[ray.width, ray.length, 8, 1, true]} />
          <meshBasicMaterial
            color="#ffaa44"
            transparent
            opacity={0.08}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Volumetric glow layers */}
      {[1, 2, 3].map((layer) => (
        <mesh key={`glow-${layer}`}>
          <sphereGeometry args={[4 + layer * 2, 32, 32]} />
          <meshBasicMaterial
            color={layer === 1 ? '#ffdd44' : layer === 2 ? '#ffaa44' : '#ff6622'}
            transparent
            opacity={0.04 / layer}
            side={THREE.BackSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
