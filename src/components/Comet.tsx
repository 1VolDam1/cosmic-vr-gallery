import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Comet() {
  const groupRef = useRef<THREE.Group>(null!);
  const tailRef = useRef<THREE.Points>(null!);

  const tailParticles = useMemo(() => {
    const count = 150;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const t = i / count;
      positions[i * 3] = -t * 15;
      positions[i * 3 + 1] = (Math.random() - 0.5) * t * 3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * t * 3;
      sizes[i] = (1 - t) * 2;
      
      const gradient = t;
      colors[i * 3] = 0.5 + gradient * 0.5;
      colors[i * 3 + 1] = 0.8 + gradient * 0.2;
      colors[i * 3 + 2] = 1.0;
    }

    return { positions, sizes, colors, count };
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.08;
    const radius = 70;
    
    if (groupRef.current) {
      groupRef.current.position.set(
        Math.cos(t) * radius,
        Math.sin(t * 0.3) * 15,
        Math.sin(t) * radius
      );
      groupRef.current.lookAt(0, 0, 0);
    }

    if (tailRef.current) {
      tailRef.current.rotation.y = Math.PI;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Comet nucleus */}
      <mesh>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial
          color="#aaddff"
          emissive="#66aaff"
          emissiveIntensity={1}
          toneMapped={false}
        />
      </mesh>

      {/* Coma glow */}
      <mesh scale={2}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshBasicMaterial
          color="#88ccff"
          transparent
          opacity={0.4}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Tail */}
      <points ref={tailRef} rotation={[0, Math.PI, 0]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[tailParticles.positions, 3]}
            count={tailParticles.count}
          />
          <bufferAttribute
            attach="attributes-size"
            args={[tailParticles.sizes, 1]}
            count={tailParticles.count}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[tailParticles.colors, 3]}
            count={tailParticles.count}
          />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={1}
          sizeAttenuation
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Point light from comet */}
      <pointLight color="#66aaff" intensity={0.5} distance={20} />
    </group>
  );
}
