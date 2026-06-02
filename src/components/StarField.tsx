import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function StarField() {
  const mesh = useRef<THREE.Points>(null!);

  const stars = useMemo(() => {
    const positions = new Float32Array(3000 * 3);
    const colors = new Float32Array(3000 * 3);
    const sizes = new Float32Array(3000);

    for (let i = 0; i < 3000; i++) {
      const i3 = i * 3;
      const radius = 50 + Math.random() * 200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);

      const colorChoice = Math.random();
      if (colorChoice < 0.3) {
        colors[i3] = 0.8 + Math.random() * 0.2;
        colors[i3 + 1] = 0.8 + Math.random() * 0.2;
        colors[i3 + 2] = 1.0;
      } else if (colorChoice < 0.5) {
        colors[i3] = 1.0;
        colors[i3 + 1] = 0.8 + Math.random() * 0.2;
        colors[i3 + 2] = 0.6 + Math.random() * 0.2;
      } else {
        colors[i3] = 0.9 + Math.random() * 0.1;
        colors[i3 + 1] = 0.9 + Math.random() * 0.1;
        colors[i3 + 2] = 0.9 + Math.random() * 0.1;
      }

      sizes[i] = Math.random() * 1.5 + 0.3;
    }

    return { positions, colors, sizes };
  }, []);

  useFrame((_state, delta) => {
    if (mesh.current) {
      mesh.current.rotation.y += delta * 0.01;
    }
  });

  const positionAttr = new THREE.BufferAttribute(stars.positions, 3);
  const colorAttr = new THREE.BufferAttribute(stars.colors, 3);

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positionAttr.array, 3]}
          count={3000}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colorAttr.array, 3]}
          count={3000}
        />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        size={1.5}
        sizeAttenuation
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}
