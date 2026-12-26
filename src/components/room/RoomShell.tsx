import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RoomShellProps {
  isDay: boolean;
  receiveShadows: boolean;
}

export function RoomShell({ isDay, receiveShadows }: RoomShellProps) {
  const floorMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const wallMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const trimMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ledLeftRef = useRef<THREE.MeshStandardMaterial>(null);
  const ledBackRef = useRef<THREE.MeshStandardMaterial>(null);

  const floorTarget = useRef(new THREE.Color());
  const wallTarget = useRef(new THREE.Color());
  const trimTarget = useRef(new THREE.Color());

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    floorTarget.current.set(isDay ? '#4B5568' : '#111625');
    wallTarget.current.set(isDay ? '#CBD5E6' : '#141B2E');
    trimTarget.current.set(isDay ? '#64748B' : '#0B0F1B');

    if (floorMatRef.current) {
      floorMatRef.current.color.lerp(floorTarget.current, 1 - Math.exp(-4 * dt));
    }
    if (wallMatRef.current) {
      wallMatRef.current.color.lerp(wallTarget.current, 1 - Math.exp(-4 * dt));
    }
    if (trimMatRef.current) {
      trimMatRef.current.color.lerp(trimTarget.current, 1 - Math.exp(-4 * dt));
    }
    const neonIntensity = isDay ? 0.55 : 2.1;
    if (ledLeftRef.current) {
      ledLeftRef.current.emissiveIntensity = THREE.MathUtils.damp(
        ledLeftRef.current.emissiveIntensity,
        neonIntensity,
        5,
        dt
      );
    }
    if (ledBackRef.current) {
      ledBackRef.current.emissiveIntensity = THREE.MathUtils.damp(
        ledBackRef.current.emissiveIntensity,
        neonIntensity,
        5,
        dt
      );
    }
  });

  return (
    <group name="room-shell">
      {/* Floor slab (top surface at y = 0) */}
      <mesh position={[0, -0.1, 0.35]} receiveShadow={receiveShadows}>
        <boxGeometry args={[6.6, 0.2, 5.9]} />
        <meshStandardMaterial ref={floorMatRef} color="#111625" roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Subtle floor plank lines */}
      {[-2.2, -1.1, 0, 1.1, 2.2].map((x) => (
        <mesh key={x} position={[x, 0.004, 0.35]} receiveShadow={receiveShadows}>
          <boxGeometry args={[0.02, 0.006, 5.8]} />
          <meshStandardMaterial color="#090D18" roughness={0.95} metalness={0.05} />
        </mesh>
      ))}

      {/* Soft area rug under chair & desk */}
      <group position={[0, 0.015, -0.35]}>
        <mesh receiveShadow={receiveShadows}>
          <boxGeometry args={[3.9, 0.024, 2.85]} />
          <meshStandardMaterial color="#181F36" roughness={0.95} metalness={0.02} />
        </mesh>
        {/* Inner subtle border trim */}
        <mesh position={[0, 0.013, 0]}>
          <boxGeometry args={[3.62, 0.006, 2.58]} />
          <meshStandardMaterial color="#232B47" roughness={0.92} metalness={0.05} />
        </mesh>
      </group>

      {/* Back wall (inner face at z = -2.5) */}
      <mesh position={[0, 1.8, -2.6]} receiveShadow={receiveShadows}>
        <boxGeometry args={[6.6, 3.6, 0.2]} />
        <meshStandardMaterial ref={wallMatRef} color="#141B2E" roughness={0.88} metalness={0.04} />
      </mesh>

      {/* Back wall acoustic panel accents */}
      {[-2.1, -1.65, 1.65, 2.1].map((x) => (
        <mesh key={x} position={[x, 1.65, -2.47]} receiveShadow={receiveShadows}>
          <boxGeometry args={[0.3, 1.8, 0.05]} />
          <meshStandardMaterial color="#1B233B" roughness={0.9} metalness={0.08} />
        </mesh>
      ))}

      {/* Left wall with cutout window: opening z in [-1.7, 0.9], y in [1.15, 2.75] */}
      {/* Bottom apron */}
      <mesh position={[-3.3, 0.575, 0.35]} receiveShadow={receiveShadows}>
        <boxGeometry args={[0.2, 1.15, 5.9]} />
        <meshStandardMaterial color="#141B2E" roughness={0.88} metalness={0.04} />
      </mesh>
      {/* Top lintel */}
      <mesh position={[-3.3, 3.175, 0.35]} receiveShadow={receiveShadows}>
        <boxGeometry args={[0.2, 0.85, 5.9]} />
        <meshStandardMaterial color="#141B2E" roughness={0.88} metalness={0.04} />
      </mesh>
      {/* Back pier (z in [-2.6, -1.7]) */}
      <mesh position={[-3.3, 1.95, -2.15]} receiveShadow={receiveShadows}>
        <boxGeometry args={[0.2, 1.6, 0.9]} />
        <meshStandardMaterial color="#141B2E" roughness={0.88} metalness={0.04} />
      </mesh>
      {/* Front pier (z in [0.9, 3.3]) */}
      <mesh position={[-3.3, 1.95, 2.1]} receiveShadow={receiveShadows}>
        <boxGeometry args={[0.2, 1.6, 2.4]} />
        <meshStandardMaterial color="#141B2E" roughness={0.88} metalness={0.04} />
      </mesh>

      {/* Baseboards */}
      <mesh position={[0, 0.06, -2.47]}>
        <boxGeometry args={[6.4, 0.12, 0.06]} />
        <meshStandardMaterial ref={trimMatRef} color="#0B0F1B" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[-3.17, 0.06, 0.35]}>
        <boxGeometry args={[0.06, 0.12, 5.7]} />
        <meshStandardMaterial color="#0B0F1B" roughness={0.5} metalness={0.3} />
      </mesh>

      {/* Back wall crown LED cove strip (#7667FF) */}
      <mesh position={[0, 3.32, -2.46]}>
        <boxGeometry args={[6.1, 0.04, 0.04]} />
        <meshStandardMaterial
          ref={ledBackRef}
          color="#7667FF"
          emissive="#7667FF"
          emissiveIntensity={2.1}
          toneMapped={false}
        />
      </mesh>

      {/* Left wall crown LED cove strip (#20C8E5) */}
      <mesh position={[-3.16, 3.32, 0.35]}>
        <boxGeometry args={[0.04, 0.04, 5.4]} />
        <meshStandardMaterial
          ref={ledLeftRef}
          color="#20C8E5"
          emissive="#20C8E5"
          emissiveIntensity={2.1}
          toneMapped={false}
        />
      </mesh>

      {/* Subtle corner vertical neon accent bar */}
      <mesh position={[-3.12, 1.65, -2.42]}>
        <boxGeometry args={[0.05, 3.1, 0.05]} />
        <meshStandardMaterial
          color="#7667FF"
          emissive="#7667FF"
          emissiveIntensity={isDay ? 0.45 : 1.7}
          toneMapped={false}
        />
      </mesh>

      {/* Subtle framed geometric poster on right side of back wall */}
      <group position={[2.25, 1.9, -2.45]}>
        <mesh>
          <boxGeometry args={[0.78, 1.0, 0.04]} />
          <meshStandardMaterial color="#0D1220" roughness={0.4} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.68, 0.9]} />
          <meshStandardMaterial color="#161D36" roughness={0.8} metalness={0.05} />
        </mesh>
        {/* Minimalist neon geometric art inside frame */}
        <mesh position={[-0.08, 0.14, 0.03]}>
          <circleGeometry args={[0.16, 24]} />
          <meshStandardMaterial
            color="#7667FF"
            emissive="#7667FF"
            emissiveIntensity={isDay ? 0.25 : 0.9}
          />
        </mesh>
        <mesh position={[0.1, -0.1, 0.032]} rotation={[0, 0, 0.4]}>
          <planeGeometry args={[0.26, 0.26]} />
          <meshStandardMaterial
            color="#20C8E5"
            emissive="#20C8E5"
            emissiveIntensity={isDay ? 0.25 : 0.85}
          />
        </mesh>
      </group>
    </group>
  );
}
