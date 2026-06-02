import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface MoonProps {
  orbitRadius?: number;
  orbitSpeed?: number;
  size?: number;
}

export function Moon({ orbitRadius = 2.3, orbitSpeed = 1.6, size = 0.14 }: MoonProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const moonRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime * orbitSpeed;
    if (groupRef.current) {
      groupRef.current.position.set(
        Math.cos(t) * orbitRadius,
        Math.sin(t * 1.4) * 0.2,
        Math.sin(t) * orbitRadius
      );
    }
    if (moonRef.current) {
      moonRef.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={moonRef}>
        <sphereGeometry args={[size, 24, 24]} />
        <meshStandardMaterial color="#d7dbe6" emissive="#708090" emissiveIntensity={0.2} roughness={0.9} metalness={0.1} />
      </mesh>
      <pointLight color="#d7dbe6" intensity={0.25} distance={8} />
    </group>
  );
}