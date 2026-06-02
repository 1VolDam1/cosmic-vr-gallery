import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AsteroidFieldProps {
  count?: number;
  innerRadius?: number;
  outerRadius?: number;
  spread?: number;
}

export function AsteroidField({
  count = 200,
  innerRadius = 15,
  outerRadius = 25,
  spread = 3,
}: AsteroidFieldProps) {
  const groupRef = useRef<THREE.Group>(null!);

  const asteroids = useMemo(() => {
    const arr: {
      position: [number, number, number];
      scale: number;
      rotation: [number, number, number];
      rotSpeed: [number, number, number];
    }[] = [];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
      const y = (Math.random() - 0.5) * spread;

      arr.push({
        position: [
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * radius,
        ],
        scale: 0.1 + Math.random() * 0.4,
        rotation: [
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
        ],
        rotSpeed: [
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 2,
        ],
      });
    }

    return arr;
  }, [count, innerRadius, outerRadius, spread]);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      {asteroids.map((a, i) => (
        <mesh key={i} position={a.position} scale={a.scale} rotation={a.rotation}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={`hsl(${20 + Math.random() * 30}, ${30 + Math.random() * 20}%, ${30 + Math.random() * 25}%)`}
            roughness={0.9}
            metalness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}
