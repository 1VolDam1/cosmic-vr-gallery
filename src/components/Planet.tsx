import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PlanetAtmosphere } from './PlanetAtmosphere';

interface PlanetProps {
  orbitRadius: number;
  size: number;
  color: string;
  emissiveColor: string;
  name: string;
  description: string;
  rotationSpeed: number;
  hasRings?: boolean;
  ringColor?: string;
  orbitDirection?: 1 | -1;
  spinDirection?: 1 | -1;
  orbitSpeed?: number;
  orbitPhase?: number;
  orbitYOffset?: number;
  children?: ReactNode;
  onSelect: (planet: { name: string; description: string; color: string }) => void;
  timeSpeed?: number;
}

export function Planet({
  orbitRadius,
  size,
  color,
  emissiveColor,
  name,
  description,
  rotationSpeed,
  hasRings = false,
  ringColor = '#ffcc66',
  orbitDirection = 1,
  spinDirection = 1,
  orbitSpeed = 0.15,
  orbitPhase = 0,
  orbitYOffset = 0,
  children,
  onSelect,
  timeSpeed = 1,
}: PlanetProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const groupRef = useRef<THREE.Group>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHover] = useState(false);
  const [active, setActive] = useState(false);

  useFrame((state, delta) => {
    const speed = orbitSpeed * orbitDirection * timeSpeed;
    const angle = state.clock.elapsedTime * speed + orbitPhase;

    if (meshRef.current) {
      meshRef.current.rotation.y += delta * rotationSpeed * spinDirection * timeSpeed;
    }
    
    if (groupRef.current) {
      groupRef.current.position.set(
        Math.cos(angle) * orbitRadius,
        orbitYOffset + Math.sin(state.clock.elapsedTime * 0.3 + orbitPhase) * 0.15,
        Math.sin(angle) * orbitRadius
      );
    }
    
    if (ringRef.current && active) {
      ringRef.current.rotation.z += delta * 2;
    }
  });

  const handleClick = () => {
    setActive(!active);
    onSelect({ name, description, color });
  };

  const scale = hovered ? size * 1.15 : size;

  return (
    <group ref={groupRef} userData={{ planetName: name }}>
      <mesh
        ref={meshRef}
        scale={scale}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
        onClick={handleClick}
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={emissiveColor}
          emissiveIntensity={hovered ? 0.6 : 0.2}
          metalness={0.3}
          roughness={0.6}
        />
      </mesh>

      {hasRings && (
        <mesh rotation={[Math.PI * 0.4, 0, 0]}>
          <ringGeometry args={[1.3, 2, 64]} />
          <meshStandardMaterial
            color={ringColor}
            emissive={ringColor}
            emissiveIntensity={0.3}
            side={THREE.DoubleSide}
            transparent
            opacity={0.7}
          />
        </mesh>
      )}

      {/* Planet atmosphere */}
      {(name === 'Земля' || name === 'Венера' || name === 'Марс' || name === 'Юпитер' || name === 'Сатурн' || name === 'Уран' || name === 'Нептун') && (
        <PlanetAtmosphere
          color={name === 'Земля' ? '#4488ff' : name === 'Венера' ? '#ffcc88' : name === 'Марс' ? '#ff6644' : name === 'Юпитер' ? '#d4a06a' : name === 'Сатурн' ? '#e0c878' : name === 'Уран' ? '#88ddff' : '#4488ff'}
          size={scale}
          intensity={name === 'Земля' ? 0.4 : name === 'Венера' ? 0.5 : name === 'Марс' ? 0.2 : 0.25}
          hasClouds={name === 'Земля' || name === 'Венера'}
        />
      )}

      {/* Selection indicator */}
      {active && (
        <mesh ref={ringRef}>
          <torusGeometry args={[1.5, 0.02, 16, 64]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={1}
            transparent
            opacity={0.8}
          />
        </mesh>
      )}

      {children}
    </group>
  );
}
