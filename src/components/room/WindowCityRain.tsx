import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface WindowCityRainProps {
  isDay: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
}

interface BuildingSpec {
  id: number;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  facadeStyle: 0 | 1 | 2 | 3;
  hasSetback: boolean;
  setbackHeight: number;
  hasAntenna: boolean;
  antennaHeight: number;
  hasBeacon: boolean;
  neonAccent: string | null;
  roofHvacCount: number;
}

const _dummy = new THREE.Object3D();

/**
 * Generates crisp paired procedural skyscraper facade textures (albedo + emissive)
 * with structural mullions, horizontal floor slabs, lit apartments/offices, curtains, and reflections.
 */
function createBuildingFacadeMaps(
  style: 0 | 1 | 2 | 3,
  anisotropy: number
): { albedo: THREE.CanvasTexture; emissive: THREE.CanvasTexture } {
  const w = 256;
  const h = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const aCtx = albedoCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = w;
  emissiveCanvas.height = h;
  const eCtx = emissiveCanvas.getContext('2d');

  // Deterministic pseudo-random helper so facades stay crisp & repeatable
  let seed = (style + 1) * 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (aCtx && eCtx) {
    const concreteColors = ['#182235', '#1B2436', '#161E2E', '#1F293D'];
    aCtx.fillStyle = concreteColors[style];
    aCtx.fillRect(0, 0, w, h);

    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, w, h);

    const cols = style === 0 ? 8 : style === 1 ? 6 : style === 2 ? 10 : 7;
    const rows = style === 0 ? 22 : style === 1 ? 18 : style === 2 ? 26 : 20;
    const padX = style === 0 ? 4 : style === 1 ? 7 : 3;
    const padY = style === 0 ? 6 : style === 1 ? 8 : 5;
    const cellW = w / cols;
    const cellH = h / rows;

    const warmPalette = ['#FDE68A', '#FCD34D', '#FEF3C7', '#FBBF24'];
    const coolPalette = ['#BAE6FD', '#7DD3FC', '#E0F2FE', '#A5B4FC'];
    const officePalette = ['#93C5FD', '#C4B5FD', '#67E8F9', '#E2E8F0'];

    for (let r = 1; r < rows - 1; r++) {
      // Horizontal floor slab bands for architectural realism
      aCtx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      aCtx.fillRect(0, r * cellH, w, 2);

      // Office towers sometimes light an entire floor strip together
      const wholeFloorLit = (style === 0 || style === 2) && rand() > 0.72;
      const floorColor = officePalette[Math.floor(rand() * officePalette.length)];

      for (let c = 0; c < cols; c++) {
        const wx = c * cellW + padX;
        const wy = r * cellH + padY;
        const ww = cellW - padX * 2;
        const wh = cellH - padY * 2;

        // Subtle reflective dark glass base pane in albedo
        const glassTone = style === 0 ? '#273854' : style === 3 ? '#24354F' : '#1E2A40';
        aCtx.fillStyle = glassTone;
        aCtx.fillRect(wx, wy, ww, wh);

        // Glass mullion crossbars on tall residential/office panes
        if (ww > 18) {
          aCtx.fillStyle = 'rgba(10, 14, 24, 0.55)';
          aCtx.fillRect(wx + ww * 0.5 - 0.8, wy, 1.6, wh);
        }

        // Determine whether this room/office pane is illuminated
        const litProb = style === 1 ? 0.44 : style === 0 ? 0.5 : 0.36;
        const isLit = wholeFloorLit ? rand() > 0.14 : rand() < litProb;

        if (isLit) {
          let glow: string;
          if (wholeFloorLit) {
            glow = floorColor;
          } else if (style === 1) {
            // Residential: mostly cozy warm lamps with occasional cool TV/monitor rooms
            glow =
              rand() < 0.72
                ? warmPalette[Math.floor(rand() * warmPalette.length)]
                : coolPalette[Math.floor(rand() * coolPalette.length)];
          } else {
            glow =
              rand() < 0.62
                ? coolPalette[Math.floor(rand() * coolPalette.length)]
                : warmPalette[Math.floor(rand() * warmPalette.length)];
          }

          const brightness = 0.55 + rand() * 0.45;
          const grad = eCtx.createLinearGradient(wx, wy, wx, wy + wh);
          grad.addColorStop(0, glow);
          grad.addColorStop(1, '#334155');
          eCtx.globalAlpha = brightness;
          eCtx.fillStyle = grad;
          eCtx.fillRect(wx, wy, ww, wh);
          eCtx.globalAlpha = 1;

          // Subtle blinds or interior silhouette variation
          if (rand() < 0.35) {
            eCtx.fillStyle = 'rgba(12, 18, 30, 0.55)';
            eCtx.fillRect(wx, wy, ww, wh * (0.25 + rand() * 0.25));
          }

          // Re-draw dark interior vertical mullion over emissive so panes stay crisp
          if (ww > 18) {
            eCtx.fillStyle = 'rgba(8, 12, 22, 0.7)';
            eCtx.fillRect(wx + ww * 0.5 - 0.9, wy, 1.8, wh);
          }

          // Reflect warm/cool tint lightly in daytime albedo too
          aCtx.globalAlpha = 0.22;
          aCtx.fillStyle = glow;
          aCtx.fillRect(wx, wy, ww, wh);
          aCtx.globalAlpha = 1;
        }
      }
    }

    // Bright penthouse / ground lobby horizontal trim
    aCtx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    aCtx.fillRect(0, 0, w, 12);
    eCtx.fillStyle = style === 3 ? '#20C8E5' : '#7DD3FC';
    eCtx.globalAlpha = 0.35;
    eCtx.fillRect(0, 6, w, 3);
    eCtx.globalAlpha = 1;
  }

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.anisotropy = anisotropy;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;

  const emissive = new THREE.CanvasTexture(emissiveCanvas);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.anisotropy = anisotropy;
  emissive.wrapS = THREE.RepeatWrapping;
  emissive.wrapT = THREE.RepeatWrapping;

  return { albedo, emissive };
}

/** Atmospheric sky backdrop textures (deep starry neon-horizon night & clear cloudy day). */
function createSkyTexture(mode: 'night' | 'day', anisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (mode === 'night') {
      grad.addColorStop(0.0, '#040712');
      grad.addColorStop(0.45, '#0B122A');
      grad.addColorStop(0.72, '#1A1C42');
      grad.addColorStop(0.88, '#282658');
      grad.addColorStop(1.0, '#131D3A');
    } else {
      grad.addColorStop(0.0, '#3B82F6');
      grad.addColorStop(0.45, '#60A5FA');
      grad.addColorStop(0.78, '#BAE6FD');
      grad.addColorStop(1.0, '#E0F2FE');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (mode === 'night') {
      // Subtle twinkling stars in upper sky
      let s = 4219;
      const rnd = () => {
        s = (s * 48271) % 2147483647;
        return s / 2147483647;
      };
      for (let i = 0; i < 160; i++) {
        const sx = rnd() * w;
        const sy = rnd() * h * 0.62;
        const r = 0.6 + rnd() * 1.4;
        ctx.fillStyle = `rgba(226, 232, 240, ${0.28 + rnd() * 0.65})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft horizon city glow halo
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.9, 20, w * 0.5, h * 0.9, w * 0.52);
      glow.addColorStop(0, 'rgba(32, 200, 229, 0.2)');
      glow.addColorStop(0.45, 'rgba(118, 103, 255, 0.16)');
      glow.addColorStop(1, 'rgba(118, 103, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Crescent / luminous moon with atmospheric ring
      const mx = w * 0.62;
      const my = h * 0.24;
      const halo = ctx.createRadialGradient(mx, my, 18, mx, my, 115);
      halo.addColorStop(0, 'rgba(224, 236, 255, 0.42)');
      halo.addColorStop(0.4, 'rgba(147, 197, 253, 0.14)');
      halo.addColorStop(1, 'rgba(147, 197, 253, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(mx, my, 115, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#E8F0FE';
      ctx.beginPath();
      ctx.arc(mx, my, 24, 0, Math.PI * 2);
      ctx.fill();

      // Wispy night cloud layers
      for (let i = 0; i < 6; i++) {
        const cx = (i / 5) * w;
        const cy = h * (0.48 + (i % 2) * 0.08);
        const cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 170);
        cg.addColorStop(0, 'rgba(42, 56, 98, 0.34)');
        cg.addColorStop(1, 'rgba(42, 56, 98, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 190, 42, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Soft glowing daytime sun halo
      const sx = w * 0.62;
      const sy = h * 0.24;
      const halo = ctx.createRadialGradient(sx, sy, 16, sx, sy, 175);
      halo.addColorStop(0, 'rgba(255, 252, 224, 0.96)');
      halo.addColorStop(0.22, 'rgba(254, 240, 138, 0.62)');
      halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(sx, sy, 175, 0, Math.PI * 2);
      ctx.fill();

      // Soft sunlit cumulus cloud silhouettes
      for (let i = 0; i < 7; i++) {
        const cx = (i / 6) * w;
        const cy = h * (0.46 + (i % 3) * 0.08);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 115, 28, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 42, cy - 12, 58, 26, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 38, cy - 10, 62, 24, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/** Subtle transparent window-pane raindrop texture scrolling gently at night. */
function createGlassRaindropTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    let seed = 8821;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 75; i++) {
      const dx = rnd() * size;
      const dy = rnd() * size;
      const r = 1.5 + rnd() * 2.8;
      // Subtle vertical trail above droplet
      if (rnd() > 0.55) {
        const trailLen = 18 + rnd() * 48;
        const tg = ctx.createLinearGradient(dx, dy - trailLen, dx, dy);
        tg.addColorStop(0, 'rgba(186, 230, 253, 0)');
        tg.addColorStop(1, 'rgba(186, 230, 253, 0.25)');
        ctx.strokeStyle = tg;
        ctx.lineWidth = r * 0.7;
        ctx.beginPath();
        ctx.moveTo(dx, dy - trailLen);
        ctx.lineTo(dx, dy);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(224, 242, 254, 0.32)';
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function WindowCityRain({ isDay, reducedMotion, isMobile }: WindowCityRainProps) {
  const { gl } = useThree();
  const rainMeshRef = useRef<THREE.InstancedMesh>(null);
  const trafficMeshRef = useRef<THREE.InstancedMesh>(null);
  const beaconRefs = useRef<(THREE.Mesh | null)[]>([]);
  const nightSkyMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const rainCount = isMobile ? 95 : 220;
  const trafficCount = isMobile ? 16 : 28;

  const anisotropy = useMemo(() => Math.min(8, gl.capabilities.getMaxAnisotropy()), [gl]);

  const facadeSets = useMemo(
    () => [
      createBuildingFacadeMaps(0, anisotropy),
      createBuildingFacadeMaps(1, anisotropy),
      createBuildingFacadeMaps(2, anisotropy),
      createBuildingFacadeMaps(3, anisotropy),
    ],
    [anisotropy]
  );

  const skyNightTex = useMemo(() => createSkyTexture('night', anisotropy), [anisotropy]);
  const skyDayTex = useMemo(() => createSkyTexture('day', anisotropy), [anisotropy]);
  const glassDropsTex = useMemo(() => createGlassRaindropTexture(anisotropy), [anisotropy]);

  useEffect(() => {
    return () => {
      facadeSets.forEach((f) => {
        f.albedo.dispose();
        f.emissive.dispose();
      });
      skyNightTex.dispose();
      skyDayTex.dispose();
      glassDropsTex.dispose();
    };
  }, [facadeSets, skyNightTex, skyDayTex, glassDropsTex]);

  // Multi-layered realistic city skyline (foreground, mid-ground, and distant atmospheric towers)
  const buildings = useMemo<BuildingSpec[]>(() => {
    const raw: Array<[number, number, number, number, number, 0 | 1 | 2 | 3, boolean, boolean, string | null]> = [
      // Foreground detailed architectural towers (closest outside window)
      [-5.6, -2.55, 0.95, 0.85, 3.35, 1, true, true, null],
      [-5.85, -1.65, 0.82, 0.78, 4.15, 0, true, true, '#20C8E5'],
      [-5.45, -0.82, 0.78, 0.72, 2.95, 2, false, false, null],
      [-5.9, 0.05, 0.96, 0.84, 4.45, 3, true, true, '#7667FF'],
      [-5.5, 0.96, 0.86, 0.76, 3.25, 1, true, false, null],
      [-5.8, 1.82, 0.94, 0.82, 3.85, 0, false, true, null],

      // Mid-ground high-rise skyline creating rich parallax depth
      [-7.6, -3.2, 1.15, 0.95, 4.2, 2, true, true, null],
      [-7.9, -2.05, 1.1, 0.98, 5.15, 0, true, true, null],
      [-7.45, -1.05, 0.95, 0.88, 3.8, 3, false, false, '#20C8E5'],
      [-8.0, -0.15, 1.25, 1.05, 5.45, 1, true, true, null],
      [-7.55, 0.82, 1.05, 0.9, 4.35, 2, true, true, null],
      [-7.85, 1.78, 1.15, 0.95, 4.7, 3, false, true, null],
      [-7.6, 2.75, 1.1, 0.9, 3.9, 0, false, false, null],

      // Distant atmospheric silhouette towers
      [-10.2, -3.6, 1.45, 1.1, 5.3, 2, false, true, null],
      [-10.4, -2.1, 1.35, 1.15, 6.1, 0, true, true, null],
      [-10.1, -0.75, 1.5, 1.2, 5.6, 1, false, true, null],
      [-10.5, 0.55, 1.4, 1.1, 6.3, 3, true, true, null],
      [-10.1, 1.95, 1.35, 1.15, 5.1, 2, false, false, null],
      [-10.4, 3.1, 1.5, 1.1, 4.8, 0, false, true, null],
    ];

    return raw.map((item, id) => {
      const [x, z, width, depth, height, facadeStyle, hasSetback, hasBeacon, neonAccent] = item;
      return {
        id,
        x,
        z,
        width,
        depth,
        height,
        facadeStyle,
        hasSetback,
        setbackHeight: 0.42 + (id % 3) * 0.16,
        hasAntenna: id % 2 === 0 || hasBeacon,
        antennaHeight: 0.45 + (id % 4) * 0.18,
        hasBeacon,
        neonAccent,
        roofHvacCount: 1 + (id % 2),
      };
    });
  }, []);

  // Ultra-thin wind-slanted rain streaks across multiple depth planes
  const rainDrops = useMemo(() => {
    return Array.from({ length: rainCount }, (_, i) => {
      const r1 = ((i * 73) % 100) / 100;
      const r2 = ((i * 41) % 100) / 100;
      const r3 = ((i * 19) % 100) / 100;
      return {
        x: -3.45 - r1 * 2.1,
        y: 0.7 + r2 * 2.8,
        z: -2.0 + r3 * 3.2,
        speed: 4.2 + r1 * 3.0,
        length: 0.18 + r2 * 0.24,
      };
    });
  }, [rainCount]);

  // Moving city boulevard headlight/taillight traffic streaks below the skyline
  const trafficCars = useMemo(() => {
    return Array.from({ length: trafficCount }, (_, i) => {
      const lane = i % 2; // 0 = white headlights (+Z), 1 = red taillights (-Z)
      return {
        x: lane === 0 ? -4.75 : -4.92,
        y: 0.74,
        z: -4.2 + (i / trafficCount) * 8.4,
        speed: (lane === 0 ? 1 : -1) * (1.2 + (i % 4) * 0.35),
        len: 0.16 + (i % 3) * 0.06,
        isHeadlight: lane === 0,
      };
    });
  }, [trafficCount]);

  // Set static traffic colors once
  useEffect(() => {
    const tMesh = trafficMeshRef.current;
    if (!tMesh) return;
    const c = new THREE.Color();
    trafficCars.forEach((car, i) => {
      c.set(car.isHeadlight ? '#FEF3C7' : '#F43F5E');
      tMesh.setColorAt(i, c);
    });
    if (tMesh.instanceColor) tMesh.instanceColor.needsUpdate = true;
    tMesh.computeBoundingSphere();
  }, [trafficCars]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = clock.getElapsedTime();

    // Smooth night-to-day sky crossfade
    if (nightSkyMatRef.current) {
      const targetOpacity = isDay ? 0 : 1;
      nightSkyMatRef.current.opacity = THREE.MathUtils.damp(
        nightSkyMatRef.current.opacity,
        targetOpacity,
        3.2,
        dt
      );
    }

    // Subtle rain droplet trickle down window glass at night
    if (!reducedMotion && !isDay) {
      glassDropsTex.offset.y = (elapsed * 0.045) % 1;
    }

    // Blinking red aviation warning beacons atop tall towers
    beaconRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      const pulse = Math.sin(elapsed * 2.6 + idx * 1.45);
      mat.opacity = isDay ? 0.25 : pulse > 0.35 ? 1.0 : 0.14;
    });

    // Moving street traffic lights along horizon road
    const tMesh = trafficMeshRef.current;
    if (tMesh) {
      for (let i = 0; i < trafficCars.length; i++) {
        const car = trafficCars[i];
        if (!reducedMotion) {
          car.z += car.speed * dt;
          if (car.z > 4.2) car.z = -4.2;
          if (car.z < -4.2) car.z = 4.2;
        }
        _dummy.position.set(car.x, car.y, car.z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, car.len);
        _dummy.updateMatrix();
        tMesh.setMatrixAt(i, _dummy.matrix);
      }
      tMesh.instanceMatrix.needsUpdate = true;
    }

    // Falling ultra-thin slanted rain droplets
    const rMesh = rainMeshRef.current;
    if (rMesh) {
      for (let i = 0; i < rainDrops.length; i++) {
        const drop = rainDrops[i];
        if (!reducedMotion && !isDay) {
          drop.y -= drop.speed * dt;
          drop.z += drop.speed * 0.12 * dt;
          if (drop.y < 0.65) {
            drop.y = 3.35;
            drop.z = -2.0 + ((i * 19) % 100) / 100 * 3.2;
          }
        }
        _dummy.position.set(drop.x, drop.y, drop.z);
        _dummy.rotation.set(0.13, 0, 0.04);
        _dummy.scale.set(1, drop.length, 1);
        _dummy.updateMatrix();
        rMesh.setMatrixAt(i, _dummy.matrix);
      }
      rMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="window-city-rain">
      {/* Window Frame Outer & Mullions (aligned tightly with RoomShell cutout) */}
      <group position={[-3.26, 1.95, -0.4]}>
        {/* Top frame */}
        <mesh position={[0, 0.8, 0]}>
          <boxGeometry args={[0.26, 0.09, 2.7]} />
          <meshStandardMaterial color="#0D1324" roughness={0.42} metalness={0.55} />
        </mesh>
        {/* Bottom sill with sleek lip */}
        <mesh position={[0.06, -0.8, 0]}>
          <boxGeometry args={[0.36, 0.09, 2.76]} />
          <meshStandardMaterial color="#161F38" roughness={0.36} metalness={0.45} />
        </mesh>
        {/* Vertical side jambs */}
        <mesh position={[0, 0, -1.3]}>
          <boxGeometry args={[0.26, 1.68, 0.09]} />
          <meshStandardMaterial color="#0D1324" roughness={0.42} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0, 1.3]}>
          <boxGeometry args={[0.26, 1.68, 0.09]} />
          <meshStandardMaterial color="#0D1324" roughness={0.42} metalness={0.55} />
        </mesh>
        {/* Center vertical mullion */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.14, 1.56, 0.05]} />
          <meshStandardMaterial color="#10182B" roughness={0.42} metalness={0.58} />
        </mesh>
        {/* Subtle horizontal transom bar */}
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.14, 0.04, 2.54]} />
          <meshStandardMaterial color="#10182B" roughness={0.42} metalness={0.58} />
        </mesh>
        {/* Outer translucent glass with subtle reflective wet sheen */}
        <mesh position={[-0.02, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[2.56, 1.56]} />
          <meshStandardMaterial
            color={isDay ? '#E0F2FE' : '#1E2A4A'}
            transparent
            opacity={isDay ? 0.12 : 0.16}
            roughness={0.08}
            metalness={0.28}
            depthWrite={false}
          />
        </mesh>
        {/* Trickling window-pane raindrop layer (visible at night) */}
        <mesh position={[-0.032, 0, 0]} rotation={[0, Math.PI / 2, 0]} visible={!isDay}>
          <planeGeometry args={[2.54, 1.54]} />
          <meshBasicMaterial
            map={glassDropsTex}
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Wide Procedural Sky Backdrop (Day + Crossfading Night Layer so edges never clip!) */}
      <mesh position={[-12.6, 2.35, -0.4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[16, 10]} />
        <meshBasicMaterial map={skyDayTex} />
      </mesh>
      <mesh position={[-12.5, 2.35, -0.4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[16, 10]} />
        <meshBasicMaterial ref={nightSkyMatRef} map={skyNightTex} transparent opacity={1} />
      </mesh>

      {/* Dark ground city plane + subtle glowing boulevard beneath foreground towers */}
      <mesh position={[-8, 0.68, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.5, 14]} />
        <meshBasicMaterial color={isDay ? '#334155' : '#080C18'} />
      </mesh>

      {/* Living street-level headlight & taillight traffic streaks */}
      <instancedMesh
        ref={trafficMeshRef}
        args={[undefined, undefined, trafficCount]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.045, 0.025, 1]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={isDay ? 0.35 : 0.92} />
      </instancedMesh>

      {/* Multi-layered Realistic Skyscrapers with Procedural Facades, Setbacks, Antennas & Beacons */}
      {buildings.map((b, i) => {
        const maps = facadeSets[b.facadeStyle];
        const emissiveStrength = isDay ? 0.08 : b.x < -9 ? 0.6 : b.x < -7 ? 0.95 : 1.25;
        const bodyColor =
          isDay
            ? b.x < -9
              ? '#8BA0BC'
              : b.x < -7
                ? '#70849E'
                : '#5B6D87'
            : b.x < -9
              ? '#24324D'
              : '#3A4A68';

        return (
          <group key={b.id} position={[b.x, b.height / 2 + 0.05, b.z]}>
            {/* Main tower mass with paired facade albedo + glowing emissive windows */}
            <mesh>
              <boxGeometry args={[b.depth, b.height, b.width]} />
              <meshStandardMaterial
                color={bodyColor}
                map={maps.albedo}
                emissive="#FFFFFF"
                emissiveMap={maps.emissive}
                emissiveIntensity={emissiveStrength}
                roughness={0.55}
                metalness={0.28}
              />
            </mesh>

            {/* Optional architectural upper setback crown */}
            {b.hasSetback && (
              <mesh position={[0, b.height / 2 + b.setbackHeight / 2, 0]}>
                <boxGeometry args={[b.depth * 0.72, b.setbackHeight, b.width * 0.72]} />
                <meshStandardMaterial
                  color={isDay ? '#475569' : '#182238'}
                  emissive="#FFFFFF"
                  emissiveMap={maps.emissive}
                  emissiveIntensity={emissiveStrength * 0.6}
                  roughness={0.5}
                  metalness={0.35}
                />
              </mesh>
            )}

            {/* Rooftop HVAC mechanical unit boxes */}
            {Array.from({ length: b.roofHvacCount }).map((_, hi) => (
              <mesh
                key={hi}
                position={[
                  (hi - 0.5) * 0.14,
                  b.height / 2 + (b.hasSetback ? b.setbackHeight : 0) + 0.045,
                  (hi % 2 === 0 ? -1 : 1) * b.width * 0.16,
                ]}
              >
                <boxGeometry args={[0.16, 0.09, 0.18]} />
                <meshStandardMaterial color={isDay ? '#64748B' : '#141B2D'} roughness={0.7} />
              </mesh>
            ))}

            {/* Optional thin neon architectural crown strip on hero foreground towers */}
            {b.neonAccent && (
              <mesh
                position={[
                  b.depth / 2 + 0.012,
                  b.height / 2 - 0.06,
                  0,
                ]}
              >
                <boxGeometry args={[0.018, 0.028, b.width * 0.92]} />
                <meshBasicMaterial
                  color={b.neonAccent}
                  transparent
                  opacity={isDay ? 0.35 : 0.95}
                />
              </mesh>
            )}

            {/* Communication spire / antenna + blinking aviation warning beacon */}
            {b.hasAntenna && (
              <group
                position={[
                  0,
                  b.height / 2 + (b.hasSetback ? b.setbackHeight : 0),
                  0,
                ]}
              >
                <mesh position={[0, b.antennaHeight / 2, 0]}>
                  <cylinderGeometry args={[0.008, 0.018, b.antennaHeight, 6]} />
                  <meshStandardMaterial
                    color={isDay ? '#475569' : '#334155'}
                    metalness={0.75}
                    roughness={0.35}
                  />
                </mesh>
                {b.hasBeacon && (
                  <mesh
                    ref={(el) => {
                      beaconRefs.current[i] = el;
                    }}
                    position={[0, b.antennaHeight + 0.025, 0]}
                  >
                    <sphereGeometry args={[0.032, 8, 8]} />
                    <meshBasicMaterial color="#F43F5E" transparent opacity={0.95} />
                  </mesh>
                )}
              </group>
            )}
          </group>
        );
      })}

      {/* Ultra-thin wind-slanted rain streaks outside window (visible at night) */}
      <instancedMesh
        ref={rainMeshRef}
        args={[undefined, undefined, rainCount]}
        visible={!isDay}
        frustumCulled={false}
      >
        <boxGeometry args={[0.0045, 1, 0.0045]} />
        <meshBasicMaterial color="#BAE6FD" transparent opacity={0.36} depthWrite={false} />
      </instancedMesh>
    </group>
  );
}
