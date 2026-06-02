import type { ReactNode } from 'react';
import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PlanetAtmosphere } from './PlanetAtmosphere';

interface EnhancedPlanetProps {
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

export function EnhancedPlanet({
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
}: EnhancedPlanetProps) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const groupRef = useRef<THREE.Group>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);
  const cloudRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHover] = useState(false);
  const [active, setActive] = useState(false);

  // Создаём детализированную сферу с шумом для поверхности
  const geometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 64, 64);
    const positions = geo.attributes.position.array as Float32Array;
    
    // Добавляем небольшой шум для рельефа
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      const z = positions[i + 2];
      
      // Простой псевдо-шум на основе координат
      const noise = Math.sin(x * 10) * Math.cos(y * 10) * Math.sin(z * 10) * 0.02;
      const s = 1 + noise;
      
      positions[i] = x * s;
      positions[i + 1] = y * s;
      positions[i + 2] = z * s;
    }
    
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((state, delta) => {
    const speed = orbitSpeed * orbitDirection * timeSpeed;
    const angle = state.clock.elapsedTime * speed + orbitPhase;

    if (meshRef.current) {
      meshRef.current.rotation.y += delta * rotationSpeed * spinDirection * timeSpeed;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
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
    
    if (cloudRef.current) {
      cloudRef.current.rotation.y += delta * 0.1 * timeSpeed;
    }
  });

  const handleClick = () => {
    setActive(!active);
    onSelect({ name, description, color });
  };

  const scale = hovered ? size * 1.15 : size;

  // Определяем тип планеты для визуальных эффектов
  const isGasGiant = ['Юпитер', 'Сатурн', 'Уран', 'Нептун'].includes(name);

  return (
    <group ref={groupRef} userData={{ planetName: name }}>
      {/* Основная планета */}
      <mesh
        ref={meshRef}
        scale={scale}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
        onClick={handleClick}
      >
        <primitive object={geometry} />
        <meshStandardMaterial
          color={color}
          emissive={emissiveColor}
          emissiveIntensity={hovered ? 0.8 : 0.3}
          metalness={isGasGiant ? 0.1 : 0.4}
          roughness={isGasGiant ? 0.8 : 0.5}
          bumpScale={0.02}
        />
      </mesh>

      {/* Полярные шапки для газовых гигантов */}
      {isGasGiant && (
        <>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.95 * scale, 0]}>
            <sphereGeometry args={[0.3, 32, 32]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#aaccff"
              emissiveIntensity={0.3}
              transparent
              opacity={0.6}
            />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 2]} position={[0, -0.95 * scale, 0]}>
            <sphereGeometry args={[0.3, 32, 32]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#aaccff"
              emissiveIntensity={0.3}
              transparent
              opacity={0.6}
            />
          </mesh>
        </>
      )}

      {/* Облачный слой для Земли и Венеры */}
      {(name === 'Земля' || name === 'Венера') && (
        <mesh ref={cloudRef} scale={scale * 1.03}>
          <sphereGeometry args={[1, 48, 48]} />
          <meshStandardMaterial
            color={name === 'Земля' ? '#ffffff' : '#ffddaa'}
            transparent
            opacity={name === 'Земля' ? 0.3 : 0.5}
            side={THREE.DoubleSide}
            blending={THREE.NormalBlending}
          />
        </mesh>
      )}

      {/* Большое красное пятно для Юпитера */}
      {name === 'Юпитер' && (
        <mesh position={[0.3, 0, 0.9]} scale={0.15}>
          <sphereGeometry args={[0.4, 16, 16]} />
          <meshStandardMaterial
            color="#cc4422"
            emissive="#ff6644"
            emissiveIntensity={0.5}
          />
        </mesh>
      )}

      {/* Кольца */}
      {hasRings && (
        <mesh ref={ringRef} rotation={[Math.PI * 0.4, 0, 0]}>
          <ringGeometry args={[1.3, 2.2, 128]} />
          <meshStandardMaterial
            color={ringColor}
            emissive={ringColor}
            emissiveIntensity={0.4}
            side={THREE.DoubleSide}
            transparent
            opacity={0.75}
          />
        </mesh>
      )}

      {/* Атмосферное свечение */}
      <PlanetAtmosphere
        color={
          name === 'Земля' ? '#4488ff' :
          name === 'Венера' ? '#ffcc88' :
          name === 'Марс' ? '#ff6644' :
          name === 'Юпитер' ? '#d4a06a' :
          name === 'Сатурн' ? '#e0c878' :
          name === 'Уран' ? '#88ddff' :
          name === 'Нептун' ? '#4466ff' :
          '#8888aa'
        }
        size={scale}
        intensity={
          name === 'Земля' ? 0.5 :
          name === 'Венера' ? 0.6 :
          name === 'Марс' ? 0.25 :
          name === 'Юпитер' ? 0.35 :
          name === 'Сатурн' ? 0.3 :
          name === 'Уран' ? 0.35 :
          name === 'Нептун' ? 0.4 :
          0.2
        }
        hasClouds={name === 'Земля' || name === 'Венера'}
      />

      {/* Индикатор выбора */}
      {active && (
        <mesh ref={ringRef}>
          <torusGeometry args={[1.6, 0.025, 16, 64]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={1.5}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}

      {/* Орбитальный след (едва заметный) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -scale * 1.5, 0]}>
        <ringGeometry args={[orbitRadius - 0.05, orbitRadius + 0.05, 128]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.03}
          side={THREE.DoubleSide}
        />
      </mesh>

      {children}
    </group>
  );
}
