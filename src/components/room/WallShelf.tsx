import { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

interface WallShelfProps {
  isDay: boolean;
  onHoverChange: (label: string | null) => void;
}

export function WallShelf({ isDay, onHoverChange }: WallShelfProps) {
  const { t } = useLanguage();
  const [hovered, setHovered] = useState<'astronaut' | 'plant' | 'neon' | null>(null);

  const handleEnter = (key: 'astronaut' | 'plant' | 'neon', label: string) => {
    setHovered(key);
    onHoverChange(label);
    document.body.style.cursor = 'pointer';
  };

  const handleLeave = () => {
    setHovered(null);
    onHoverChange(null);
    document.body.style.cursor = 'auto';
  };

  const neonGlow = hovered === 'neon' ? 3.2 : isDay ? 0.75 : 2.3;

  return (
    <group name="wall-shelf-group">
      {/* Main floating wall shelf (top surface y = 2.045) */}
      <group position={[0, 2.02, -2.26]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.38, 0.05, 0.42]} />
          <meshStandardMaterial color="#1D2640" roughness={0.55} metalness={0.25} />
        </mesh>
        {/* Shelf edge neon LED strip */}
        <mesh position={[0, -0.028, 0.16]}>
          <boxGeometry args={[2.2, 0.015, 0.02]} />
          <meshStandardMaterial
            color="#20C8E5"
            emissive="#20C8E5"
            emissiveIntensity={isDay ? 0.35 : 1.5}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Center dev books stack */}
      <group position={[0.02, 2.045, -2.26]}>
        <mesh position={[0, 0.032, 0]}>
          <boxGeometry args={[0.36, 0.064, 0.25]} />
          <meshStandardMaterial color="#312E81" roughness={0.75} metalness={0.05} />
        </mesh>
        <mesh position={[0.02, 0.088, 0.01]} rotation={[0, 0.14, 0]}>
          <boxGeometry args={[0.32, 0.048, 0.22]} />
          <meshStandardMaterial color="#155E75" roughness={0.75} metalness={0.05} />
        </mesh>
        <mesh position={[-0.01, 0.132, 0]} rotation={[0, -0.08, 0]}>
          <boxGeometry args={[0.28, 0.04, 0.2]} />
          <meshStandardMaterial color="#4C1D95" roughness={0.75} metalness={0.05} />
        </mesh>
      </group>

      {/* Mini Low-Poly Astronaut Figurine */}
      <group
        position={[-0.78, 2.045, -2.22]}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleEnter('astronaut', t.room.items.astronaut);
        }}
        onPointerOut={handleLeave}
      >
        {/* Pedestal disc */}
        <mesh position={[0, 0.016, 0]}>
          <cylinderGeometry args={[0.13, 0.14, 0.032, 16]} />
          <meshStandardMaterial
            color="#26314F"
            roughness={0.45}
            metalness={0.45}
            emissive={hovered === 'astronaut' ? '#7667FF' : '#000000'}
            emissiveIntensity={hovered === 'astronaut' ? 0.5 : 0}
          />
        </mesh>
        {/* Boots */}
        <mesh position={[-0.045, 0.048, 0.01]}>
          <boxGeometry args={[0.055, 0.036, 0.08]} />
          <meshStandardMaterial color="#64748B" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0.045, 0.048, 0.01]}>
          <boxGeometry args={[0.055, 0.036, 0.08]} />
          <meshStandardMaterial color="#64748B" roughness={0.5} metalness={0.3} />
        </mesh>
        {/* Legs */}
        <mesh position={[-0.045, 0.105, 0]}>
          <cylinderGeometry args={[0.028, 0.03, 0.085, 8]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.55} metalness={0.05} />
        </mesh>
        <mesh position={[0.045, 0.105, 0]}>
          <cylinderGeometry args={[0.028, 0.03, 0.085, 8]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.55} metalness={0.05} />
        </mesh>
        {/* Torso */}
        <mesh position={[0, 0.21, 0]}>
          <boxGeometry args={[0.14, 0.145, 0.095]} />
          <meshStandardMaterial
            color="#F1F5F9"
            roughness={0.48}
            metalness={0.1}
            emissive={hovered === 'astronaut' ? '#7667FF' : '#000000'}
            emissiveIntensity={hovered === 'astronaut' ? 0.35 : 0}
          />
        </mesh>
        {/* Backpack */}
        <mesh position={[0, 0.215, -0.068]}>
          <boxGeometry args={[0.11, 0.13, 0.05]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.5} metalness={0.2} />
        </mesh>
        {/* Chest badge */}
        <mesh position={[0, 0.22, 0.052]}>
          <boxGeometry args={[0.055, 0.04, 0.012]} />
          <meshStandardMaterial color="#20C8E5" emissive="#20C8E5" emissiveIntensity={1.2} />
        </mesh>
        {/* Arms */}
        <mesh position={[-0.095, 0.21, 0]} rotation={[0, 0, 0.25]}>
          <cylinderGeometry args={[0.024, 0.022, 0.11, 8]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.55} />
        </mesh>
        <mesh position={[0.095, 0.245, 0.015]} rotation={[0.4, 0, -2.35]}>
          <cylinderGeometry args={[0.024, 0.022, 0.11, 8]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.55} />
        </mesh>
        {/* Helmet */}
        <mesh position={[0, 0.36, 0]}>
          <sphereGeometry args={[0.098, 16, 16]} />
          <meshStandardMaterial
            color="#F8FAFC"
            roughness={0.25}
            metalness={0.15}
            emissive={hovered === 'astronaut' ? '#20C8E5' : '#000000'}
            emissiveIntensity={hovered === 'astronaut' ? 0.3 : 0}
          />
        </mesh>
        {/* Reflective cyan visor */}
        <mesh position={[0, 0.36, 0.068]} scale={[1, 0.78, 0.55]}>
          <sphereGeometry args={[0.078, 14, 14]} />
          <meshStandardMaterial
            color="#0B2545"
            emissive="#20C8E5"
            emissiveIntensity={0.65}
            roughness={0.08}
            metalness={0.9}
          />
        </mesh>
      </group>

      {/* Low-Poly Potted Plant */}
      <group
        position={[0.82, 2.045, -2.23]}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleEnter('plant', t.room.items.plant);
        }}
        onPointerOut={handleLeave}
      >
        {/* Geometric pot */}
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.115, 0.085, 0.18, 7]} />
          <meshStandardMaterial
            color="#CBD5E1"
            roughness={0.65}
            metalness={0.08}
            emissive={hovered === 'plant' ? '#20C8E5' : '#000000'}
            emissiveIntensity={hovered === 'plant' ? 0.3 : 0}
          />
        </mesh>
        {/* Soil */}
        <mesh position={[0, 0.175, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.02, 7]} />
          <meshStandardMaterial color="#3B2F2F" roughness={0.95} />
        </mesh>
        {/* Stylized leaves */}
        {[
          { rot: [0.35, 0, 0.18] as [number, number, number], h: 0.24, y: 0.28, x: -0.02, z: 0.02, c: '#10B981' },
          { rot: [-0.3, 0.8, -0.25] as [number, number, number], h: 0.21, y: 0.26, x: 0.04, z: -0.02, c: '#059669' },
          { rot: [0.22, 2.0, -0.32] as [number, number, number], h: 0.27, y: 0.3, x: -0.04, z: -0.03, c: '#34D399' },
          { rot: [-0.25, -1.3, 0.22] as [number, number, number], h: 0.2, y: 0.26, x: 0.03, z: 0.03, c: '#047857' },
          { rot: [0.08, 0.3, -0.06] as [number, number, number], h: 0.3, y: 0.32, x: 0, z: 0, c: '#22C55E' },
        ].map((leaf, i) => (
          <mesh key={i} position={[leaf.x, leaf.y, leaf.z]} rotation={leaf.rot}>
            <coneGeometry args={[0.055, leaf.h, 5]} />
            <meshStandardMaterial
              color={leaf.c}
              roughness={0.62}
              metalness={0.04}
              emissive={hovered === 'plant' ? '#10B981' : '#000000'}
              emissiveIntensity={hovered === 'plant' ? 0.45 : 0}
            />
          </mesh>
        ))}
      </group>

      {/* </> Neon Sign mounted on back wall above shelf */}
      <group
        position={[0, 2.66, -2.44]}
        onPointerOver={(e) => {
          e.stopPropagation();
          handleEnter('neon', t.room.items.neonSign);
        }}
        onPointerOut={handleLeave}
      >
        {/* Subtle dark acrylic backing */}
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[1.18, 0.48, 0.028]} />
          <meshStandardMaterial color="#0A0F1E" roughness={0.28} metalness={0.35} />
        </mesh>

        {/* Left angle bracket "<" (#20C8E5) */}
        <group position={[-0.32, 0, 0.02]}>
          <mesh position={[0, 0.075, 0]} rotation={[0, 0, 0.58]}>
            <boxGeometry args={[0.05, 0.22, 0.036]} />
            <meshStandardMaterial
              color="#20C8E5"
              emissive="#20C8E5"
              emissiveIntensity={neonGlow}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, -0.075, 0]} rotation={[0, 0, -0.58]}>
            <boxGeometry args={[0.05, 0.22, 0.036]} />
            <meshStandardMaterial
              color="#20C8E5"
              emissive="#20C8E5"
              emissiveIntensity={neonGlow}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Slash "/" (#7667FF) */}
        <mesh position={[0, 0, 0.02]} rotation={[0, 0, -0.34]}>
          <boxGeometry args={[0.05, 0.36, 0.036]} />
          <meshStandardMaterial
            color="#7667FF"
            emissive="#7667FF"
            emissiveIntensity={neonGlow}
            toneMapped={false}
          />
        </mesh>

        {/* Right angle bracket ">" (#20C8E5) */}
        <group position={[0.32, 0, 0.02]}>
          <mesh position={[0, 0.075, 0]} rotation={[0, 0, -0.58]}>
            <boxGeometry args={[0.05, 0.22, 0.036]} />
            <meshStandardMaterial
              color="#20C8E5"
              emissive="#20C8E5"
              emissiveIntensity={neonGlow}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, -0.075, 0]} rotation={[0, 0, 0.58]}>
            <boxGeometry args={[0.05, 0.22, 0.036]} />
            <meshStandardMaterial
              color="#20C8E5"
              emissive="#20C8E5"
              emissiveIntensity={neonGlow}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
