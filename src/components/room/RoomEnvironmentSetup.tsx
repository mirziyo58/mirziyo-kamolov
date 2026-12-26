import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface RoomEnvironmentSetupProps {
  isDay: boolean;
  castShadows: boolean;
}

export function RoomEnvironmentSetup({ isDay, castShadows }: RoomEnvironmentSetupProps) {
  const { gl, scene } = useThree();
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const lampLightRef = useRef<THREE.PointLight>(null);
  const violetFillRef = useRef<THREE.PointLight>(null);
  const cyanFillRef = useRef<THREE.PointLight>(null);
  const bgTarget = useRef(new THREE.Color());
  const fogTarget = useRef(new THREE.Color());
  const keyColorTarget = useRef(new THREE.Color());

  // Studio environment reflections (PMREM + RoomEnvironment) with zero external downloads
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envRT.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    scene.background = new THREE.Color(isDay ? '#88BBEF' : '#080B14');
    scene.fog = new THREE.Fog(isDay ? '#A8CBEF' : '#080B14', 8.5, 19);
  }, [scene]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    bgTarget.current.set(isDay ? '#88BBEF' : '#080B14');
    fogTarget.current.set(isDay ? '#A8CBEF' : '#080B14');
    keyColorTarget.current.set(isDay ? '#FFF4D6' : '#B7C9F8');

    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(bgTarget.current, 1 - Math.exp(-3.5 * dt));
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(fogTarget.current, 1 - Math.exp(-3.5 * dt));
    }

    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.damp(
        hemiRef.current.intensity,
        isDay ? 1.15 : 0.42,
        4,
        dt
      );
    }
    if (keyRef.current) {
      keyRef.current.intensity = THREE.MathUtils.damp(
        keyRef.current.intensity,
        isDay ? 2.1 : 0.65,
        4,
        dt
      );
      keyRef.current.color.lerp(keyColorTarget.current, 1 - Math.exp(-3.5 * dt));
    }
    if (lampLightRef.current) {
      lampLightRef.current.intensity = THREE.MathUtils.damp(
        lampLightRef.current.intensity,
        isDay ? 0.2 : 2.6,
        5,
        dt
      );
    }
    if (violetFillRef.current) {
      violetFillRef.current.intensity = THREE.MathUtils.damp(
        violetFillRef.current.intensity,
        isDay ? 0.35 : 1.75,
        4,
        dt
      );
    }
    if (cyanFillRef.current) {
      cyanFillRef.current.intensity = THREE.MathUtils.damp(
        cyanFillRef.current.intensity,
        isDay ? 0.35 : 1.65,
        4,
        dt
      );
    }
  });

  return (
    <>
      <hemisphereLight
        ref={hemiRef}
        args={[isDay ? '#DBEAFE' : '#4C5FD5', isDay ? '#64748B' : '#0B0E1A', 0.42]}
      />

      {/* Directional Key Light (from window side) */}
      <directionalLight
        ref={keyRef}
        position={[-4.5, 4.2, 1.5]}
        intensity={0.65}
        color="#B7C9F8"
        castShadow={castShadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />

      {/* Desk lamp warm glow */}
      <pointLight
        ref={lampLightRef}
        position={[-0.9, 1.24, -1.62]}
        color="#FDE68A"
        intensity={2.6}
        distance={5.5}
        decay={2}
      />

      {/* Neon wall / monitor wash (#7667FF & #20C8E5) */}
      <pointLight
        ref={violetFillRef}
        position={[-0.8, 2.35, -1.8]}
        color="#7667FF"
        intensity={1.75}
        distance={6.5}
        decay={2}
      />
      <pointLight
        ref={cyanFillRef}
        position={[0.85, 1.65, -1.35]}
        color="#20C8E5"
        intensity={1.65}
        distance={6}
        decay={2}
      />
    </>
  );
}
