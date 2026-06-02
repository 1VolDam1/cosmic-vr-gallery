import { useState, useCallback, useEffect, Suspense, useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

import { StarField } from './components/StarField';
import { RealisticPlanet } from './components/RealisticPlanet';
import { AsteroidField } from './components/AsteroidField';
import { Sun } from './components/Sun';
import { Nebula } from './components/Nebula';
import { Moon } from './components/Moon';
import { Comet } from './components/Comet';
import { CosmicDust } from './components/CosmicDust';
import { SystemCamera } from './components/SystemCamera';
import { UIOverlay } from './components/UIOverlay';
import { ControlPanel } from './components/ControlPanel';
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';

interface PlanetData {
  name: string;
  description: string;
  orbitRadius: number;
  size: number;
  color: string;
  emissiveColor: string;
  rotationSpeed: number;
  spinDirection: 1 | -1;
  hasRings?: boolean;
  ringColor?: string;
  orbitPhase?: number;
  orbitYOffset?: number;
  orbitSpeed?: number;
}

const planets: PlanetData[] = [
  {
    name: 'Меркурий',
    description: 'Самая близкая к Солнцу планета. Температура поверхности колеблется от −180°C до +430°C. День на Меркурии длится 59 земных дней.',
    orbitRadius: 8,
    size: 0.35,
    color: '#a0886a',
    emissiveColor: '#3a2a1a',
    rotationSpeed: 0.3,
    spinDirection: 1,
    orbitPhase: 0,
    orbitSpeed: 0.4,
  },
  {
    name: 'Венера',
    description: 'Вторая планета Солнечной системы. Имеет плотную атмосферу из CO₂. Поверхность скрыта облаками серной кислоты. Температура +465°C.',
    orbitRadius: 13,
    size: 0.6,
    color: '#e8c070',
    emissiveColor: '#6a5020',
    rotationSpeed: 0.15,
    spinDirection: -1,
    orbitPhase: 1.5,
    orbitSpeed: 0.3,
  },
  {
    name: 'Земля',
    description: 'Наш дом — единственная известная планета с жизнью. 71% поверхности покрыт водой. Орбитальный период: 365.25 дней.',
    orbitRadius: 18,
    size: 0.65,
    color: '#4488cc',
    emissiveColor: '#112244',
    rotationSpeed: 0.5,
    spinDirection: 1,
    orbitPhase: 3,
    orbitSpeed: 0.25,
  },
  {
    name: 'Марс',
    description: 'Красная планета. Имеет самый высокий вулкан в Солнечной системе — Олимп (21 км). Цель будущей колонизации человечества.',
    orbitRadius: 24,
    size: 0.45,
    color: '#cc5533',
    emissiveColor: '#441a0a',
    rotationSpeed: 0.45,
    spinDirection: 1,
    orbitPhase: 4.5,
    orbitSpeed: 0.2,
  },
  {
    name: 'Юпитер',
    description: 'Крупнейшая планета. Большое Красное Пятно — гигантский шторм, бушующий более 350 лет. Имеет 95 известных спутников.',
    orbitRadius: 32,
    size: 1.5,
    color: '#d4a06a',
    emissiveColor: '#5a3a1a',
    rotationSpeed: 0.8,
    spinDirection: 1,
    orbitPhase: 0.8,
    orbitSpeed: 0.15,
  },
  {
    name: 'Сатурн',
    description: 'Известен своей великолепной системой колец из льда и камней. Плотность Сатурна меньше воды!',
    orbitRadius: 42,
    size: 1.2,
    color: '#e0c878',
    emissiveColor: '#6a5a2a',
    rotationSpeed: 0.6,
    spinDirection: 1,
    hasRings: true,
    ringColor: '#ddbb77',
    orbitPhase: 2.2,
    orbitSpeed: 0.12,
  },
  {
    name: 'Уран',
    description: 'Ледяной гигант, вращающийся «на боку» — наклон оси 98°. Температура −224°C — самая холодная в Солнечной системе.',
    orbitRadius: 50,
    size: 0.8,
    color: '#88ccdd',
    emissiveColor: '#2a4a5a',
    rotationSpeed: 0.35,
    spinDirection: -1,
    hasRings: true,
    ringColor: '#88ccdd',
    orbitPhase: 5,
    orbitSpeed: 0.08,
  },
  {
    name: 'Нептун',
    description: 'Самая далёкая планета. Ветры достигают 2100 км/ч — самые быстрые в Солнечной системе.',
    orbitRadius: 56,
    size: 0.75,
    color: '#3366cc',
    emissiveColor: '#112255',
    rotationSpeed: 0.4,
    spinDirection: 1,
    orbitPhase: 1,
    orbitSpeed: 0.06,
  },
];

function TrackingCamera({ focusedPlanet, timeSpeed }: { focusedPlanet: string | null; timeSpeed: number }) {
  const { camera } = useThree();
  const currentTarget = useRef(new THREE.Vector3(20, 0, 0));
  const currentCamPos = useRef(new THREE.Vector3(30, 20, 35));

  useFrame((state, delta) => {
    if (focusedPlanet) {
      const scene = state.scene;
      let found = false;
      let foundPos = new THREE.Vector3(20, 0, 0);
      
      // Search for planet by userData
      scene.traverse((child) => {
        if (child.userData?.planetName === focusedPlanet && child instanceof THREE.Group) {
          const worldPos = new THREE.Vector3();
          child.getWorldPosition(worldPos);
          foundPos.copy(worldPos);
          found = true;
        }
      });
      
      // Fallback: calculate position using EXACT same formula as RealisticPlanet
      if (!found) {
        const planetData = planets.find(p => p.name === focusedPlanet);
        if (planetData) {
          const speed = (planetData.orbitSpeed || 0.15) * timeSpeed;
          const angle = state.clock.elapsedTime * speed + (planetData.orbitPhase || 0);
          foundPos.set(
            Math.cos(angle) * planetData.orbitRadius,
            (planetData.orbitRadius * 0.02) * (planetData.name === 'Венера' || planetData.name === 'Марс' ? -1 : 1),
            Math.sin(angle) * planetData.orbitRadius
          );
          found = true;
        }
      }
      
      if (found) {
        // Smoothly move camera target toward the planet
        currentTarget.current.lerp(foundPos, delta * 2);
        
        // Camera offset from planet (dynamic distance based on planet size)
        const planetData = planets.find(p => p.name === focusedPlanet);
        const offset = planetData ? Math.max(12, planetData.size * 18) : 15;
        
        // Orbital camera position (circles around the planet)
        const camAngle = state.clock.elapsedTime * 0.1;
        const desiredCamPos = foundPos.clone().add(
          new THREE.Vector3(
            Math.cos(camAngle) * offset,
            offset * 0.5,
            Math.sin(camAngle) * offset
          )
        );
        currentCamPos.current.lerp(desiredCamPos, delta * 1.5);
        
        camera.position.copy(currentCamPos.current);
        camera.lookAt(currentTarget.current);
      }
    }
  });

  return null;
}

function CameraRig({ isVr, focusedPlanet, timeSpeed }: { isVr: boolean; focusedPlanet: string | null; timeSpeed: number }) {
  if (isVr) return null;
  if (focusedPlanet) return <TrackingCamera focusedPlanet={focusedPlanet} timeSpeed={timeSpeed} />;

  // Обзор всей Солнечной системы
  return <SystemCamera isActive={true} />;
}

function OrbitLines() {
  const orbits = [4, 7, 11, 15, 22, 30, 38, 44];

  return (
    <>
      {orbits.map((radius, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius - 0.02, radius + 0.02, 128]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.04}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </>
  );
}

function ShootingStar({ index }: { index: number }) {
  const ref = useRef<THREE.Points>(null!);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const schedule = () => {
      const delay = (2000 + Math.random() * 8000) + index * 2000;
      const timer = setTimeout(() => {
        setVisible(true);
        setTimeout(() => setVisible(false), 1200);
        schedule();
      }, delay);
      return () => clearTimeout(timer);
    };
    schedule();
  }, [index]);

  const trail = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const start = new THREE.Vector3(
      -20 + Math.random() * 40,
      20 + Math.random() * 10,
      -15 + Math.random() * 30
    );
    for (let i = 0; i < 30; i++) {
      const t = i / 30;
      points.push(new THREE.Vector3(
        start.x - t * 10,
        start.y - t * 6,
        start.z + t * 4
      ));
    }
    return points;
  }, []);

  const positions = useMemo(() => {
    const arr = new Float32Array(trail.length * 3);
    trail.forEach((p, i) => {
      arr[i * 3] = p.x;
      arr[i * 3 + 1] = p.y;
      arr[i * 3 + 2] = p.z;
    });
    return arr;
  }, [trail]);

  if (!visible) return null;

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={trail.length}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.5}
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function Scene({
  onSelectPlanet,
  isVr,
  timeSpeed,
  focusedPlanet,
}: {
  onSelectPlanet: (planet: { name: string; description: string; color: string }) => void;
  isVr: boolean;
  timeSpeed: number;
  focusedPlanet: string | null;
}) {
  return (
    <>
      <ambientLight color="#1a1a3a" intensity={0.4} />
      <directionalLight position={[0, 10, 5]} intensity={0.3} color="#4466aa" />
      <Stars radius={200} depth={100} count={5000} factor={4} saturation={0} fade speed={1} />
      <ShootingStar index={0} />
      <ShootingStar index={1} />
      <ShootingStar index={2} />
      <Nebula />
      <StarField />
      <Sun />
      <OrbitLines />
      {planets.map((p) => {
        const isEarth = p.name === 'Земля';

        return (
          <RealisticPlanet
            key={p.name}
            name={p.name}
            description={p.description}
            orbitRadius={p.orbitRadius}
            size={p.size}
            color={p.color}
            emissiveColor={p.emissiveColor}
            rotationSpeed={p.rotationSpeed}
            spinDirection={p.spinDirection}
            hasRings={p.hasRings}
            ringColor={p.ringColor}
            orbitPhase={p.orbitPhase}
            orbitSpeed={p.orbitSpeed}
            orbitYOffset={(p.orbitRadius * 0.02) * (p.name === 'Венера' || p.name === 'Марс' ? -1 : 1)}
            onSelect={onSelectPlanet}
            timeSpeed={timeSpeed}
          >
            {isEarth && <Moon />}
          </RealisticPlanet>
        );
      })}
      <AsteroidField count={150} innerRadius={27} outerRadius={30} spread={2} />
      <CosmicDust count={2500} radius={120} />
      <Comet />
      <CameraRig isVr={isVr} focusedPlanet={focusedPlanet} timeSpeed={timeSpeed} />
      <EffectComposer enableNormalPass={false}>
        <Bloom
          luminanceThreshold={0.8}
          mipmapBlur
          intensity={0.8}
          radius={0.6}
        />
        <Vignette
          offset={0.3}
          darkness={0.4}
        />
        <ChromaticAberration
          offset={[0.001, 0.001]}
        />
      </EffectComposer>
    </>
  );
}
export default function App() {
  const [selectedPlanet, setSelectedPlanet] = useState<{
    name: string;
    description: string;
    color: string;
  } | null>(null);
  const [vrSupported, setVrSupported] = useState(false);
  const [vrStarted, setVrStarted] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);
  const [timeSpeed, setTimeSpeed] = useState(1);
  const [focusedPlanet, setFocusedPlanet] = useState<string | null>(null);
  const threeRef = useRef<{ renderer: THREE.WebGLRenderer } | null>(null);

  // VR support on mount
  useEffect(() => {
    if (typeof navigator !== 'undefined' && (navigator as any).xr) {
      (navigator as any).xr.isSessionSupported('immersive-vr')
        .then((supported: boolean) => setVrSupported(supported))
        .catch(() => {
          (navigator as any).xr.isSessionSupported('inline')
            .then((supported: boolean) => {
              if (supported) setVrSupported(true);
            })
            .catch(() => setVrSupported(false));
        });
    }
  }, []);

  const handleStartVR = useCallback(async () => {
    const nav = navigator as any;
    if (!nav.xr) return;

    try {
      let mode: string = 'inline';
      const immersiveSupported = await nav.xr.isSessionSupported('immersive-vr');
      if (immersiveSupported) mode = 'immersive-vr';

      const session = await nav.xr.requestSession(mode, {
        optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'],
      });

      // Enable XR on the renderer
      if (threeRef.current?.renderer) {
        threeRef.current.renderer.xr.enabled = true;
        await threeRef.current.renderer.xr.setSession(session);
      }

      setVrStarted(true);
      setIsPresenting(true);

      session.addEventListener('end', () => {
        setVrStarted(false);
        setIsPresenting(false);
      });
    } catch (err) {
      console.error('VR session failed:', err);
    }
  }, []);

  const handleSelectPlanet = useCallback((planet: { name: string; description: string; color: string }) => {
    setSelectedPlanet(planet);
  }, []);

  const handleReset = useCallback(() => {
    setSelectedPlanet(null);
  }, []);

  const onCreated = useCallback((state: { gl: THREE.WebGLRenderer }) => {
    threeRef.current = { renderer: state.gl };
    state.gl.xr.enabled = true;
  }, []);

  return (
    <div className="w-screen h-screen bg-black overflow-hidden select-none">
      <Canvas
        onCreated={onCreated}
        camera={{
          position: [30, 20, 35],
          fov: 60,
          near: 0.1,
          far: 1000,
        }}
        style={{ background: '#030318' }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#030318']} />
        <fog attach="fog" args={['#030318', 60, 200]} />

        <Suspense fallback={null}>
          <Scene 
            onSelectPlanet={handleSelectPlanet} 
            isVr={isPresenting}
            timeSpeed={timeSpeed}
            focusedPlanet={focusedPlanet}
          />
        </Suspense>
      </Canvas>

      <UIOverlay
        selectedPlanet={selectedPlanet}
        onReset={handleReset}
        onStartVR={handleStartVR}
        vrSupported={vrSupported}
        vrStarted={vrStarted}
        isPresenting={isPresenting}
      />

      <ControlPanel
        timeSpeed={timeSpeed}
        onTimeSpeedChange={setTimeSpeed}
        onFocusPlanet={setFocusedPlanet}
        focusedPlanet={focusedPlanet}
        planets={planets.map(p => ({ name: p.name, color: p.color }))}
      />
    </div>
  );
}
