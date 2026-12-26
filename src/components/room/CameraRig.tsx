import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';

export interface ZoomTarget {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
}

interface CameraRigProps {
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  zoomTarget: ZoomTarget | null;
  onZoomComplete: () => void;
}

const ENTRY_POS = { x: 3.35, y: 2.55, z: 4.85 };
const REST_POS = { x: 2.05, y: 1.92, z: 2.28 };
const REST_TARGET = { x: -0.1, y: 1.18, z: -1.42 };

export function CameraRig({
  reducedMotion,
  isSoftwareGl,
  zoomTarget,
  onZoomComplete,
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const activeTweens = useRef<gsap.core.Tween[]>([]);
  const hasEnteredRef = useRef(false);

  const killTweens = () => {
    activeTweens.current.forEach((tw) => tw.kill());
    activeTweens.current = [];
  };

  // Smooth GSAP camera fly-in on first mount inside /room
  useEffect(() => {
    if (hasEnteredRef.current) return;
    hasEnteredRef.current = true;

    const controls = controlsRef.current;
    if (reducedMotion) {
      camera.position.set(REST_POS.x, REST_POS.y, REST_POS.z);
      if (controls) {
        controls.target.set(REST_TARGET.x, REST_TARGET.y, REST_TARGET.z);
        controls.update();
      }
      return;
    }

    camera.position.set(ENTRY_POS.x, ENTRY_POS.y, ENTRY_POS.z);
    if (controls) {
      controls.target.set(0, 1.35, -1.65);
      controls.update();
      controls.enabled = false;
    }

    const posTween = gsap.to(camera.position, {
      x: REST_POS.x,
      y: REST_POS.y,
      z: REST_POS.z,
      duration: 1.95,
      ease: 'power3.inOut',
      onComplete: () => {
        if (controlsRef.current) {
          controlsRef.current.enabled = true;
          controlsRef.current.update();
        }
      },
    });

    const targetTween = controls
      ? gsap.to(controls.target, {
          x: REST_TARGET.x,
          y: REST_TARGET.y,
          z: REST_TARGET.z,
          duration: 1.95,
          ease: 'power3.inOut',
          onUpdate: () => controls.update(),
        })
      : null;

    activeTweens.current = targetTween ? [posTween, targetTween] : [posTween];

    return killTweens;
  }, [camera, reducedMotion]);

  // Zoom into monitor on click -> transition to /desktop
  useEffect(() => {
    if (!zoomTarget) return;
    killTweens();

    if (reducedMotion) {
      onZoomComplete();
      return;
    }

    const controls = controlsRef.current;
    if (controls) {
      controls.enabled = false;
    }

    const posTween = gsap.to(camera.position, {
      x: zoomTarget.position.x,
      y: zoomTarget.position.y,
      z: zoomTarget.position.z,
      duration: 1.05,
      ease: 'power3.inOut',
      onComplete: onZoomComplete,
    });

    const targetTween = controls
      ? gsap.to(controls.target, {
          x: zoomTarget.lookAt.x,
          y: zoomTarget.lookAt.y,
          z: zoomTarget.lookAt.z,
          duration: 1.05,
          ease: 'power3.inOut',
          onUpdate: () => controls.update(),
        })
      : null;

    activeTweens.current = targetTween ? [posTween, targetTween] : [posTween];

    return killTweens;
  }, [zoomTarget, camera, reducedMotion, onZoomComplete]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.06}
      // Strictly clamped so the user never leaves the room or clips walls
      minDistance={1.9}
      maxDistance={4.35}
      minAzimuthAngle={-0.28}
      maxAzimuthAngle={1.08}
      minPolarAngle={0.76}
      maxPolarAngle={1.52}
      onStart={() => {
        if (!zoomTarget) {
          killTweens();
        }
      }}
    />
  );
}
