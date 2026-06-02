import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Nebula() {
  const groupRef = useRef<THREE.Group>(null!);

  const clouds = useMemo(() => {
    const arr: {
      position: [number, number, number];
      scale: [number, number, number];
      color: string;
      opacity: number;
    }[] = [];

    const colors = ['#1a0533', '#0a1a4a', '#1a0a3a', '#0a2a3a', '#2a0a1a'];

    for (let i = 0; i < 12; i++) {
      arr.push({
        position: [
          (Math.random() - 0.5) * 150,
          (Math.random() - 0.5) * 60,
          -50 - Math.random() * 100,
        ],
        scale: [
          30 + Math.random() * 60,
          10 + Math.random() * 30,
          5 + Math.random() * 15,
        ],
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: 0.1 + Math.random() * 0.15,
      });
    }

    return arr;
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.005;
    }
  });

  return (
    <group ref={groupRef}>
      {clouds.map((cloud, i) => (
        <mesh key={i} position={cloud.position} scale={cloud.scale}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial
            color={cloud.color}
            transparent
            opacity={cloud.opacity}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
