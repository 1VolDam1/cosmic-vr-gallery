import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SolarRays } from './SolarRays';

export function Sun() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.Mesh>(null!);
  const coronaRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.05;
    }
    if (glowRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.05;
      glowRef.current.scale.setScalar(pulse);
    }
    if (coronaRef.current) {
      const coronaPulse = 1 + Math.sin(state.clock.elapsedTime * 2 + 1) * 0.08;
      coronaRef.current.scale.setScalar(coronaPulse);
    }
  });

  return (
    <group>
      {/* Core sun with detailed surface */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          color="#ffdd33"
          emissive="#ff6600"
          emissiveIntensity={3}
          toneMapped={false}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Hot inner corona */}
      <mesh ref={coronaRef} scale={1.3}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshBasicMaterial
          color="#ff4400"
          transparent
          opacity={0.4}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Middle glow layer */}
      <mesh scale={1.6}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#ffaa44"
          transparent
          opacity={0.2}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Outer glow */}
      <mesh ref={glowRef} scale={2.2}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#ff6622"
          transparent
          opacity={0.08}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Solar rays */}
      <SolarRays />

      {/* Bright point light */}
      <pointLight
        color="#ffdd33"
        intensity={5}
        distance={150}
        decay={1.5}
      />
      
      {/* Warm ambient fill */}
      <ambientLight color="#443366" intensity={0.4} />
    </group>
  );
}
