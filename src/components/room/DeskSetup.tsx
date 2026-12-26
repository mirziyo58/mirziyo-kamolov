import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useLanguage } from '../../contexts/LanguageContext';

interface DeskSetupProps {
  isDay: boolean;
  isCoffeeHeld: boolean;
  reducedMotion: boolean;
  onToggleDayNight: () => void;
  onCoffeeClick: () => void;
  onKeyboardClick: () => void;
  onHoverChange: (label: string | null) => void;
  castShadows: boolean;
  receiveShadows: boolean;
}

interface KeycapSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  row: number;
  role: 'alpha' | 'mod' | 'accentCyan' | 'accentViolet' | 'space';
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

/**
 * Generates a realistic 75% ANSI custom mechanical keyboard layout (~78 keys).
 */
function build75KeyLayout(): KeycapSpec[] {
  const unit = 0.0315;
  const gap = 0.004;
  const pitchZ = 0.0325;
  const totalWidth = 15 * unit;
  const startX = -totalWidth / 2;
  const startZ = -2.5 * pitchZ;

  const keys: KeycapSpec[] = [];

  const pushRow = (
    rowIndex: number,
    entries: Array<{ u: number; role?: KeycapSpec['role']; gapAfter?: number }>
  ) => {
    let cursor = startX;
    const z = startZ + rowIndex * pitchZ;
    for (const item of entries) {
      const span = item.u * unit;
      keys.push({
        x: cursor + span / 2,
        z,
        w: span - gap,
        d: unit - gap - 0.001,
        row: rowIndex,
        role: item.role ?? 'alpha',
      });
      cursor += span + (item.gapAfter ?? 0) * unit;
    }
  };

  pushRow(0, [
    { u: 1, role: 'accentCyan' },
    { u: 1, role: 'mod' },
    { u: 1, role: 'mod' },
    { u: 1, role: 'mod' },
    { u: 1, role: 'mod' },
    { u: 1, role: 'alpha' },
    { u: 1, role: 'alpha' },
    { u: 1, role: 'alpha' },
    { u: 1, role: 'alpha' },
    { u: 1, role: 'mod' },
    { u: 1, role: 'mod' },
    { u: 1, role: 'mod' },
    { u: 1, role: 'mod' },
    { u: 1, role: 'mod' },
  ]);

  pushRow(1, [
    { u: 1, role: 'mod' },
    ...Array.from({ length: 12 }, () => ({ u: 1, role: 'alpha' as const })),
    { u: 2, role: 'mod' },
  ]);

  pushRow(2, [
    { u: 1.5, role: 'mod' },
    ...Array.from({ length: 12 }, () => ({ u: 1, role: 'alpha' as const })),
    { u: 1.5, role: 'mod' },
  ]);

  pushRow(3, [
    { u: 1.75, role: 'mod' },
    ...Array.from({ length: 11 }, () => ({ u: 1, role: 'alpha' as const })),
    { u: 2.25, role: 'accentViolet' },
  ]);

  pushRow(4, [
    { u: 2.25, role: 'mod' },
    ...Array.from({ length: 10 }, () => ({ u: 1, role: 'alpha' as const })),
    { u: 1.75, role: 'mod' },
    { u: 1, role: 'accentCyan' },
  ]);

  pushRow(5, [
    { u: 1.25, role: 'mod' },
    { u: 1.25, role: 'mod' },
    { u: 1.25, role: 'mod' },
    { u: 6.25, role: 'space' },
    { u: 1, role: 'mod' },
    { u: 1, role: 'mod' },
    { u: 1, role: 'accentCyan' },
    { u: 1, role: 'accentCyan' },
    { u: 1, role: 'accentCyan' },
  ]);

  return keys;
}

function buildSculptedKeycapGeometry(): THREE.BufferGeometry {
  const geom = new THREE.BoxGeometry(1, 0.0135, 1, 2, 1, 2);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y > 0) {
      pos.setX(i, x * 0.78);
      pos.setZ(i, z * 0.74 - 0.04);
      if (Math.abs(x) < 0.1) {
        pos.setY(i, y - 0.0012);
      }
    }
  }
  geom.computeVertexNormals();
  return geom;
}

function buildCoiledCableGeometry(): { cable: THREE.TubeGeometry; aviatorPos: THREE.Vector3 } {
  const points: THREE.Vector3[] = [];
  points.push(new THREE.Vector3(-0.155, 0.022, -0.105));
  points.push(new THREE.Vector3(-0.155, 0.012, -0.135));
  points.push(new THREE.Vector3(-0.12, 0.009, -0.155));

  const coilTurns = 11;
  const coilSamples = coilTurns * 10;
  for (let i = 0; i <= coilSamples; i++) {
    const t = i / coilSamples;
    const angle = t * coilTurns * Math.PI * 2;
    const cx = -0.1 + t * 0.19;
    const cy = 0.014 + Math.sin(angle) * 0.0095;
    const cz = -0.158 + Math.cos(angle) * 0.011;
    points.push(new THREE.Vector3(cx, cy, cz));
  }

  const aviatorPos = new THREE.Vector3(0.145, 0.009, -0.158);
  points.push(new THREE.Vector3(0.115, 0.009, -0.158));
  points.push(aviatorPos.clone());
  points.push(new THREE.Vector3(0.185, 0.009, -0.165));
  points.push(new THREE.Vector3(0.205, 0.008, -0.24));
  points.push(new THREE.Vector3(0.18, 0.008, -0.34));

  const curve = new THREE.CatmullRomCurve3(points);
  return {
    cable: new THREE.TubeGeometry(curve, 160, 0.0036, 8, false),
    aviatorPos,
  };
}

/** Smooth modern ceramic coffee mug lathe profile. */
function buildCoffeeMugGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.044, 0.0),
    new THREE.Vector2(0.049, 0.008),
    new THREE.Vector2(0.052, 0.045),
    new THREE.Vector2(0.054, 0.095),
    new THREE.Vector2(0.055, 0.104),
    new THREE.Vector2(0.05, 0.105),
    new THREE.Vector2(0.046, 0.092),
    new THREE.Vector2(0.043, 0.025),
    new THREE.Vector2(0.0, 0.02),
  ];
  return new THREE.LatheGeometry(pts, 28);
}

/** Rich latte art crema texture for the top of the coffee mug. */
function createLatteArtTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, size * 0.5);
    grad.addColorStop(0, '#9A5B2F');
    grad.addColorStop(0.65, '#6D3A1B');
    grad.addColorStop(1, '#3E1F0E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Soft creamy latte heart swirl
    ctx.fillStyle = '#F5E6D3';
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 44);
    ctx.bezierCurveTo(cx - 64, cy + 8, cx - 58, cy - 48, cx - 18, cy - 36);
    ctx.quadraticCurveTo(cx, cy - 26, cx, cy - 12);
    ctx.quadraticCurveTo(cx, cy - 26, cx + 18, cy - 36);
    ctx.bezierCurveTo(cx + 58, cy - 48, cx + 64, cy + 8, cx, cy + 44);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function createDeskMatTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0F1524');
    grad.addColorStop(0.5, '#12192B');
    grad.addColorStop(1, '#0E1422');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(32, 200, 229, 0.06)';
    ctx.lineWidth = 1.5;
    for (let x = -h; x < w + h; x += 38) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.65, h);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(118, 103, 255, 0.35)';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(32, 200, 229, 0.62)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, 62);
    ctx.lineTo(28, 28);
    ctx.lineTo(68, 28);
    ctx.moveTo(w - 68, h - 28);
    ctx.lineTo(w - 28, h - 28);
    ctx.lineTo(w - 28, h - 62);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function DeskSetup({
  isDay,
  isCoffeeHeld,
  reducedMotion,
  onToggleDayNight,
  onCoffeeClick,
  onKeyboardClick,
  onHoverChange,
  castShadows,
  receiveShadows,
}: DeskSetupProps) {
  const { t } = useLanguage();
  const { gl } = useThree();
  const [hovered, setHovered] = useState<'lamp' | 'teacup' | 'keyboard' | null>(null);
  const steamRefs = useRef<(THREE.Mesh | null)[]>([]);
  const keycapsRef = useRef<THREE.InstancedMesh>(null);
  const rgbBaseRef = useRef<THREE.InstancedMesh>(null);
  const kbFlashRef = useRef(0);

  const anisotropy = useMemo(() => Math.min(8, gl.capabilities.getMaxAnisotropy()), [gl]);

  const keyLayout = useMemo(() => build75KeyLayout(), []);
  const keycapGeom = useMemo(() => buildSculptedKeycapGeometry(), []);
  const { cable: cableGeom, aviatorPos } = useMemo(() => buildCoiledCableGeometry(), []);
  const mugGeom = useMemo(() => buildCoffeeMugGeometry(), []);
  const latteTex = useMemo(() => createLatteArtTexture(anisotropy), [anisotropy]);
  const deskMatTex = useMemo(() => createDeskMatTexture(anisotropy), [anisotropy]);

  useEffect(() => {
    const capMesh = keycapsRef.current;
    const ledMesh = rgbBaseRef.current;
    if (!capMesh || !ledMesh) return;

    keyLayout.forEach((k, i) => {
      const rowTilt = k.row === 0 ? 0.08 : k.row <= 2 ? 0.05 : -0.02;
      _dummy.position.set(k.x, 0.0325, k.z);
      _dummy.rotation.set(rowTilt, 0, 0);
      _dummy.scale.set(k.w, 1, k.d);
      _dummy.updateMatrix();
      capMesh.setMatrixAt(i, _dummy.matrix);

      _dummy.position.set(k.x, 0.0235, k.z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(k.w + 0.0028, 1, k.d + 0.0028);
      _dummy.updateMatrix();
      ledMesh.setMatrixAt(i, _dummy.matrix);

      if (k.role === 'accentCyan') _color.set('#1499B5');
      else if (k.role === 'accentViolet') _color.set('#5C4ED8');
      else if (k.role === 'space') _color.set('#222A3F');
      else if (k.role === 'mod') _color.set('#1D2436');
      else _color.set('#2D364F');
      capMesh.setColorAt(i, _color);

      _color.set(k.row % 2 === 0 ? '#7667FF' : '#20C8E5');
      ledMesh.setColorAt(i, _color);
    });

    capMesh.instanceMatrix.needsUpdate = true;
    if (capMesh.instanceColor) capMesh.instanceColor.needsUpdate = true;
    capMesh.computeBoundingSphere();

    ledMesh.instanceMatrix.needsUpdate = true;
    if (ledMesh.instanceColor) ledMesh.instanceColor.needsUpdate = true;
    ledMesh.computeBoundingSphere();
  }, [keyLayout]);

  useEffect(() => {
    return () => {
      keycapGeom.dispose();
      cableGeom.dispose();
      mugGeom.dispose();
      latteTex.dispose();
      deskMatTex.dispose();
    };
  }, [keycapGeom, cableGeom, mugGeom, latteTex, deskMatTex]);

  const handleEnter = (key: 'lamp' | 'teacup' | 'keyboard', label: string) => {
    setHovered(key);
    onHoverChange(label);
    document.body.style.cursor = 'pointer';
  };

  const handleLeave = () => {
    setHovered(null);
    onHoverChange(null);
    document.body.style.cursor = 'auto';
  };

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = clock.getElapsedTime();

    if (kbFlashRef.current > 0) {
      kbFlashRef.current = Math.max(0, kbFlashRef.current - dt * 2.5);
    }

    // Gentle rising steam above hot coffee (only when mug rests on desk)
    if (!reducedMotion && !isCoffeeHeld) {
      steamRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const cycle = (elapsed * 0.44 + idx * 0.33) % 1;
        mesh.position.y = 0.125 + cycle * 0.22;
        mesh.position.x = Math.sin(elapsed * 1.4 + idx * 2.1) * 0.016 * cycle;
        mesh.position.z = Math.cos(elapsed * 1.1 + idx * 1.7) * 0.012 * cycle;
        const s = 0.65 + cycle * 1.05;
        mesh.scale.set(s, s, s);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - cycle) * Math.min(1, cycle * 4) * 0.34;
      });
    }

    // Animated per-key cyberwave RGB backlighting + bright ripple flash on click!
    const ledMesh = rgbBaseRef.current;
    if (ledMesh && !reducedMotion) {
      const boost = hovered === 'keyboard' ? 1.08 : isDay ? 0.48 : 0.92;
      const flash = kbFlashRef.current;
      for (let i = 0; i < keyLayout.length; i++) {
        const k = keyLayout[i];
        const wave = Math.sin(elapsed * 2.2 - k.x * 11 - k.z * 7) * 0.5 + 0.5;
        const secondary = Math.cos(elapsed * 1.3 + k.x * 6) * 0.5 + 0.5;
        const r = Math.min(1, THREE.MathUtils.lerp(0.12, secondary > 0.6 ? 0.9 : 0.46, wave) * boost + flash * 0.5);
        const g = Math.min(1, THREE.MathUtils.lerp(0.78, 0.32, wave) * boost + flash * 0.8);
        const b = Math.min(1, THREE.MathUtils.lerp(0.92, 1.0, wave * 0.8 + 0.2) * boost + flash);
        _color.setRGB(r, g, b);
        ledMesh.setColorAt(i, _color);
      }
      if (ledMesh.instanceColor) ledMesh.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group name="desk-setup">
      {/* Desk tabletop (top surface at y = 0.78) */}
      <mesh position={[0, 0.755, -1.65]} castShadow={castShadows} receiveShadow={receiveShadows}>
        <boxGeometry args={[2.8, 0.05, 1.05]} />
        <meshStandardMaterial color="#181F33" roughness={0.42} metalness={0.22} />
      </mesh>

      {/* Rear neon edge strip under desk */}
      <mesh position={[0, 0.735, -2.14]}>
        <boxGeometry args={[2.68, 0.022, 0.024]} />
        <meshStandardMaterial
          color="#7667FF"
          emissive="#7667FF"
          emissiveIntensity={isDay ? 0.35 : 1.9}
          toneMapped={false}
        />
      </mesh>

      {/* Front neon edge strip accent */}
      <mesh position={[0, 0.742, -1.122]}>
        <boxGeometry args={[2.56, 0.012, 0.012]} />
        <meshStandardMaterial
          color="#20C8E5"
          emissive="#20C8E5"
          emissiveIntensity={isDay ? 0.25 : 1.1}
          toneMapped={false}
        />
      </mesh>

      {/* 4 Metal Desk Legs */}
      {[
        [-1.26, -1.24],
        [1.26, -1.24],
        [-1.26, -2.06],
        [1.26, -2.06],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.365, lz]} castShadow={castShadows}>
          <boxGeometry args={[0.065, 0.73, 0.065]} />
          <meshStandardMaterial color="#0D121F" roughness={0.38} metalness={0.75} />
        </mesh>
      ))}
      <mesh position={[-1.26, 0.14, -1.65]}>
        <boxGeometry args={[0.04, 0.04, 0.8]} />
        <meshStandardMaterial color="#0D121F" roughness={0.38} metalness={0.75} />
      </mesh>
      <mesh position={[1.26, 0.14, -1.65]}>
        <boxGeometry args={[0.04, 0.04, 0.8]} />
        <meshStandardMaterial color="#0D121F" roughness={0.38} metalness={0.75} />
      </mesh>

      {/* Stitched Extended Desk Mat */}
      <RoundedBox
        args={[1.42, 0.01, 0.5]}
        radius={0.004}
        smoothness={2}
        position={[0.06, 0.785, -1.39]}
        receiveShadow={receiveShadows}
      >
        <meshStandardMaterial map={deskMatTex} roughness={0.9} metalness={0.05} />
      </RoundedBox>

      {/* --- PRO 75% Custom Mechanical RGB Keyboard (Clicking zooms into Mirziyo OS computer!) --- */}
      <group
        position={[-0.08, 0.79, -1.35]}
        onClick={(e) => {
          e.stopPropagation();
          kbFlashRef.current = 1;
          onKeyboardClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleEnter('keyboard', t.room.items.keyboard);
        }}
        onPointerOut={handleLeave}
      >
        <mesh geometry={cableGeom} castShadow={castShadows}>
          <meshStandardMaterial color="#232C44" roughness={0.72} metalness={0.22} />
        </mesh>
        <mesh position={aviatorPos} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.0082, 0.0082, 0.048, 16]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.2} metalness={0.92} />
        </mesh>

        <RoundedBox
          args={[0.515, 0.018, 0.082]}
          radius={0.007}
          smoothness={3}
          position={[0, 0.009, 0.16]}
          rotation={[0.06, 0, 0]}
          castShadow={castShadows}
          receiveShadow={receiveShadows}
        >
          <meshStandardMaterial color="#121826" roughness={0.82} metalness={0.05} />
        </RoundedBox>

        <group position={[0, 0.004, 0]} rotation={[0.1, 0, 0]}>
          <RoundedBox
            args={[0.515, 0.025, 0.222]}
            radius={0.006}
            smoothness={3}
            position={[0, 0.0125, 0]}
            castShadow={castShadows}
            receiveShadow={receiveShadows}
          >
            <meshStandardMaterial
              color="#1A2233"
              roughness={0.3}
              metalness={0.82}
              emissive={hovered === 'keyboard' ? '#20C8E5' : '#000000'}
              emissiveIntensity={hovered === 'keyboard' ? 0.28 : 0}
            />
          </RoundedBox>

          <mesh position={[0, 0.008, 0.111]}>
            <boxGeometry args={[0.48, 0.0045, 0.004]} />
            <meshStandardMaterial
              color="#20C8E5"
              emissive="#20C8E5"
              emissiveIntensity={hovered === 'keyboard' ? 2.5 : isDay ? 0.5 : 1.75}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[-0.258, 0.008, 0]}>
            <boxGeometry args={[0.004, 0.0045, 0.19]} />
            <meshStandardMaterial
              color="#7667FF"
              emissive="#7667FF"
              emissiveIntensity={hovered === 'keyboard' ? 2.5 : isDay ? 0.5 : 1.75}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.258, 0.008, 0]}>
            <boxGeometry args={[0.004, 0.0045, 0.19]} />
            <meshStandardMaterial
              color="#20C8E5"
              emissive="#20C8E5"
              emissiveIntensity={hovered === 'keyboard' ? 2.5 : isDay ? 0.5 : 1.75}
              toneMapped={false}
            />
          </mesh>

          <mesh position={[0, 0.022, 0]}>
            <boxGeometry args={[0.485, 0.004, 0.198]} />
            <meshStandardMaterial color="#0D121E" roughness={0.35} metalness={0.65} />
          </mesh>

          <group position={[0.222, 0.031, -0.081]}>
            <mesh castShadow={castShadows}>
              <cylinderGeometry args={[0.0125, 0.0135, 0.016, 20]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.22} metalness={0.92} />
            </mesh>
            <mesh position={[0, 0.0082, 0]}>
              <cylinderGeometry args={[0.0105, 0.0105, 0.002, 20]} />
              <meshStandardMaterial color="#1E293B" roughness={0.3} metalness={0.75} />
            </mesh>
          </group>

          <instancedMesh
            ref={rgbBaseRef}
            args={[undefined, undefined, keyLayout.length]}
            frustumCulled={false}
          >
            <boxGeometry args={[1, 0.0038, 1]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </instancedMesh>

          <instancedMesh
            ref={keycapsRef}
            args={[keycapGeom, undefined, keyLayout.length]}
            castShadow={castShadows}
            receiveShadow={receiveShadows}
            frustumCulled={false}
          >
            <meshStandardMaterial roughness={0.52} metalness={0.08} />
          </instancedMesh>
        </group>
      </group>

      {/* Ergonomic Wireless Gaming Mouse */}
      <group position={[0.45, 0.79, -1.35]} rotation={[0, -0.08, 0]}>
        <mesh position={[0, 0.019, 0.004]} scale={[0.84, 0.62, 1.38]} castShadow={castShadows}>
          <sphereGeometry args={[0.042, 24, 18]} />
          <meshStandardMaterial color="#171E2F" roughness={0.36} metalness={0.32} />
        </mesh>
        <mesh position={[0, 0.036, -0.025]} rotation={[0.24, 0, 0]}>
          <boxGeometry args={[0.0025, 0.004, 0.042]} />
          <meshStandardMaterial color="#0A0F1A" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.039, -0.024]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.0095, 0.0095, 0.0085, 16]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.25} metalness={0.88} />
        </mesh>
        <mesh position={[0, 0.039, -0.024]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.0095, 0.0014, 8, 20]} />
          <meshStandardMaterial
            color="#20C8E5"
            emissive="#20C8E5"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.033, 0.026]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.012, 0.004, 0.018]} />
          <meshStandardMaterial
            color="#7667FF"
            emissive="#7667FF"
            emissiveIntensity={1.3}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.003, 0.006]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.032, 0.038, 24]} />
          <meshBasicMaterial color="#20C8E5" transparent opacity={isDay ? 0.15 : 0.45} />
        </mesh>
      </group>

      {/* --- Interactive Ceramic Coffee Mug (Click makes Mirziyo drink it!) --- */}
      <group
        position={[0.76, 0.78, -1.35]}
        onClick={(e) => {
          e.stopPropagation();
          onCoffeeClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleEnter('teacup', t.room.items.teacup);
        }}
        onPointerOut={handleLeave}
      >
        {/* Walnut Coaster (always stays flush on desk) */}
        <mesh position={[0, 0.008, 0]}>
          <cylinderGeometry args={[0.08, 0.085, 0.016, 24]} />
          <meshStandardMaterial color="#3F2E22" roughness={0.78} metalness={0.05} />
        </mesh>

        {/* Mug body hides smoothly when picked up into Mirziyo's hand! */}
        <group visible={!isCoffeeHeld}>
          {/* Smooth lathed ceramic mug */}
          <mesh position={[0, 0.015, 0]} geometry={mugGeom} castShadow={castShadows}>
            <meshStandardMaterial
              color="#F1F5F9"
              roughness={0.18}
              metalness={0.08}
              emissive={hovered === 'teacup' ? '#20C8E5' : '#000000'}
              emissiveIntensity={hovered === 'teacup' ? 0.25 : 0}
            />
          </mesh>
          {/* Fixed HORIZONTAL decorative cobalt/cyan rim bands (Math.PI / 2 around X!) */}
          <mesh position={[0, 0.116, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.0525, 0.0032, 8, 28]} />
            <meshStandardMaterial color="#20C8E5" roughness={0.26} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.095, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.0535, 0.002, 8, 28]} />
            <meshStandardMaterial color="#1D4ED8" roughness={0.28} metalness={0.2} />
          </mesh>
          {/* Ergonomic ceramic C-handle on the right side */}
          <mesh position={[0.052, 0.068, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.028, 0.0062, 10, 20, Math.PI]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.2} metalness={0.08} />
          </mesh>
          {/* Rich espresso latte-art surface */}
          <mesh position={[0, 0.106, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.048, 24]} />
            <meshStandardMaterial map={latteTex} roughness={0.14} metalness={0.08} />
          </mesh>
          {/* Rising steam puffs */}
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              ref={(el) => {
                steamRefs.current[i] = el;
              }}
              position={[0, 0.14 + i * 0.08, 0]}
            >
              <sphereGeometry args={[0.02, 8, 8]} />
              <meshBasicMaterial
                color="#F1F5F9"
                transparent
                opacity={reducedMotion ? 0.16 : 0.28}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Interactive Desk Lamp (Click toggles Day / Night) */}
      <group
        position={[-1.12, 0.78, -1.78]}
        onClick={(e) => {
          e.stopPropagation();
          onToggleDayNight();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleEnter('lamp', t.room.items.lamp);
        }}
        onPointerOut={handleLeave}
      >
        <mesh position={[0, 0.018, 0]} castShadow={castShadows}>
          <cylinderGeometry args={[0.11, 0.128, 0.036, 24]} />
          <meshStandardMaterial
            color="#1F2940"
            roughness={0.32}
            metalness={0.7}
            emissive={hovered === 'lamp' ? '#FBBF24' : '#000000'}
            emissiveIntensity={hovered === 'lamp' ? 0.35 : 0}
          />
        </mesh>
        <mesh position={[-0.03, 0.2, -0.02]} rotation={[0.12, 0, 0.22]}>
          <cylinderGeometry args={[0.015, 0.018, 0.38, 12]} />
          <meshStandardMaterial color="#334155" roughness={0.32} metalness={0.76} />
        </mesh>
        <mesh position={[-0.072, 0.378, -0.002]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 0.034, 14]} />
          <meshStandardMaterial color="#475569" roughness={0.28} metalness={0.85} />
        </mesh>
        <mesh position={[0.06, 0.44, 0.04]} rotation={[0.25, 0, -0.68]}>
          <cylinderGeometry args={[0.014, 0.016, 0.32, 12]} />
          <meshStandardMaterial color="#334155" roughness={0.32} metalness={0.76} />
        </mesh>
        <group position={[0.19, 0.48, 0.12]} rotation={[0.32, 0, -0.58]}>
          <mesh castShadow={castShadows}>
            <coneGeometry args={[0.115, 0.135, 22, 1, false]} />
            <meshStandardMaterial
              color="#1E293B"
              roughness={0.38}
              metalness={0.62}
              emissive={hovered === 'lamp' ? '#FDE68A' : '#000000'}
              emissiveIntensity={hovered === 'lamp' ? 0.4 : 0}
            />
          </mesh>
          <mesh position={[0, -0.055, 0]}>
            <sphereGeometry args={[0.044, 16, 14]} />
            <meshStandardMaterial
              color={isDay ? '#CBD5E1' : '#FEF3C7'}
              emissive={isDay ? '#94A3B8' : '#FBBF24'}
              emissiveIntensity={isDay ? 0.15 : hovered === 'lamp' ? 3.2 : 2.4}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
