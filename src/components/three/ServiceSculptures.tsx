import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { createVerticalReelTexture } from '../../lib/textures';

interface ServiceSculpturesProps {
  activeServiceId: string | null;
  onSelectService: (id: string) => void;
}

/** 01. Video Editing: Floating multi-track NLE timeline with scrubbing playhead */
function TimelineSculpture({ highlighted }: { highlighted: boolean }) {
  const playheadRef = useRef<THREE.Group>(null);

  const clips = useMemo(
    () => [
      { y: 0.36, x: -0.62, w: 0.85, color: '#f4a950' },
      { y: 0.36, x: 0.35, w: 0.92, color: '#e87a4a' },
      { y: 0.12, x: -0.35, w: 1.38, color: '#58b8d9' },
      { y: 0.12, x: 0.65, w: 0.56, color: '#3b8ea5' },
      { y: -0.12, x: -0.78, w: 0.55, color: '#9cc8de' },
      { y: -0.12, x: 0.15, w: 1.15, color: '#f4a950' },
      { y: -0.36, x: -0.1, w: 1.75, color: '#42b883' },
    ],
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (playheadRef.current) {
      playheadRef.current.position.x = Math.sin(t * 0.75) * 0.88;
    }
  });

  return (
    <group>
      {/* Glass timeline backplate */}
      <RoundedBox args={[2.3, 1.25, 0.08]} radius={0.05} smoothness={3}>
        <meshStandardMaterial
          color="#101319"
          metalness={0.78}
          roughness={0.28}
          emissive={highlighted ? '#f4a950' : '#000000'}
          emissiveIntensity={highlighted ? 0.12 : 0}
        />
      </RoundedBox>
      {/* Track clip blocks */}
      {clips.map((c, i) => (
        <RoundedBox
          key={i}
          args={[c.w, 0.16, 0.09]}
          radius={0.025}
          position={[c.x, c.y, 0.07]}
        >
          <meshStandardMaterial
            color={c.color}
            emissive={c.color}
            emissiveIntensity={highlighted ? 0.95 : 0.42}
            roughness={0.25}
            metalness={0.35}
          />
        </RoundedBox>
      ))}
      {/* Scrubbing playhead */}
      <group ref={playheadRef} position={[0, 0, 0.15]}>
        <mesh>
          <boxGeometry args={[0.028, 1.28, 0.03]} />
          <meshStandardMaterial
            color="#ff5e3a"
            emissive="#ff5e3a"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.64, 0]}>
          <boxGeometry args={[0.14, 0.1, 0.05]} />
          <meshStandardMaterial color="#f4a950" emissive="#f4a950" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </group>
  );
}

/** 02. Color Grading: 3-Way DaVinci-style cinema color wheels */
function ColorWheelsSculpture({ highlighted }: { highlighted: boolean }) {
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const wheelMeta = [
    { x: -0.78, y: -0.05, color: '#58b8d9', label: 'LIFT' },
    { x: 0, y: 0.25, color: '#e2c799', label: 'GAMMA' },
    { x: 0.78, y: -0.05, color: '#f4a950', label: 'GAIN' },
  ];

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    wheelRefs.current.forEach((g, idx) => {
      if (g) {
        g.rotation.z = t * (0.28 + idx * 0.08);
      }
    });
  });

  return (
    <group>
      {wheelMeta.map((w, i) => (
        <group key={w.label} position={[w.x, w.y, 0]} rotation={[0.35, 0, 0]}>
          {/* Outer anodized dial ring */}
          <group
            ref={(el) => {
              wheelRefs.current[i] = el;
            }}
          >
            <mesh>
              <torusGeometry args={[0.34, 0.048, 20, 48]} />
              <meshStandardMaterial
                color="#1c2028"
                metalness={0.92}
                roughness={0.22}
              />
            </mesh>
            {/* Accent index tick */}
            <mesh position={[0, 0.34, 0.04]}>
              <boxGeometry args={[0.04, 0.09, 0.03]} />
              <meshStandardMaterial
                color={w.color}
                emissive={w.color}
                emissiveIntensity={highlighted ? 1.5 : 0.7}
              />
            </mesh>
          </group>
          {/* Glowing inner ring */}
          <mesh>
            <torusGeometry args={[0.25, 0.015, 16, 48]} />
            <meshStandardMaterial
              color={w.color}
              emissive={w.color}
              emissiveIntensity={highlighted ? 1.35 : 0.55}
              toneMapped={false}
            />
          </mesh>
          {/* Optical trackball */}
          <mesh position={[Math.sin(i + 1) * 0.04, Math.cos(i) * 0.04, 0.05]}>
            <sphereGeometry args={[0.18, 32, 32]} />
            <meshPhysicalMaterial
              color={w.color}
              roughness={0.08}
              metalness={0.18}
              clearcoat={1}
              clearcoatRoughness={0.05}
              emissive={w.color}
              emissiveIntensity={0.2}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** 03. Motion Graphics: Nested brushed-chrome icosahedron + gyroscopic rings */
function MotionSculpture({ highlighted }: { highlighted: boolean }) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.45;
      coreRef.current.rotation.x += delta * 0.28;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 0.5;
      ring1Ref.current.rotation.z = t * 0.22;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -t * 0.42;
      ring2Ref.current.rotation.x = Math.PI * 0.3;
    }
  });

  return (
    <group>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.48, 0]} />
        <meshStandardMaterial
          color="#b8c0cc"
          metalness={0.94}
          roughness={0.16}
          emissive="#f4a950"
          emissiveIntensity={highlighted ? 0.35 : 0.06}
        />
      </mesh>
      <mesh ref={ring1Ref}>
        <torusGeometry args={[0.78, 0.018, 16, 64]} />
        <meshStandardMaterial
          color="#e2c799"
          emissive="#e2c799"
          emissiveIntensity={highlighted ? 1.2 : 0.45}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[0.98, 0.014, 16, 64]} />
        <meshStandardMaterial
          color="#58b8d9"
          emissive="#58b8d9"
          emissiveIntensity={highlighted ? 1.1 : 0.38}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

/** 04. Sound Design: Live animated 3D audio waveform visualizer */
function SoundWaveformSculpture({ highlighted }: { highlighted: boolean }) {
  const barRefs = useRef<(THREE.Mesh | null)[]>([]);
  const barCount = 19;

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < barCount; i++) {
      const m = barRefs.current[i];
      if (!m) continue;
      const envelope = 1 - Math.abs((i - (barCount - 1) / 2) / ((barCount - 1) / 2));
      const h =
        0.18 +
        (Math.sin(t * 3.4 + i * 0.58) * 0.5 + 0.5) * 0.95 * (0.45 + envelope * 0.65) +
        (Math.cos(t * 1.9 + i * 1.2) * 0.5 + 0.5) * 0.28;
      m.scale.y = h;
    }
  });

  return (
    <group>
      {Array.from({ length: barCount }, (_, i) => {
        const x = (i - (barCount - 1) / 2) * 0.115;
        const isWarm = Math.abs(i - 9) < 4;
        return (
          <mesh
            key={i}
            ref={(el) => {
              barRefs.current[i] = el;
            }}
            position={[x, 0, 0]}
          >
            <boxGeometry args={[0.068, 1, 0.12]} />
            <meshStandardMaterial
              color={isWarm ? '#f4a950' : '#58b8d9'}
              emissive={isWarm ? '#e87a4a' : '#58b8d9'}
              emissiveIntensity={highlighted ? 1.15 : 0.48}
              metalness={0.45}
              roughness={0.28}
            />
          </mesh>
        );
      })}
    </group>
  );
}

/** 05. Vertical Reels: Cluster of 3 floating 9:16 cinema displays */
function VerticalReelsSculpture({ highlighted }: { highlighted: boolean }) {
  const textures = useMemo(
    () => [
      createVerticalReelTexture('KINETIC', 'BRAND LAUNCH', '#f4a950', '#1e130c', '#3c2416'),
      createVerticalReelTexture('NOCTURNE', 'SOUND CUT', '#58b8d9', '#091520', '#1c3a4c'),
      createVerticalReelTexture('PULSE', '60FPS EDIT', '#e87a4a', '#180d12', '#381e22'),
    ],
    []
  );

  const offsets: { x: number; y: number; z: number; ry: number }[] = [
    { x: -0.68, y: -0.05, z: -0.18, ry: 0.25 },
    { x: 0, y: 0.14, z: 0.15, ry: 0 },
    { x: 0.68, y: -0.08, z: -0.18, ry: -0.25 },
  ];

  return (
    <group>
      {offsets.map((o, i) => (
        <group key={i} position={[o.x, o.y, o.z]} rotation={[0, o.ry, 0]}>
          <RoundedBox args={[0.62, 1.08, 0.055]} radius={0.04} smoothness={3}>
            <meshStandardMaterial
              color="#14171d"
              metalness={0.85}
              roughness={0.24}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[0.56, 1.0]} />
            <meshStandardMaterial
              map={textures[i]}
              emissive="#ffffff"
              emissiveMap={textures[i]}
              emissiveIntensity={highlighted ? 1.0 : 0.68}
              roughness={0.14}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function ServiceSculptures({
  activeServiceId,
  onSelectService,
}: ServiceSculpturesProps) {
  const stations = useMemo(
    () => [
      { id: 'editing', pos: [-6.4, 1.65, -24.5] as [number, number, number], rotY: 0.28 },
      { id: 'grading', pos: [-3.2, 2.05, -25.8] as [number, number, number], rotY: 0.14 },
      { id: 'motion', pos: [0, 1.6, -26.4] as [number, number, number], rotY: 0 },
      { id: 'sound', pos: [3.2, 2.05, -25.8] as [number, number, number], rotY: -0.14 },
      { id: 'reels', pos: [6.4, 1.65, -24.5] as [number, number, number], rotY: -0.28 },
    ],
    []
  );

  const groupRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    stations.forEach((s, i) => {
      const g = groupRefs.current[i];
      if (!g) return;
      const isSelected = activeServiceId === s.id;
      const targetY = s.pos[1] + Math.sin(t * 0.7 + i * 1.1) * 0.1 + (isSelected ? 0.22 : 0);
      const targetScale = isSelected ? 1.18 : 1.0;
      g.position.y = THREE.MathUtils.damp(g.position.y, targetY, 4, delta);
      g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, targetScale, 4, delta));
    });
  });

  return (
    <group>
      {stations.map((s, idx) => {
        const isSelected = activeServiceId === s.id;
        return (
          <group
            key={s.id}
            ref={(el) => {
              groupRefs.current[idx] = el;
            }}
            position={s.pos}
            rotation={[0, s.rotY, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectService(s.id);
            }}
            onPointerOver={() => {
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Subtle pedestal floor halo */}
            <mesh position={[0, -2.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.92, 0.98, 48]} />
              <meshBasicMaterial
                color={isSelected ? '#f4a950' : '#58b8d9'}
                transparent
                opacity={isSelected ? 0.45 : 0.14}
              />
            </mesh>

            {s.id === 'editing' && <TimelineSculpture highlighted={isSelected} />}
            {s.id === 'grading' && <ColorWheelsSculpture highlighted={isSelected} />}
            {s.id === 'motion' && <MotionSculpture highlighted={isSelected} />}
            {s.id === 'sound' && <SoundWaveformSculpture highlighted={isSelected} />}
            {s.id === 'reels' && <VerticalReelsSculpture highlighted={isSelected} />}
          </group>
        );
      })}
    </group>
  );
}
