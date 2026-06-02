import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PlanetAtmosphereProps {
  color: string;
  size: number;
  intensity?: number;
  hasClouds?: boolean;
}

export function PlanetAtmosphere({ color, size, intensity = 0.3, hasClouds = false }: PlanetAtmosphereProps) {
  const atmosphereRef = useRef<THREE.Mesh>(null!);
  const cloudsRef = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    if (atmosphereRef.current) {
      // Пульсация атмосферы
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.02;
      atmosphereRef.current.scale.setScalar(pulse);
    }
    if (cloudsRef.current) {
      // Медленное вращение облаков
      cloudsRef.current.rotation.y += delta * 0.05;
    }
  });

  return (
    <>
      {/* Атмосферное свечение */}
      <mesh ref={atmosphereRef} scale={size * 1.15}>
        <sphereGeometry args={[1, 32, 32]} />
        <shaderMaterial
          transparent
          opacity={intensity}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          uniforms={{
            color: { value: new THREE.Color(color) },
            glowStrength: { value: intensity },
          }}
          vertexShader={`
            varying vec3 vNormal;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            varying vec3 vNormal;
            uniform vec3 color;
            uniform float glowStrength;
            void main() {
              float intensity = pow(0.6 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
              gl_FragColor = vec4(color, intensity * glowStrength);
            }
          `}
        />
      </mesh>

      {/* Облака для Земли и Венеры */}
      {hasClouds && (
        <mesh ref={cloudsRef} scale={size * 1.08}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshStandardMaterial
            color="#ffffff"
            transparent
            opacity={0.15}
            side={THREE.DoubleSide}
            blending={THREE.NormalBlending}
          />
        </mesh>
      )}
    </>
  );
}
