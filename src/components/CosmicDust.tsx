import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function CosmicDust({ count = 2000, radius = 100 }: { count?: number; radius?: number }) {
  const pointsRef = useRef<THREE.Points>(null!);

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Распределяем частицы в сферическом объёме
      const r = radius * Math.cbrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = r * Math.cos(phi);

      sizes[i] = Math.random() * 0.5 + 0.1;

      // Тёплые и холодные оттенки
      const colorType = Math.random();
      if (colorType < 0.3) {
        // Тёплые (оранжевые)
        colors[i3] = 1.0;
        colors[i3 + 1] = 0.7 + Math.random() * 0.3;
        colors[i3 + 2] = 0.4 + Math.random() * 0.3;
      } else if (colorType < 0.6) {
        // Холодные (синие)
        colors[i3] = 0.4 + Math.random() * 0.3;
        colors[i3 + 1] = 0.6 + Math.random() * 0.4;
        colors[i3 + 2] = 1.0;
      } else {
        // Нейтральные (белые)
        const c = 0.7 + Math.random() * 0.3;
        colors[i3] = c;
        colors[i3 + 1] = c;
        colors[i3 + 2] = c;
      }
    }

    return { positions, sizes, colors };
  }, [count, radius]);

  useFrame((_state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.005;
      pointsRef.current.rotation.z += delta * 0.002;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[particles.positions, 3]}
          count={count}
        />
        <bufferAttribute
          attach="attributes-size"
          args={[particles.sizes, 1]}
          count={count}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[particles.colors, 3]}
          count={count}
        />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        size={0.8}
        sizeAttenuation
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}
