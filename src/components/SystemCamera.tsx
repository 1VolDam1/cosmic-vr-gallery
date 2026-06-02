import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface SystemCameraProps {
  isActive: boolean;
  onReady?: () => void;
}

// Камера для обзора всей Солнечной системы
export function SystemCamera({ isActive }: SystemCameraProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(70, 55, 70));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const initialSet = useRef(false);

  useFrame((state, delta) => {
    if (!isActive) return;

    if (!initialSet.current) {
      currentLookAt.current.copy(camera.position.clone().add(
        new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(50)
      ));
      initialSet.current = true;
    }

    // Орбитальное медленное вращение вокруг центра системы
    const orbitSpeed = 0.03;
    const time = state.clock.elapsedTime * orbitSpeed;
    const radius = 95;
    targetPos.current.set(
      Math.cos(time) * radius,
      60 + Math.sin(time * 0.5) * 10,
      Math.sin(time) * radius
    );

    // Плавная интерполяция
    camera.position.lerp(targetPos.current, delta * 1.2);
    currentLookAt.current.lerp(targetLookAt.current, delta * 1.5);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}


