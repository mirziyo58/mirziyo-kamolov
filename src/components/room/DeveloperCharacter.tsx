import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useLanguage } from '../../contexts/LanguageContext';
import { createCharacterFaceTexture } from './characterFaceCanvas';

export type CoffeePhase = 'idle' | 'reaching' | 'sipping' | 'returning';

export interface DeveloperCharacterProps {
  /** Optional URL to swap the procedural avatar with a real .glb model later via useGLTF */
  modelUrl?: string;
  isWaving: boolean;
  coffeePhase: CoffeePhase;
  reducedMotion: boolean;
  onClick: () => void;
  onHoverChange: (label: string | null) => void;
  castShadows: boolean;
}

// Palette tuned directly to Mirziyo's portrait: warm golden-tan skin, dark espresso hair,
// black zip-up track jacket with crisp white shoulder/sleeve stripes over black tee.
const SKIN_BASE = '#E0AF8C';
const SKIN_SHADE = '#C99573';
const HAIR_DARK = '#161314';
const JACKET_BLACK = '#14171F';
const STRIPE_WHITE = '#E8ECF2';
const PANTS_COLOR = '#12151E';
const SHOE_BODY = '#171B24';
const SHOE_SOLE = '#E2E6EC';
const CHAIR_SHELL = '#111622';
const CHAIR_LEATHER = '#171D2D';
const CHAIR_ACCENT = '#1F273B';
const METAL_CHROME = '#CBD5E1';
const METAL_DARK = '#1E2536';

/**
 * Smooth frontal spherical shell with planar UVs so the crisp painted face
 * sits flush across the head surface with zero distortion or seam.
 */
function buildFaceShellGeometry(radius = 0.163, halfW = 0.122, halfH = 0.126, segs = 28) {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segs; iy++) {
    const v = iy / segs;
    const y = (v * 2 - 1) * halfH;
    for (let ix = 0; ix <= segs; ix++) {
      const u = ix / segs;
      const x = (u * 2 - 1) * halfW;

      const rSq = x * x + y * y;
      const maxR = radius * 0.96;
      let px = x;
      let py = y;
      if (rSq > maxR * maxR) {
        const s = maxR / Math.sqrt(rSq);
        px *= s;
        py *= s;
      }
      const pz = Math.sqrt(Math.max(0.0001, radius * radius - px * px - py * py));

      positions.push(px, py, pz);
      const invLen = 1 / Math.sqrt(px * px + py * py + pz * pz);
      normals.push(px * invLen, py * invLen, pz * invLen);
      uvs.push(u, v);
    }
  }

  const row = segs + 1;
  for (let iy = 0; iy < segs; iy++) {
    for (let ix = 0; ix < segs; ix++) {
      const a = iy * row + ix;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Sleek, smooth sculpted anime fringe curved across the forehead (zero bubble balls!).
 */
function buildSleekFringeGeometry(radius = 0.168) {
  const shape = new THREE.Shape();
  // Top arc above hairline
  shape.moveTo(-0.145, 0.042);
  shape.quadraticCurveTo(0, 0.115, 0.145, 0.042);
  // Swept pointed anime bangs across forehead matching Mirziyo's portrait
  shape.lineTo(0.132, -0.025);
  shape.quadraticCurveTo(0.105, -0.008, 0.088, -0.036);
  shape.quadraticCurveTo(0.062, -0.014, 0.038, -0.042);
  shape.quadraticCurveTo(0.008, -0.016, -0.018, -0.044);
  shape.quadraticCurveTo(-0.048, -0.018, -0.078, -0.038);
  shape.quadraticCurveTo(-0.108, -0.012, -0.132, -0.028);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 3,
    curveSegments: 14,
  });

  // Gently wrap X-Y vertices onto the front curvature of the head sphere
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const wrapZ = Math.sqrt(Math.max(0.01, radius * radius - x * x * 0.88 - y * y * 0.42));
    pos.setZ(i, wrapZ - 0.025 + z * 0.65);
  }
  geom.computeVertexNormals();
  return geom;
}

/** Tapered smooth sideburn lock hugging left or right temple. */
function buildSideburnGeometry(side: -1 | 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.075);
  shape.lineTo(side * 0.044, 0.062);
  shape.quadraticCurveTo(side * 0.036, 0.005, side * 0.012, -0.052);
  shape.quadraticCurveTo(-side * 0.008, -0.01, -side * 0.018, 0.06);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geom.center();
  return geom;
}

/** Smooth silky dark hair procedural CanvasTexture (directional strand sheen). */
function createHairTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = HAIR_DARK;
    ctx.fillRect(0, 0, w, h);

    // Subtle directional dark-brown hair strands for natural sheen
    let seed = 3141;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 220; i++) {
      const x = rnd() * w;
      const shade = 22 + Math.floor(rnd() * 30);
      ctx.strokeStyle = `rgb(${shade + 8}, ${shade + 2}, ${shade})`;
      ctx.lineWidth = 0.8 + rnd() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.quadraticCurveTo(x + (rnd() - 0.5) * 14, h * 0.5, x + (rnd() - 0.5) * 10, h);
      ctx.stroke();
    }

    // Gentle soft glossy hair highlight band across crown
    const sheen = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.52);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.5, 'rgba(130, 105, 92, 0.14)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, h * 0.25, w, h * 0.27);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Crisp front track-jacket CanvasTexture matching Mirziyo's portrait:
 * matte black tee inside open zip-up jacket, fine silver zipper teeth & pull,
 * subtle fabric shading, and crisp white diagonal side trim.
 */
function createJacketFrontTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Base sleek dark track jacket fabric
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1A1E28');
    bg.addColorStop(0.5, '#141720');
    bg.addColorStop(1, '#10131B');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle matte black inner crew-neck t-shirt exposed in center V-gap
    ctx.fillStyle = '#0D0F14';
    ctx.beginPath();
    ctx.moveTo(w * 0.34, 0);
    ctx.lineTo(w * 0.66, 0);
    ctx.lineTo(w * 0.56, h);
    ctx.lineTo(w * 0.44, h);
    ctx.closePath();
    ctx.fill();

    // Soft curved t-shirt neckline shadow near top
    const neckGrad = ctx.createRadialGradient(w * 0.5, 22, 12, w * 0.5, 22, 108);
    neckGrad.addColorStop(0, 'rgba(0,0,0,0.65)');
    neckGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = neckGrad;
    ctx.fillRect(w * 0.25, 0, w * 0.5, 130);

    // Crisp white diagonal athletic geometric chevron accents near lower sides (matches portrait!)
    ctx.fillStyle = '#E5E9F0';
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.92);
    ctx.lineTo(w * 0.22, h * 0.62);
    ctx.lineTo(w * 0.34, h * 0.92);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w * 0.92, h * 0.92);
    ctx.lineTo(w * 0.78, h * 0.62);
    ctx.lineTo(w * 0.66, h * 0.92);
    ctx.closePath();
    ctx.fill();

    // Subtle jacket seam highlights framing zipper edges
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w * 0.34, 0);
    ctx.lineTo(w * 0.44, h);
    ctx.moveTo(w * 0.66, 0);
    ctx.lineTo(w * 0.56, h);
    ctx.stroke();

    // Fine metallic silver zipper teeth along both jacket opening edges
    const drawZipper = (x1: number, x2: number) => {
      const steps = 44;
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const zx = THREE.MathUtils.lerp(x1, x2, t);
        const zy = t * h;
        ctx.fillStyle = i % 2 === 0 ? '#CBD5E1' : '#64748B';
        ctx.fillRect(zx - 5, zy, 10, 5);
      }
    };
    drawZipper(w * 0.345, w * 0.445);
    drawZipper(w * 0.655, w * 0.555);

    // Metallic zipper pull tab on left zipper edge
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(w * 0.36, h * 0.25, 11, 24);
    ctx.fillStyle = '#334155';
    ctx.fillRect(w * 0.363, h * 0.26, 5, 10);

    // Subtle chest fabric crease shadows for realistic depth
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.24);
    ctx.quadraticCurveTo(w * 0.24, h * 0.45, w * 0.28, h * 0.72);
    ctx.moveTo(w * 0.86, h * 0.24);
    ctx.quadraticCurveTo(w * 0.76, h * 0.45, w * 0.72, h * 0.72);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

/** Contoured racing gaming chair backrest silhouette with side wings and shoulder contour. */
function buildChairBackGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.21, -0.37);
  shape.lineTo(0.21, -0.37);
  shape.quadraticCurveTo(0.255, -0.36, 0.25, -0.26);
  shape.lineTo(0.235, -0.02);
  shape.quadraticCurveTo(0.275, 0.08, 0.255, 0.19);
  shape.quadraticCurveTo(0.23, 0.27, 0.16, 0.305);
  shape.lineTo(0.135, 0.38);
  shape.quadraticCurveTo(0.125, 0.425, 0.075, 0.425);
  shape.lineTo(-0.075, 0.425);
  shape.quadraticCurveTo(-0.125, 0.425, -0.135, 0.38);
  shape.lineTo(-0.16, 0.305);
  shape.quadraticCurveTo(-0.23, 0.27, -0.255, 0.19);
  shape.quadraticCurveTo(-0.275, 0.08, -0.235, -0.02);
  shape.lineTo(-0.25, -0.26);
  shape.quadraticCurveTo(-0.255, -0.36, -0.21, -0.37);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.068,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geom.center();
  return geom;
}

/** Curved armrest L-support bracket tube. */
function buildArmrestSupportGeometry(side: -1 | 1) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.17, 0.01),
    new THREE.Vector3(side * 0.065, -0.165, 0.01),
    new THREE.Vector3(side * 0.088, -0.115, 0.008),
    new THREE.Vector3(side * 0.088, 0.0, 0.004),
  ]);
  return new THREE.TubeGeometry(curve, 18, 0.017, 10, false);
}

/** Stand-up open track jacket collar curving cleanly around the back and sides of the neck. */
function buildTrackCollarGeometry() {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.08, 0.0),
    new THREE.Vector2(0.094, 0.0),
    new THREE.Vector2(0.096, 0.044),
    new THREE.Vector2(0.088, 0.052),
    new THREE.Vector2(0.079, 0.048),
    new THREE.Vector2(0.077, 0.0),
  ];
  const geom = new THREE.LatheGeometry(points, 28, Math.PI * 0.24, Math.PI * 1.52);
  geom.rotateY(Math.PI);
  return geom;
}

/** Sculpted stylized hand with palm, thumb, and tapered fingers. */
function StylizedHand({
  side,
  typingPose,
  holdingMug,
  castShadows,
}: {
  side: -1 | 1;
  typingPose: boolean;
  holdingMug?: boolean;
  castShadows: boolean;
}) {
  const fingerCurl = holdingMug ? 1.05 : typingPose ? 0.42 : 0.08;
  return (
    <group rotation={[typingPose ? 0.14 : 0, side * 0.08, 0]}>
      <RoundedBox
        args={[0.054, 0.025, 0.062]}
        radius={0.011}
        smoothness={3}
        position={[0, 0, 0.027]}
        castShadow={castShadows}
      >
        <meshStandardMaterial color={SKIN_BASE} roughness={0.62} />
      </RoundedBox>
      {[-0.019, -0.006, 0.007, 0.019].map((fx, i) => (
        <mesh
          key={i}
          position={[fx, holdingMug ? -0.014 : -0.006, holdingMug ? 0.058 : 0.066]}
          rotation={[fingerCurl, 0, 0]}
          castShadow={castShadows}
        >
          <capsuleGeometry args={[0.007, i === 1 || i === 2 ? 0.026 : 0.021, 6, 10]} />
          <meshStandardMaterial color={SKIN_BASE} roughness={0.62} />
        </mesh>
      ))}
      <mesh
        position={[-side * 0.031, -0.002, 0.026]}
        rotation={[0.25, -side * 0.45, side * 0.62]}
      >
        <capsuleGeometry args={[0.008, 0.022, 6, 10]} />
        <meshStandardMaterial color={SKIN_SHADE} roughness={0.62} />
      </mesh>
    </group>
  );
}

/** Matching handheld ceramic coffee mug shown cleanly in Mirziyo's hand while sipping! */
function HandheldCoffeeMug({ castShadows }: { castShadows: boolean }) {
  return (
    <group position={[0.018, -0.012, 0.062]} rotation={[Math.PI / 2, 0, 0.25]}>
      {/* Mug body */}
      <mesh castShadow={castShadows}>
        <cylinderGeometry args={[0.048, 0.042, 0.088, 22]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.2} metalness={0.08} />
      </mesh>
      {/* Sleek HORIZONTAL cobalt/cyan rim accent */}
      <mesh position={[0, 0.042, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.0465, 0.0032, 8, 24]} />
        <meshStandardMaterial color="#20C8E5" roughness={0.24} metalness={0.28} />
      </mesh>
      {/* Espresso coffee surface */}
      <mesh position={[0, 0.036, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.042, 20]} />
        <meshStandardMaterial color="#5C3218" roughness={0.14} />
      </mesh>
      {/* Curved C-handle */}
      <mesh position={[0.048, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.025, 0.0055, 8, 18, Math.PI]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.08} />
      </mesh>
    </group>
  );
}

export function DeveloperCharacter({
  isWaving,
  coffeePhase,
  reducedMotion,
  onClick,
  onHoverChange,
  castShadows,
}: DeveloperCharacterProps) {
  const { t } = useLanguage();
  const { gl } = useThree();
  const [hovered, setHovered] = useState(false);

  const swivelRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const faceMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);
  const rightHandRef = useRef<THREE.Group>(null);
  const handheldMugRef = useRef<THREE.Group>(null);

  const lastTexKeyRef = useRef<'open' | 'smile' | 'blink' | 'happyClosed'>('open');

  const anisotropy = useMemo(() => Math.min(8, gl.capabilities.getMaxAnisotropy()), [gl]);

  const faceGeometry = useMemo(() => buildFaceShellGeometry(0.163, 0.122, 0.126, 28), []);
  const fringeGeometry = useMemo(() => buildSleekFringeGeometry(0.167), []);
  const sideburnLeft = useMemo(() => buildSideburnGeometry(-1), []);
  const sideburnRight = useMemo(() => buildSideburnGeometry(1), []);
  const chairBackGeometry = useMemo(() => buildChairBackGeometry(), []);
  const collarGeometry = useMemo(() => buildTrackCollarGeometry(), []);
  const armSupportLeft = useMemo(() => buildArmrestSupportGeometry(-1), []);
  const armSupportRight = useMemo(() => buildArmrestSupportGeometry(1), []);

  const hairTexture = useMemo(() => createHairTexture(anisotropy), [anisotropy]);
  const jacketFrontTexture = useMemo(() => createJacketFrontTexture(anisotropy), [anisotropy]);

  const faceTextures = useMemo(() => {
    return {
      open: createCharacterFaceTexture({ blink: false, smile: false, anisotropy }),
      smile: createCharacterFaceTexture({ blink: false, smile: true, anisotropy }),
      blink: createCharacterFaceTexture({ blink: true, smile: false, anisotropy }),
      happyClosed: createCharacterFaceTexture({
        blink: false,
        smile: true,
        happyClosed: true,
        anisotropy,
      }),
    };
  }, [anisotropy]);

  useEffect(() => {
    return () => {
      faceGeometry.dispose();
      fringeGeometry.dispose();
      sideburnLeft.dispose();
      sideburnRight.dispose();
      chairBackGeometry.dispose();
      collarGeometry.dispose();
      armSupportLeft.dispose();
      armSupportRight.dispose();
      hairTexture.dispose();
      jacketFrontTexture.dispose();
      faceTextures.open.dispose();
      faceTextures.smile.dispose();
      faceTextures.blink.dispose();
      faceTextures.happyClosed.dispose();
    };
  }, [
    faceGeometry,
    fringeGeometry,
    sideburnLeft,
    sideburnRight,
    chairBackGeometry,
    collarGeometry,
    armSupportLeft,
    armSupportRight,
    hairTexture,
    jacketFrontTexture,
    faceTextures,
  ]);

  const isHoldingMug = coffeePhase === 'sipping' || coffeePhase === 'returning';
  const isDrinking = coffeePhase !== 'idle';

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = clock.getElapsedTime();

    // Swivel chair + character smoothly: PI faces desk (-Z), slight right turn for coffee, 0.34 waves at camera
    if (swivelRef.current) {
      const targetRotY = isWaving
        ? 0.34
        : isDrinking
          ? Math.PI - 0.28
          : Math.PI;
      swivelRef.current.rotation.y = reducedMotion
        ? targetRotY
        : THREE.MathUtils.damp(swivelRef.current.rotation.y, targetRotY, 4.5, dt);
    }

    // Subtle breathing + gentle focus lean when typing or relaxed posture when sipping coffee
    if (torsoRef.current) {
      const breath = reducedMotion ? 0 : Math.sin(elapsed * 2.1) * 0.007;
      const targetLean = isWaving ? -0.02 : coffeePhase === 'sipping' ? -0.05 : 0.13;
      torsoRef.current.position.y = 0.635 + breath;
      torsoRef.current.rotation.x = reducedMotion
        ? targetLean
        : THREE.MathUtils.damp(torsoRef.current.rotation.x, targetLean, 5, dt);
    }

    // Natural head glances at monitors, warm wave gaze, or happy head tilt back while sipping coffee
    if (headRef.current) {
      const sipTilt = coffeePhase === 'sipping' ? -0.22 : 0;
      const headPitch = reducedMotion
        ? sipTilt
        : isWaving
          ? -0.03
          : coffeePhase === 'sipping'
            ? sipTilt + Math.sin(elapsed * 3) * 0.025
            : coffeePhase === 'reaching' || coffeePhase === 'returning'
              ? 0.14
              : 0.04 + Math.sin(elapsed * 1.2) * 0.02;
      const headYaw = reducedMotion
        ? 0
        : isWaving
          ? 0.08
          : isDrinking
            ? -0.18
            : Math.sin(elapsed * 0.72) * 0.14;
      headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, headPitch, 6, dt);
      headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, headYaw, 6, dt);
    }

    // Crisp texture-swapped expressions: blink, wave smile, or happy closed-eye coffee sip!
    const blinkCycle = elapsed % 4.2;
    const isBlinking = !reducedMotion && blinkCycle > 4.04;
    const nextKey: 'open' | 'smile' | 'blink' | 'happyClosed' =
      coffeePhase === 'sipping'
        ? 'happyClosed'
        : isBlinking
          ? 'blink'
          : isWaving
            ? 'smile'
            : 'open';
    if (faceMatRef.current && lastTexKeyRef.current !== nextKey) {
      lastTexKeyRef.current = nextKey;
      faceMatRef.current.map = faceTextures[nextKey];
      faceMatRef.current.needsUpdate = true;
    }

    // Arm on desk-right side (local -X = world +X, right next to the coffee mug!):
    // Types on keyboard, OR reaches out to coffee mug, lifts to mouth & tilts to sip, then sets it back!
    if (leftShoulderRef.current && leftElbowRef.current) {
      let sx = -0.82;
      let sy = 0.24;
      let sz = -0.16;
      let ex = -1.24;
      let ey = -0.18;
      let ez = 0;

      if (isWaving) {
        sx = -0.18;
        sy = 0.1;
        sz = -0.14;
        ex = -0.95;
        ey = -0.15;
      } else if (coffeePhase === 'reaching' || coffeePhase === 'returning') {
        // Reach smoothly out toward the coffee mug on the desk coaster!
        sx = -0.96;
        sy = -0.45;
        sz = -0.32;
        ex = -0.68;
        ey = 0.08;
      } else if (coffeePhase === 'sipping') {
        // Bring coffee mug gracefully up to mouth & tilt gently to take a sip!
        const sipWave = reducedMotion ? 0 : Math.sin(elapsed * 2.8) * 0.04;
        sx = -1.22 + sipWave;
        sy = 0.42;
        sz = -0.08;
        ex = -2.02 - sipWave * 0.5;
        ey = 0.34;
        ez = -0.14;
      } else {
        const typeL = reducedMotion ? 0 : Math.sin(elapsed * 10.5) * 0.045;
        const typeEL = reducedMotion ? 0 : Math.cos(elapsed * 14.0) * 0.05;
        sx += typeL * 0.45;
        ex += typeEL;
      }

      leftShoulderRef.current.rotation.x = THREE.MathUtils.damp(
        leftShoulderRef.current.rotation.x,
        sx,
        6.5,
        dt
      );
      leftShoulderRef.current.rotation.y = THREE.MathUtils.damp(
        leftShoulderRef.current.rotation.y,
        sy,
        6.5,
        dt
      );
      leftShoulderRef.current.rotation.z = THREE.MathUtils.damp(
        leftShoulderRef.current.rotation.z,
        sz,
        6.5,
        dt
      );
      leftElbowRef.current.rotation.x = THREE.MathUtils.damp(
        leftElbowRef.current.rotation.x,
        ex,
        7.5,
        dt
      );
      leftElbowRef.current.rotation.y = THREE.MathUtils.damp(
        leftElbowRef.current.rotation.y,
        ey,
        7.5,
        dt
      );
      leftElbowRef.current.rotation.z = THREE.MathUtils.damp(
        leftElbowRef.current.rotation.z,
        ez,
        7.5,
        dt
      );
    }

    // Gentle sip tilt on the handheld mug so it tips toward lips naturally
    if (handheldMugRef.current) {
      const mugTiltX = coffeePhase === 'sipping' ? -0.52 : 0;
      handheldMugRef.current.rotation.x = THREE.MathUtils.damp(
        handheldMugRef.current.rotation.x,
        mugTiltX,
        7,
        dt
      );
    }

    // Other arm (local +X = desk-left side): types on keyboard or waves cleanly outward when greeting
    if (rightShoulderRef.current && rightElbowRef.current && rightHandRef.current) {
      if (isWaving) {
        const wave = reducedMotion ? 0.2 : Math.sin(elapsed * 8.5) * 0.28;
        rightShoulderRef.current.rotation.x = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.x,
          -0.24,
          7,
          dt
        );
        rightShoulderRef.current.rotation.z = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.z,
          1.96,
          7,
          dt
        );
        rightShoulderRef.current.rotation.y = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.y,
          -0.12,
          7,
          dt
        );
        rightElbowRef.current.rotation.x = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.x,
          -0.4,
          8,
          dt
        );
        rightElbowRef.current.rotation.z = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.z,
          0.32 + wave,
          12,
          dt
        );
        rightHandRef.current.rotation.z = THREE.MathUtils.damp(
          rightHandRef.current.rotation.z,
          wave * 0.35,
          12,
          dt
        );
      } else {
        const typeR = reducedMotion || isDrinking ? 0 : Math.cos(elapsed * 11.2 + 0.9) * 0.045;
        const typeER = reducedMotion || isDrinking ? 0 : Math.sin(elapsed * 15.0 + 0.4) * 0.05;
        rightShoulderRef.current.rotation.x = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.x,
          isDrinking ? -0.34 : -0.8 + typeR * 0.45,
          7,
          dt
        );
        rightShoulderRef.current.rotation.z = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.z,
          0.16,
          7,
          dt
        );
        rightShoulderRef.current.rotation.y = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.y,
          -0.22,
          7,
          dt
        );
        rightElbowRef.current.rotation.x = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.x,
          isDrinking ? -0.95 : -1.24 + typeER,
          9,
          dt
        );
        rightElbowRef.current.rotation.z = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.z,
          0,
          9,
          dt
        );
        rightHandRef.current.rotation.z = THREE.MathUtils.damp(
          rightHandRef.current.rotation.z,
          0,
          9,
          dt
        );
      }
    }
  });

  return (
    <group
      name="mirziyo-character-station"
      position={[0, 0, -0.82]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHoverChange(t.room.items.character);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        onHoverChange(null);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Static 5-star sculpted aluminum caster base */}
      <group position={[0, 0.065, 0]}>
        <mesh position={[0, 0.02, 0]} castShadow={castShadows}>
          <cylinderGeometry args={[0.056, 0.066, 0.058, 20]} />
          <meshStandardMaterial color={METAL_DARK} roughness={0.32} metalness={0.78} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => {
          const angle = (i / 5) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh position={[0, 0.008, 0.175]} rotation={[0.09, 0, 0]} castShadow={castShadows}>
                <boxGeometry args={[0.044, 0.03, 0.31]} />
                <meshStandardMaterial color={METAL_DARK} roughness={0.32} metalness={0.78} />
              </mesh>
              <mesh position={[0, 0.024, 0.17]} rotation={[0.09, 0, 0]}>
                <boxGeometry args={[0.016, 0.006, 0.25]} />
                <meshStandardMaterial color="#3B475F" roughness={0.28} metalness={0.86} />
              </mesh>
              <mesh position={[0, -0.022, 0.31]}>
                <cylinderGeometry args={[0.01, 0.01, 0.034, 10]} />
                <meshStandardMaterial color={METAL_CHROME} roughness={0.22} metalness={0.9} />
              </mesh>
              <group position={[0, -0.035, 0.31]} rotation={[0, 0, Math.PI / 2]}>
                <mesh position={[0, -0.016, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.014, 16]} />
                  <meshStandardMaterial color="#0A0D14" roughness={0.68} metalness={0.2} />
                </mesh>
                <mesh position={[0, 0.016, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.014, 16]} />
                  <meshStandardMaterial color="#0A0D14" roughness={0.68} metalness={0.2} />
                </mesh>
                <mesh>
                  <cylinderGeometry args={[0.014, 0.014, 0.042, 12]} />
                  <meshStandardMaterial color="#475569" roughness={0.3} metalness={0.82} />
                </mesh>
              </group>
            </group>
          );
        })}
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.034, 0.04, 0.15, 18]} />
          <meshStandardMaterial color="#111724" roughness={0.42} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.21, 18]} />
          <meshStandardMaterial color={METAL_CHROME} roughness={0.18} metalness={0.95} />
        </mesh>
        <RoundedBox args={[0.22, 0.052, 0.2]} radius={0.012} smoothness={2} position={[0, 0.365, -0.01]}>
          <meshStandardMaterial color={METAL_DARK} roughness={0.38} metalness={0.72} />
        </RoundedBox>
      </group>

      {/* Swiveling Ergonomic Racing Gaming Chair + Seated Developer */}
      <group ref={swivelRef} rotation={[0, Math.PI, 0]}>
        {/* Seat Cushion with side bolsters */}
        <group position={[0, 0.455, 0.02]}>
          <RoundedBox
            args={[0.46, 0.088, 0.48]}
            radius={0.032}
            smoothness={4}
            castShadow={castShadows}
            receiveShadow
          >
            <meshStandardMaterial color={CHAIR_LEATHER} roughness={0.72} metalness={0.08} />
          </RoundedBox>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.242, 0.028, 0]} rotation={[0, 0, -side * 0.22]}>
              <RoundedBox
                args={[0.095, 0.072, 0.46]}
                radius={0.028}
                smoothness={3}
                castShadow={castShadows}
              >
                <meshStandardMaterial color={CHAIR_SHELL} roughness={0.62} metalness={0.16} />
              </RoundedBox>
              <mesh position={[side * 0.044, -0.008, 0]}>
                <boxGeometry args={[0.01, 0.014, 0.39]} />
                <meshStandardMaterial
                  color={side < 0 ? '#7667FF' : '#20C8E5'}
                  emissive={side < 0 ? '#7667FF' : '#20C8E5'}
                  emissiveIntensity={1.1}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Curved L-Shaped Armrests */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.215, 0.59, 0.02]}>
            <mesh geometry={side < 0 ? armSupportLeft : armSupportRight} castShadow={castShadows}>
              <meshStandardMaterial color={METAL_DARK} roughness={0.35} metalness={0.78} />
            </mesh>
            <RoundedBox
              args={[0.078, 0.032, 0.25]}
              radius={0.013}
              smoothness={3}
              position={[side * 0.088, 0.016, 0.02]}
              castShadow={castShadows}
            >
              <meshStandardMaterial color="#0F1420" roughness={0.58} metalness={0.15} />
            </RoundedBox>
          </group>
        ))}

        {/* Backrest metal hinge spine */}
        <RoundedBox
          args={[0.14, 0.14, 0.06]}
          radius={0.016}
          smoothness={2}
          position={[0, 0.49, -0.22]}
          castShadow={castShadows}
        >
          <meshStandardMaterial color={METAL_DARK} roughness={0.36} metalness={0.72} />
        </RoundedBox>

        {/* Contoured Racing Backrest */}
        <group position={[0, 0.905, -0.215]} rotation={[-0.1, 0, 0]}>
          <mesh geometry={chairBackGeometry} castShadow={castShadows} receiveShadow>
            <meshStandardMaterial color={CHAIR_SHELL} roughness={0.68} metalness={0.16} />
          </mesh>
          <RoundedBox
            args={[0.31, 0.61, 0.042]}
            radius={0.02}
            smoothness={3}
            position={[0, -0.02, 0.044]}
          >
            <meshStandardMaterial color={CHAIR_LEATHER} roughness={0.76} metalness={0.06} />
          </RoundedBox>
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh
                position={[side * 0.195, 0.04, 0.052]}
                rotation={[0, -side * 0.28, -side * 0.05]}
                castShadow={castShadows}
              >
                <capsuleGeometry args={[0.042, 0.48, 8, 14]} />
                <meshStandardMaterial color={CHAIR_ACCENT} roughness={0.62} metalness={0.14} />
              </mesh>
              <mesh position={[side * 0.158, 0.03, 0.068]} rotation={[0, 0, -side * 0.05]}>
                <boxGeometry args={[0.012, 0.56, 0.008]} />
                <meshStandardMaterial
                  color={side < 0 ? '#7667FF' : '#20C8E5'}
                  emissive={side < 0 ? '#7667FF' : '#20C8E5'}
                  emissiveIntensity={0.85}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
          {[-0.072, 0.072].map((ex, i) => (
            <RoundedBox
              key={i}
              args={[0.076, 0.044, 0.02]}
              radius={0.008}
              smoothness={2}
              position={[ex, 0.24, 0.06]}
            >
              <meshStandardMaterial color="#0A0D15" roughness={0.42} metalness={0.5} />
            </RoundedBox>
          ))}
          <RoundedBox
            args={[0.28, 0.125, 0.068]}
            radius={0.028}
            smoothness={3}
            position={[0, -0.22, 0.074]}
          >
            <meshStandardMaterial color="#1D2436" roughness={0.78} />
          </RoundedBox>
          <RoundedBox
            args={[0.25, 0.12, 0.072]}
            radius={0.032}
            smoothness={3}
            position={[0, 0.34, 0.072]}
          >
            <meshStandardMaterial color="#1D2436" roughness={0.8} />
          </RoundedBox>
        </group>

        {/* --- Refined Stylized 3D Mirziyo Avatar --- */}
        <group name="mirziyo-stylized-avatar">
          {/* Seated legs & athletic sneakers */}
          {[-0.1, 0.1].map((lx, i) => (
            <group key={i}>
              <mesh
                position={[lx, 0.525, 0.14]}
                rotation={[Math.PI / 2, 0, 0]}
                castShadow={castShadows}
              >
                <capsuleGeometry args={[0.065, 0.21, 8, 16]} />
                <meshStandardMaterial color={PANTS_COLOR} roughness={0.74} metalness={0.06} />
              </mesh>
              <mesh position={[lx, 0.51, 0.268]} castShadow={castShadows}>
                <sphereGeometry args={[0.061, 14, 14]} />
                <meshStandardMaterial color={PANTS_COLOR} roughness={0.74} metalness={0.06} />
              </mesh>
              <mesh position={[lx, 0.29, 0.278]} castShadow={castShadows}>
                <capsuleGeometry args={[0.052, 0.31, 8, 16]} />
                <meshStandardMaterial color={PANTS_COLOR} roughness={0.74} metalness={0.06} />
              </mesh>
              <group position={[lx, 0.058, 0.325]}>
                <RoundedBox
                  args={[0.096, 0.026, 0.185]}
                  radius={0.01}
                  smoothness={2}
                  position={[0, -0.028, 0.012]}
                >
                  <meshStandardMaterial color={SHOE_SOLE} roughness={0.62} />
                </RoundedBox>
                <RoundedBox
                  args={[0.092, 0.058, 0.17]}
                  radius={0.022}
                  smoothness={3}
                  position={[0, 0.008, 0.005]}
                  castShadow={castShadows}
                >
                  <meshStandardMaterial color={SHOE_BODY} roughness={0.55} metalness={0.14} />
                </RoundedBox>
                <mesh position={[lx < 0 ? -0.047 : 0.047, 0.006, 0.01]}>
                  <boxGeometry args={[0.004, 0.016, 0.08]} />
                  <meshStandardMaterial color={STRIPE_WHITE} roughness={0.6} />
                </mesh>
              </group>
            </group>
          ))}

          {/* Sleek Contoured Breathing Torso (Clean textured Black Zip-Up Track Jacket!) */}
          <group ref={torsoRef} position={[0, 0.635, -0.01]}>
            <RoundedBox
              args={[0.31, 0.34, 0.195]}
              radius={0.068}
              smoothness={4}
              position={[0, 0.155, 0]}
              castShadow={castShadows}
            >
              <meshStandardMaterial
                color={JACKET_BLACK}
                roughness={0.68}
                metalness={0.08}
                emissive={hovered ? '#20C8E5' : '#000000'}
                emissiveIntensity={hovered ? 0.06 : 0}
              />
            </RoundedBox>

            {/* Flush high-detail painted front track-jacket texture (tee + zipper + white trim!) */}
            <mesh position={[0, 0.155, 0.099]}>
              <planeGeometry args={[0.245, 0.295]} />
              <meshStandardMaterial
                map={jacketFrontTexture}
                roughness={0.64}
                metalness={0.1}
                polygonOffset
                polygonOffsetFactor={-1}
                polygonOffsetUnits={-1}
              />
            </mesh>

            {/* Lower waist rib-knit hem */}
            <RoundedBox
              args={[0.295, 0.046, 0.185]}
              radius={0.022}
              smoothness={3}
              position={[0, 0.0, 0]}
            >
              <meshStandardMaterial color="#0D1016" roughness={0.82} />
            </RoundedBox>

            {/* Seamless pelvis/hip bridge */}
            <RoundedBox
              args={[0.285, 0.12, 0.2]}
              radius={0.052}
              smoothness={3}
              position={[0, -0.072, 0.01]}
              castShadow={castShadows}
            >
              <meshStandardMaterial color={PANTS_COLOR} roughness={0.74} metalness={0.06} />
            </RoundedBox>

            {/* Smooth sloped shoulder bridge */}
            <mesh position={[0, 0.305, 0]} scale={[1.18, 0.42, 0.72]} castShadow={castShadows}>
              <sphereGeometry args={[0.14, 24, 18]} />
              <meshStandardMaterial color={JACKET_BLACK} roughness={0.68} metalness={0.08} />
            </mesh>

            {/* Iconic 3 crisp white athletic shoulder stripes flush on left & right shoulders */}
            {[-1, 1].map((side) => (
              <group key={side}>
                {[-0.022, 0, 0.022].map((sz, si) => (
                  <mesh
                    key={si}
                    position={[side * 0.125, 0.34, sz]}
                    rotation={[0, 0, -side * 0.24]}
                  >
                    <boxGeometry args={[0.115, 0.006, 0.011]} />
                    <meshStandardMaterial color={STRIPE_WHITE} roughness={0.55} />
                  </mesh>
                ))}
              </group>
            ))}

            {/* Stand-up curved track jacket collar */}
            <mesh position={[0, 0.322, -0.008]} geometry={collarGeometry}>
              <meshStandardMaterial
                color={JACKET_BLACK}
                roughness={0.68}
                metalness={0.08}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Smooth neck */}
            <mesh position={[0, 0.382, 0.0]}>
              <cylinderGeometry args={[0.054, 0.062, 0.1, 20]} />
              <meshStandardMaterial color={SKIN_SHADE} roughness={0.66} />
            </mesh>

            {/* Desk-Right Arm (local -X = world +X, holds & sips coffee mug when clicked!) */}
            <group ref={leftShoulderRef} position={[-0.172, 0.285, 0.012]}>
              <mesh castShadow={castShadows}>
                <sphereGeometry args={[0.048, 18, 16]} />
                <meshStandardMaterial color={JACKET_BLACK} roughness={0.68} metalness={0.08} />
              </mesh>
              <mesh position={[0, -0.112, 0]} castShadow={castShadows}>
                <capsuleGeometry args={[0.043, 0.155, 8, 14]} />
                <meshStandardMaterial color={JACKET_BLACK} roughness={0.68} metalness={0.08} />
              </mesh>
              {[-0.016, 0, 0.016].map((sz, si) => (
                <mesh key={si} position={[-0.042, -0.11, sz]}>
                  <boxGeometry args={[0.005, 0.19, 0.009]} />
                  <meshStandardMaterial color={STRIPE_WHITE} roughness={0.55} />
                </mesh>
              ))}
              <group ref={leftElbowRef} position={[0, -0.215, 0]}>
                <mesh castShadow={castShadows}>
                  <sphereGeometry args={[0.041, 14, 14]} />
                  <meshStandardMaterial color={JACKET_BLACK} roughness={0.68} metalness={0.08} />
                </mesh>
                <mesh position={[0, -0.118, 0]} castShadow={castShadows}>
                  <capsuleGeometry args={[0.038, 0.165, 8, 14]} />
                  <meshStandardMaterial color={JACKET_BLACK} roughness={0.68} metalness={0.08} />
                </mesh>
                {[-0.015, 0, 0.015].map((sz, si) => (
                  <mesh key={si} position={[-0.038, -0.11, sz]}>
                    <boxGeometry args={[0.005, 0.185, 0.008]} />
                    <meshStandardMaterial color={STRIPE_WHITE} roughness={0.55} />
                  </mesh>
                ))}
                {/* Ribbed cuff */}
                <mesh position={[0, -0.222, 0]}>
                  <cylinderGeometry args={[0.035, 0.031, 0.025, 14]} />
                  <meshStandardMaterial color="#0D1016" roughness={0.82} />
                </mesh>
                {/* Sleek silver wristwatch (dial tucked cleanly flush against strap) */}
                <mesh position={[0, -0.244, 0]}>
                  <cylinderGeometry args={[0.034, 0.034, 0.013, 18]} />
                  <meshStandardMaterial color={METAL_CHROME} roughness={0.18} metalness={0.94} />
                </mesh>
                <mesh position={[0, -0.244, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.013, 0.013, 0.006, 16]} />
                  <meshStandardMaterial color="#0E1420" roughness={0.12} metalness={0.85} />
                </mesh>
                {/* Hand + optional handheld coffee mug during sip/return */}
                <group position={[0, -0.256, 0.0]} rotation={[Math.PI / 2, 0, 0]}>
                  <StylizedHand
                    side={-1}
                    typingPose={!isWaving && !isHoldingMug}
                    holdingMug={isHoldingMug}
                    castShadows={castShadows}
                  />
                  {isHoldingMug && (
                    <group ref={handheldMugRef}>
                      <HandheldCoffeeMug castShadows={castShadows} />
                    </group>
                  )}
                </group>
              </group>
            </group>

            {/* Desk-Left Arm (local +X = world -X, types or waves happily at camera) */}
            <group ref={rightShoulderRef} position={[0.172, 0.285, 0.012]}>
              <mesh castShadow={castShadows}>
                <sphereGeometry args={[0.048, 18, 16]} />
                <meshStandardMaterial color={JACKET_BLACK} roughness={0.68} metalness={0.08} />
              </mesh>
              <mesh position={[0, -0.112, 0]} castShadow={castShadows}>
                <capsuleGeometry args={[0.043, 0.155, 8, 14]} />
                <meshStandardMaterial color={JACKET_BLACK} roughness={0.68} metalness={0.08} />
              </mesh>
              {[-0.016, 0, 0.016].map((sz, si) => (
                <mesh key={si} position={[0.042, -0.11, sz]}>
                  <boxGeometry args={[0.005, 0.19, 0.009]} />
                  <meshStandardMaterial color={STRIPE_WHITE} roughness={0.55} />
                </mesh>
              ))}
              <group ref={rightElbowRef} position={[0, -0.215, 0]}>
                <mesh castShadow={castShadows}>
                  <sphereGeometry args={[0.041, 14, 14]} />
                  <meshStandardMaterial color={JACKET_BLACK} roughness={0.68} metalness={0.08} />
                </mesh>
                <mesh position={[0, -0.118, 0]} castShadow={castShadows}>
                  <capsuleGeometry args={[0.038, 0.165, 8, 14]} />
                  <meshStandardMaterial color={JACKET_BLACK} roughness={0.68} metalness={0.08} />
                </mesh>
                {[-0.015, 0, 0.015].map((sz, si) => (
                  <mesh key={si} position={[0.038, -0.11, sz]}>
                    <boxGeometry args={[0.005, 0.185, 0.008]} />
                    <meshStandardMaterial color={STRIPE_WHITE} roughness={0.55} />
                  </mesh>
                ))}
                <mesh position={[0, -0.222, 0]}>
                  <cylinderGeometry args={[0.035, 0.031, 0.025, 14]} />
                  <meshStandardMaterial color="#0D1016" roughness={0.82} />
                </mesh>
                <group
                  ref={rightHandRef}
                  position={[0, -0.256, 0]}
                  rotation={[isWaving ? Math.PI * 0.42 : Math.PI / 2, 0, 0]}
                >
                  <StylizedHand side={1} typingPose={!isWaving} castShadows={castShadows} />
                </group>
              </group>
            </group>

            {/* --- Warm Natural Head + Sleek Brushed Anime Hair --- */}
            <group ref={headRef} position={[0, 0.555, 0.012]}>
              {/* Gentle warm key fill light (keeps golden skin tone natural, never chalky!) */}
              <pointLight
                position={[0, 0.04, 0.55]}
                color="#FFE8D6"
                intensity={isWaving || isDrinking ? 0.4 : 0.2}
                distance={1.6}
                decay={2}
              />

              {/* Smooth contoured head */}
              <mesh scale={[0.93, 1.03, 0.96]} castShadow={castShadows}>
                <sphereGeometry args={[0.16, 36, 36]} />
                <meshStandardMaterial color={SKIN_BASE} roughness={0.64} metalness={0.0} />
              </mesh>

              {/* Sculpted proportional ears */}
              {[-1, 1].map((side) => (
                <group
                  key={side}
                  position={[side * 0.145, -0.012, -0.01]}
                  rotation={[0, side * 0.16, 0]}
                >
                  <mesh scale={[0.42, 0.92, 0.7]}>
                    <sphereGeometry args={[0.036, 16, 14]} />
                    <meshStandardMaterial color={SKIN_SHADE} roughness={0.66} />
                  </mesh>
                  <mesh position={[side * 0.005, 0, 0.006]} scale={[0.3, 0.6, 0.42]}>
                    <sphereGeometry args={[0.022, 12, 10]} />
                    <meshStandardMaterial color="#B6805F" roughness={0.8} />
                  </mesh>
                </group>
              ))}

              {/* Subtle soft nose bridge */}
              <mesh position={[0, -0.014, 0.145]} scale={[0.68, 0.85, 0.42]}>
                <sphereGeometry args={[0.013, 14, 12]} />
                <meshStandardMaterial color={SKIN_BASE} roughness={0.64} />
              </mesh>

              {/* Crisp seamless painted face texture */}
              <mesh geometry={faceGeometry} scale={[0.93, 1.03, 0.96]} position={[0, 0, 0.001]}>
                <meshStandardMaterial
                  ref={faceMatRef}
                  map={faceTextures.open}
                  transparent
                  alphaTest={0.01}
                  roughness={0.64}
                  metalness={0.0}
                  polygonOffset
                  polygonOffsetFactor={-2}
                  polygonOffsetUnits={-2}
                />
              </mesh>

              {/* Sleek, Smooth Anime-Styled Hair (ZERO bubble spheres!) */}
              <group name="sleek-anime-hair">
                {/* Fitted smooth crown dome with subtle silky hair strand sheen */}
                <mesh position={[0, 0.036, -0.012]} scale={[0.97, 1.02, 1.01]}>
                  <sphereGeometry args={[0.162, 36, 26, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                  <meshStandardMaterial
                    map={hairTexture}
                    roughness={0.68}
                    metalness={0.08}
                  />
                </mesh>
                {/* Clean smooth back occipital shell */}
                <mesh position={[0, 0.002, -0.056]} scale={[0.93, 0.98, 0.92]}>
                  <sphereGeometry args={[0.15, 28, 22]} />
                  <meshStandardMaterial
                    map={hairTexture}
                    roughness={0.72}
                    metalness={0.06}
                  />
                </mesh>
                {/* Smooth tapered nape hugging lower back of head */}
                <mesh position={[0, -0.072, -0.086]} scale={[0.82, 0.56, 0.64]}>
                  <sphereGeometry args={[0.118, 22, 16]} />
                  <meshStandardMaterial color={HAIR_DARK} roughness={0.76} />
                </mesh>
                {/* Single sleek curved brushed fringe sweeping smoothly across forehead */}
                <mesh
                  geometry={fringeGeometry}
                  position={[0, 0.09, -0.004]}
                  rotation={[0.06, 0, 0]}
                  scale={[0.93, 1.0, 0.96]}
                  castShadow={castShadows}
                >
                  <meshStandardMaterial
                    map={hairTexture}
                    roughness={0.66}
                    metalness={0.08}
                  />
                </mesh>
                {/* Clean sleek curved sideburns hugging temples */}
                <mesh
                  geometry={sideburnLeft}
                  position={[-0.136, 0.036, 0.024]}
                  rotation={[0, -0.26, 0]}
                >
                  <meshStandardMaterial color={HAIR_DARK} roughness={0.72} />
                </mesh>
                <mesh
                  geometry={sideburnRight}
                  position={[0.136, 0.036, 0.024]}
                  rotation={[0, 0.26, 0]}
                >
                  <meshStandardMaterial color={HAIR_DARK} roughness={0.72} />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* Localized Speech Bubble when waving OR sipping coffee */}
        {(isWaving || coffeePhase === 'sipping') && (
          <Html
            position={[0.1, 1.56, 0.1]}
            center
            distanceFactor={6}
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap rounded-2xl border border-[#20C8E5]/60 bg-[#0D1426]/95 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#7667FF]/30">
              {coffeePhase === 'sipping' ? t.room.coffeeSip : t.room.greeting}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
