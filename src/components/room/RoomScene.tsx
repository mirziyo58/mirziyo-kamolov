import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { CameraRig, type ZoomTarget } from './CameraRig';
import { RoomEnvironmentSetup } from './RoomEnvironmentSetup';
import { RoomShell } from './RoomShell';
import { WindowCityRain } from './WindowCityRain';
import { WallShelf } from './WallShelf';
import { DeskSetup } from './DeskSetup';
import { MonitorScreens } from './MonitorScreens';
import { DeveloperCharacter, type CoffeePhase } from './DeveloperCharacter';
import { detectWebGLCapabilities } from '../../utils/webgl';

export interface RoomSceneProps {
  isDay: boolean;
  isWaving: boolean;
  coffeePhase: CoffeePhase;
  reducedMotion: boolean;
  onToggleDayNight: () => void;
  onCharacterClick: () => void;
  onCoffeeClick: () => void;
  onKeyboardClick: () => void;
  onHoverChange: (label: string | null) => void;
  onEnterDesktop: () => void;
  onContextLost: () => void;
  onReady?: () => void;
}

export default function RoomScene({
  isDay,
  isWaving,
  coffeePhase,
  reducedMotion,
  onToggleDayNight,
  onCharacterClick,
  onCoffeeClick,
  onKeyboardClick,
  onHoverChange,
  onEnterDesktop,
  onContextLost,
  onReady,
}: RoomSceneProps) {
  const caps = detectWebGLCapabilities();
  const [zoomTarget, setZoomTarget] = useState<ZoomTarget | null>(null);
  const readyFiredRef = useRef(false);

  const castShadows = !caps.isMobile && !caps.isSoftwareGl;
  const dpr: [number, number] = caps.isSoftwareGl
    ? [1, 1]
    : caps.isMobile
      ? [1, 1.35]
      : [1, 2];

  const handleMonitorClick = useCallback((position: THREE.Vector3, lookAt: THREE.Vector3) => {
    setZoomTarget({ position, lookAt });
  }, []);

  const handleKeyboardZoom = useCallback(() => {
    onKeyboardClick();
    // Zoom smoothly right into the Mirziyo OS desktop monitor when clicking the keyboard!
    setZoomTarget({
      position: new THREE.Vector3(0.34, 1.24, -1.02),
      lookAt: new THREE.Vector3(0.56, 1.22, -1.94),
    });
  }, [onKeyboardClick]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const isCoffeeHeld = coffeePhase === 'sipping' || coffeePhase === 'returning';

  return (
    <Canvas
      className="h-full w-full touch-none"
      shadows={castShadows}
      dpr={dpr}
      camera={{ fov: caps.isMobile ? 54 : 44, near: 0.1, far: 45, position: [3.35, 2.55, 4.85] }}
      gl={{
        antialias: !caps.isSoftwareGl,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const onLost = (event: Event) => {
          event.preventDefault();
          onContextLost();
        };
        canvas.addEventListener('webglcontextlost', onLost, false);

        if (!readyFiredRef.current) {
          readyFiredRef.current = true;
          onReady?.();
        }
      }}
    >
      <RoomEnvironmentSetup isDay={isDay} castShadows={castShadows} />

      <RoomShell isDay={isDay} receiveShadows={castShadows} />

      <WindowCityRain
        isDay={isDay}
        reducedMotion={reducedMotion}
        isMobile={caps.isMobile}
      />

      <WallShelf isDay={isDay} onHoverChange={onHoverChange} />

      <DeskSetup
        isDay={isDay}
        isCoffeeHeld={isCoffeeHeld}
        reducedMotion={reducedMotion}
        onToggleDayNight={onToggleDayNight}
        onCoffeeClick={onCoffeeClick}
        onKeyboardClick={handleKeyboardZoom}
        onHoverChange={onHoverChange}
        castShadows={castShadows}
        receiveShadows={castShadows}
      />

      <MonitorScreens
        reducedMotion={reducedMotion}
        onMonitorClick={handleMonitorClick}
        onHoverChange={onHoverChange}
        castShadows={castShadows}
      />

      <DeveloperCharacter
        isWaving={isWaving}
        coffeePhase={coffeePhase}
        reducedMotion={reducedMotion}
        onClick={onCharacterClick}
        onHoverChange={onHoverChange}
        castShadows={castShadows}
      />

      <CameraRig
        reducedMotion={reducedMotion}
        isSoftwareGl={caps.isSoftwareGl}
        zoomTarget={zoomTarget}
        onZoomComplete={onEnterDesktop}
      />
    </Canvas>
  );
}
