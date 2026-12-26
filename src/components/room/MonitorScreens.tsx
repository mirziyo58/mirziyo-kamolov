import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useLanguage } from '../../contexts/LanguageContext';

interface MonitorScreensProps {
  reducedMotion: boolean;
  onMonitorClick: (targetPos: THREE.Vector3, lookAtPos: THREE.Vector3) => void;
  onHoverChange: (label: string | null) => void;
  castShadows: boolean;
}

const CODE_LINES = [
  'import { MirziyoOS } from "./core";',
  '',
  'export function Portfolio() {',
  '  const role = "Frontend & Bot Dev";',
  '  const stack = ["React", "TS", "3D"];',
  '',
  '  return (',
  '    <MirziyoOS theme="neon">',
  '      <Hero motto="Build Future" />',
  '      <Room interactive />',
  '    </MirziyoOS>',
  '  );',
  '}',
  '// ready -> click monitor',
];

function drawCodeScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  reducedMotion: boolean
) {
  // Background
  ctx.fillStyle = '#090E1D';
  ctx.fillRect(0, 0, w, h);

  // Subtle top bar
  ctx.fillStyle = '#11182C';
  ctx.fillRect(0, 0, w, 34);
  ctx.fillStyle = '#7667FF';
  ctx.beginPath();
  ctx.arc(20, 17, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20C8E5';
  ctx.beginPath();
  ctx.arc(38, 17, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#64748B';
  ctx.beginPath();
  ctx.arc(56, 17, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText('MirziyoOS.tsx', 82, 22);

  // Typing loop
  const totalChars = CODE_LINES.reduce((acc, l) => acc + l.length + 1, 0);
  const charsShown = reducedMotion
    ? totalChars
    : Math.floor(((elapsed * 18) % (totalChars + 26)));

  let remaining = charsShown;
  ctx.font = '500 16px "JetBrains Mono", monospace';

  const startY = 66;
  const lineH = 22;

  for (let i = 0; i < CODE_LINES.length; i++) {
    const line = CODE_LINES[i];
    if (remaining <= 0) break;

    const visible = line.slice(0, Math.max(0, remaining));
    remaining -= line.length + 1;

    // Line number
    ctx.fillStyle = '#3E4C6E';
    ctx.fillText(String(i + 1).padStart(2, '0'), 14, startY + i * lineH);

    // Simple neon syntax highlight
    let color = '#E2E8F8';
    if (line.startsWith('import') || line.startsWith('export') || line.startsWith('  return')) {
      color = '#7667FF';
    } else if (line.includes('"')) {
      color = '#20C8E5';
    } else if (line.startsWith('//')) {
      color = '#64748B';
    } else if (line.includes('<') || line.includes('>')) {
      color = '#93C5FD';
    }

    ctx.fillStyle = color;
    ctx.fillText(visible, 48, startY + i * lineH);

    // Blinking cursor on active line
    if (!reducedMotion && remaining <= 0 && Math.floor(elapsed * 2.5) % 2 === 0) {
      const width = ctx.measureText(visible).width;
      ctx.fillStyle = '#20C8E5';
      ctx.fillRect(50 + width, startY + i * lineH - 13, 8, 16);
    }
  }
}

function drawOsScreen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  clickLabel: string,
  reducedMotion: boolean
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#090E1E');
  grad.addColorStop(0.55, '#131736');
  grad.addColorStop(1, '#081C2E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Ambient soft glows
  const glow1 = ctx.createRadialGradient(w * 0.25, h * 0.3, 10, w * 0.25, h * 0.3, 180);
  glow1.addColorStop(0, 'rgba(118, 103, 255, 0.38)');
  glow1.addColorStop(1, 'rgba(118, 103, 255, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, w, h);

  const glow2 = ctx.createRadialGradient(w * 0.78, h * 0.75, 10, w * 0.78, h * 0.75, 190);
  glow2.addColorStop(0, 'rgba(32, 200, 229, 0.34)');
  glow2.addColorStop(1, 'rgba(32, 200, 229, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, w, h);

  // Outer frame
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  // Brand title "Mirziyo OS"
  ctx.textAlign = 'center';
  ctx.font = '700 50px "Space Grotesk", sans-serif';
  const textGrad = ctx.createLinearGradient(w * 0.22, 0, w * 0.78, 0);
  textGrad.addColorStop(0, '#9B90FF');
  textGrad.addColorStop(1, '#20C8E5');
  ctx.fillStyle = textGrad;
  ctx.fillText('Mirziyo OS', w / 2, h * 0.45);

  // Blinking prompt ("Bosing" / "Click" / "Нажмите")
  const blinkAlpha = reducedMotion ? 0.95 : 0.35 + (Math.sin(elapsed * 3.8) * 0.5 + 0.5) * 0.65;
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillStyle = `rgba(32, 200, 229, ${blinkAlpha.toFixed(2)})`;
  ctx.fillText(`▸  ${clickLabel.toUpperCase()}  ◂`, w / 2, h * 0.68);
  ctx.textAlign = 'left';
}

export function MonitorScreens({
  reducedMotion,
  onMonitorClick,
  onHoverChange,
  castShadows,
}: MonitorScreensProps) {
  const { t } = useLanguage();
  const [hovered, setHovered] = useState<'code' | 'os' | null>(null);
  const lastDrawRef = useRef(0);

  const codeCanvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    return c;
  }, []);

  const osCanvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    return c;
  }, []);

  const codeTexture = useMemo(() => {
    const tex = new THREE.CanvasTexture(codeCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }, [codeCanvas]);

  const osTexture = useMemo(() => {
    const tex = new THREE.CanvasTexture(osCanvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }, [osCanvas]);

  useEffect(() => {
    const codeCtx = codeCanvas.getContext('2d');
    const osCtx = osCanvas.getContext('2d');
    if (codeCtx) drawCodeScreen(codeCtx, codeCanvas.width, codeCanvas.height, 0, reducedMotion);
    if (osCtx) {
      drawOsScreen(
        osCtx,
        osCanvas.width,
        osCanvas.height,
        0,
        t.room.clickPrompt,
        reducedMotion
      );
    }
    codeTexture.needsUpdate = true;
    osTexture.needsUpdate = true;
  }, [codeCanvas, osCanvas, codeTexture, osTexture, t.room.clickPrompt, reducedMotion]);

  useEffect(() => {
    return () => {
      codeTexture.dispose();
      osTexture.dispose();
    };
  }, [codeTexture, osTexture]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const elapsed = clock.getElapsedTime();
    if (elapsed - lastDrawRef.current < 0.08) return; // ~12fps smooth canvas redraw
    lastDrawRef.current = elapsed;

    const codeCtx = codeCanvas.getContext('2d');
    const osCtx = osCanvas.getContext('2d');
    if (codeCtx) {
      drawCodeScreen(codeCtx, codeCanvas.width, codeCanvas.height, elapsed, reducedMotion);
      codeTexture.needsUpdate = true;
    }
    if (osCtx) {
      drawOsScreen(
        osCtx,
        osCanvas.width,
        osCanvas.height,
        elapsed,
        t.room.clickPrompt,
        reducedMotion
      );
      osTexture.needsUpdate = true;
    }
  });

  const handleEnter = (key: 'code' | 'os', label: string) => {
    setHovered(key);
    onHoverChange(label);
    document.body.style.cursor = 'pointer';
  };

  const handleLeave = () => {
    setHovered(null);
    onHoverChange(null);
    document.body.style.cursor = 'auto';
  };

  return (
    <group name="dual-monitors">
      {/* Left Monitor: Animated Code Editor */}
      <group
        position={[-0.56, 0.78, -1.94]}
        rotation={[0, 0.24, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onMonitorClick(new THREE.Vector3(-0.34, 1.24, -1.02), new THREE.Vector3(-0.56, 1.22, -1.94));
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleEnter('code', t.room.items.codeMonitor);
        }}
        onPointerOut={handleLeave}
      >
        {/* Stand base */}
        <mesh position={[0, 0.012, 0]} castShadow={castShadows}>
          <boxGeometry args={[0.32, 0.024, 0.22]} />
          <meshStandardMaterial color="#121826" roughness={0.35} metalness={0.75} />
        </mesh>
        {/* Stand neck */}
        <mesh position={[0, 0.21, -0.05]} castShadow={castShadows}>
          <boxGeometry args={[0.06, 0.39, 0.045]} />
          <meshStandardMaterial color="#1B2438" roughness={0.35} metalness={0.7} />
        </mesh>
        {/* Monitor bezel */}
        <mesh position={[0, 0.44, 0]} castShadow={castShadows}>
          <boxGeometry args={[0.98, 0.6, 0.048]} />
          <meshStandardMaterial
            color="#0B101D"
            roughness={0.32}
            metalness={0.55}
            emissive={hovered === 'code' ? '#7667FF' : '#000000'}
            emissiveIntensity={hovered === 'code' ? 0.55 : 0}
          />
        </mesh>
        {/* Screen plane */}
        <mesh position={[0, 0.44, 0.027]}>
          <planeGeometry args={[0.91, 0.54]} />
          <meshBasicMaterial map={codeTexture} toneMapped={false} />
        </mesh>
        {/* Back neon accent bar */}
        <mesh position={[0, 0.44, -0.028]}>
          <boxGeometry args={[0.62, 0.03, 0.01]} />
          <meshStandardMaterial
            color="#7667FF"
            emissive="#7667FF"
            emissiveIntensity={hovered === 'code' ? 2.4 : 1.1}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Right Monitor: Glowing Mirziyo OS + Blinking "Bosing" */}
      <group
        position={[0.56, 0.78, -1.94]}
        rotation={[0, -0.24, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onMonitorClick(new THREE.Vector3(0.34, 1.24, -1.02), new THREE.Vector3(0.56, 1.22, -1.94));
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleEnter('os', t.room.items.osMonitor);
        }}
        onPointerOut={handleLeave}
      >
        {/* Stand base */}
        <mesh position={[0, 0.012, 0]} castShadow={castShadows}>
          <boxGeometry args={[0.32, 0.024, 0.22]} />
          <meshStandardMaterial color="#121826" roughness={0.35} metalness={0.75} />
        </mesh>
        {/* Stand neck */}
        <mesh position={[0, 0.21, -0.05]} castShadow={castShadows}>
          <boxGeometry args={[0.06, 0.39, 0.045]} />
          <meshStandardMaterial color="#1B2438" roughness={0.35} metalness={0.7} />
        </mesh>
        {/* Monitor bezel */}
        <mesh position={[0, 0.44, 0]} castShadow={castShadows}>
          <boxGeometry args={[0.98, 0.6, 0.048]} />
          <meshStandardMaterial
            color="#0B101D"
            roughness={0.32}
            metalness={0.55}
            emissive={hovered === 'os' ? '#20C8E5' : '#000000'}
            emissiveIntensity={hovered === 'os' ? 0.65 : 0}
          />
        </mesh>
        {/* Screen plane */}
        <mesh position={[0, 0.44, 0.027]}>
          <planeGeometry args={[0.91, 0.54]} />
          <meshBasicMaterial map={osTexture} toneMapped={false} />
        </mesh>
        {/* Back neon accent bar */}
        <mesh position={[0, 0.44, -0.028]}>
          <boxGeometry args={[0.62, 0.03, 0.01]} />
          <meshStandardMaterial
            color="#20C8E5"
            emissive="#20C8E5"
            emissiveIntensity={hovered === 'os' ? 2.4 : 1.1}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
