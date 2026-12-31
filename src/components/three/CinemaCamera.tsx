import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  createCarbonTexture,
  createDirectorMonitorTexture,
  createKnurledBumpTexture,
  createLensBarrelTexture,
  createWalnutTexture,
} from '../../lib/textures';

interface CinemaCameraProps {
  onSelect?: () => void;
  introProgressRef?: React.MutableRefObject<number>;
  scrollProgressRef?: React.MutableRefObject<number>;
  position?: [number, number, number];
  scale?: number;
}

export function CinemaCamera({
  onSelect,
  introProgressRef,
  scrollProgressRef,
  position = [0, 1.35, 0],
  scale = 1.15,
}: CinemaCameraProps) {
  const groupRef = useRef<THREE.Group>(null);
  const tallyRef = useRef<THREE.MeshStandardMaterial>(null);
  const focusRingRef = useRef<THREE.Mesh>(null);
  const sweepLightRef = useRef<THREE.PointLight>(null);
  const [hovered, setHovered] = useState(false);

  const textures = useMemo(() => {
    return {
      barrel: createLensBarrelTexture(),
      knurl: createKnurledBumpTexture(),
      walnut: createWalnutTexture(),
      carbon: createCarbonTexture(),
      monitor: createDirectorMonitorTexture(),
    };
  }, []);

  // Precompute 9 aperture iris blade angles
  const irisBlades = useMemo(() => {
    return Array.from({ length: 9 }, (_, i) => (i / 9) * Math.PI * 2);
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const g = groupRef.current;
    if (!g) return;

    const intro = introProgressRef ? introProgressRef.current : 1;
    const scroll = scrollProgressRef ? scrollProgressRef.current : 0;

    // Gentle floating motion + subtle mouse-controlled inspection
    const pointerX = state.pointer.x;
    const pointerY = state.pointer.y;

    const heroTilt = THREE.MathUtils.clamp(1 - scroll * 2.2, 0, 1);
    const targetRotY =
      pointerX * (0.28 * heroTilt + 0.14) + Math.sin(t * 0.28) * 0.12 - (1 - intro) * 0.35;
    const targetRotX =
      -pointerY * (0.14 * heroTilt + 0.06) + Math.cos(t * 0.22) * 0.035;

    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetRotY, 3.2, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetRotX, 3.2, delta);
    g.position.y = position[1] + Math.sin(t * 0.55) * 0.07;

    // Slow subtle focus gear breathing
    if (focusRingRef.current) {
      focusRingRef.current.rotation.z = Math.sin(t * 0.35) * 0.18;
    }

    // Subtle REC tally pulse
    if (tallyRef.current) {
      const pulse = 1.4 + Math.sin(t * 3.1) * 0.7;
      tallyRef.current.emissiveIntensity = hovered ? pulse + 1.1 : pulse;
    }

    // Intro lens sweep glint light
    if (sweepLightRef.current) {
      const sweepPhase = THREE.MathUtils.clamp((intro - 0.1) / 0.65, 0, 1);
      sweepLightRef.current.position.x = THREE.MathUtils.lerp(-2.2, 2.2, sweepPhase);
      sweepLightRef.current.intensity = hovered
        ? 4.2
        : 2.4 + Math.sin(sweepPhase * Math.PI) * 3.0;
    }
  });

  const handleOver = () => {
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
    >
      {/* Subtle animated optical sweep light across the front glass */}
      <pointLight
        ref={sweepLightRef}
        position={[0.8, 0.35, 2.35]}
        intensity={2.8}
        distance={5.5}
        color="#ffd4a0"
      />

      {/* ========== MAIN MACHINED CAMERA BODY ========== */}
      <RoundedBox args={[1.42, 1.18, 2.02]} radius={0.07} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#14161a" metalness={0.72} roughness={0.34} />
      </RoundedBox>

      {/* Recessed matte top deck plate */}
      <RoundedBox
        args={[1.18, 0.08, 1.72]}
        radius={0.02}
        smoothness={3}
        position={[0, 0.6, -0.02]}
        castShadow
      >
        <meshStandardMaterial color="#1e2127" metalness={0.82} roughness={0.28} />
      </RoundedBox>

      {/* Side cooling louver fins (left & right) */}
      {[-0.72, 0.72].map((sideX, sIdx) => (
        <group key={sIdx} position={[sideX, 0.02, -0.1]}>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[0, -0.22 + i * 0.085, 0]} castShadow>
              <boxGeometry args={[0.04, 0.032, 0.92]} />
              <meshStandardMaterial color="#0b0d10" metalness={0.65} roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Subtle gold/tungsten cinema accent badge on right side */}
      <mesh position={[0.715, 0.38, 0.42]}>
        <boxGeometry args={[0.012, 0.055, 0.42]} />
        <meshStandardMaterial
          color="#f4a950"
          metalness={0.85}
          roughness={0.22}
          emissive="#f4a950"
          emissiveIntensity={hovered ? 0.85 : 0.25}
        />
      </mesh>

      {/* ========== TOP ARTICULATED HANDLE & COLD SHOE ========== */}
      <group position={[0, 0.94, 0.05]}>
        {/* Handle bar */}
        <RoundedBox args={[0.24, 0.14, 1.48]} radius={0.04} smoothness={3} castShadow>
          <meshStandardMaterial color="#181a1f" metalness={0.78} roughness={0.3} />
        </RoundedBox>
        {/* Front riser */}
        <RoundedBox args={[0.2, 0.34, 0.22]} radius={0.025} position={[0, -0.2, 0.56]} castShadow>
          <meshStandardMaterial color="#1d2026" metalness={0.82} roughness={0.26} />
        </RoundedBox>
        {/* Rear riser */}
        <RoundedBox args={[0.2, 0.34, 0.22]} radius={0.025} position={[0, -0.2, -0.52]} castShadow>
          <meshStandardMaterial color="#1d2026" metalness={0.82} roughness={0.26} />
        </RoundedBox>
        {/* Titanium mounting bolts */}
        {[-0.4, 0, 0.4].map((z, i) => (
          <mesh key={i} position={[0, 0.075, z]} rotation={[0, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.02, 16]} />
            <meshStandardMaterial color="#9aa1ab" metalness={0.95} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* ========== WALNUT ERGONOMIC SIDE GRIP (RIGHT) ========== */}
      <group position={[0.92, -0.05, 0.46]}>
        {/* Rosette aluminum arm */}
        <mesh position={[-0.14, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.14, 24]} />
          <meshStandardMaterial color="#585e68" metalness={0.9} roughness={0.24} />
        </mesh>
        {/* Wooden handle body */}
        <RoundedBox args={[0.22, 0.72, 0.28]} radius={0.06} smoothness={4} position={[0.04, -0.14, 0]} castShadow>
          <meshStandardMaterial map={textures.walnut} roughness={0.55} metalness={0.08} />
        </RoundedBox>
      </group>

      {/* ========== FLIP-OUT DIRECTOR'S FIELD MONITOR (LEFT) ========== */}
      <group position={[-1.18, 0.24, 0.34]} rotation={[0, 0.32, 0]}>
        {/* Articulated bracket */}
        <mesh position={[0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 0.34, 16]} />
          <meshStandardMaterial color="#3c414a" metalness={0.88} roughness={0.25} />
        </mesh>
        {/* Monitor housing */}
        <RoundedBox args={[0.88, 0.58, 0.08]} radius={0.025} smoothness={3} castShadow>
          <meshStandardMaterial color="#121418" metalness={0.76} roughness={0.3} />
        </RoundedBox>
        {/* Live monitor glass display */}
        <mesh position={[0, 0, 0.044]}>
          <planeGeometry args={[0.79, 0.49]} />
          <meshStandardMaterial
            map={textures.monitor}
            emissive="#ffffff"
            emissiveMap={textures.monitor}
            emissiveIntensity={0.78}
            roughness={0.12}
            metalness={0.1}
          />
        </mesh>
      </group>

      {/* ========== REAR V-MOUNT BATTERY PACK ========== */}
      <group position={[0, -0.02, -1.24]}>
        <RoundedBox args={[0.92, 0.96, 0.46]} radius={0.05} smoothness={3} castShadow>
          <meshStandardMaterial color="#101216" metalness={0.65} roughness={0.38} />
        </RoundedBox>
        {/* Charge LED indicator dots */}
        {[0.18, 0.06, -0.06, -0.18].map((y, i) => (
          <mesh key={i} position={[0.47, y, -0.02]}>
            <boxGeometry args={[0.015, 0.035, 0.08]} />
            <meshStandardMaterial
              color={i < 3 ? '#5ad98a' : '#f4a950'}
              emissive={i < 3 ? '#5ad98a' : '#f4a950'}
              emissiveIntensity={1.6}
            />
          </mesh>
        ))}
      </group>

      {/* ========== EVF VIEWFINDER EYEPIECE ========== */}
      <group position={[-0.44, 0.72, -0.42]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 0.52, 24]} />
          <meshStandardMaterial color="#191c22" metalness={0.78} roughness={0.32} />
        </mesh>
        {/* Rubber eyecup */}
        <mesh position={[0, 0, -0.32]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.15, 0.05, 14, 24]} />
          <meshStandardMaterial color="#0b0c0e" roughness={0.85} metalness={0.05} />
        </mesh>
      </group>

      {/* ========== BASEPLATE & DUAL 15MM BRUSHED STEEL RODS ========== */}
      <group position={[0, -0.7, 0.12]}>
        <RoundedBox args={[1.18, 0.22, 1.88]} radius={0.03} smoothness={3} castShadow>
          <meshStandardMaterial color="#17191e" metalness={0.84} roughness={0.28} />
        </RoundedBox>
        {[-0.32, 0.32].map((rx, i) => (
          <mesh key={i} position={[rx, -0.02, 0.85]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.048, 0.048, 3.0, 24]} />
            <meshStandardMaterial color="#b4bbc4" metalness={0.96} roughness={0.16} />
          </mesh>
        ))}
      </group>

      {/* ========== REC TALLY LIGHT ========== */}
      <mesh position={[0.42, 0.44, 1.02]}>
        <sphereGeometry args={[0.042, 16, 16]} />
        <meshStandardMaterial
          ref={tallyRef}
          color="#ff3b24"
          emissive="#ff3b24"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* ========== PL MOUNT & ANAMORPHIC CINEMA PRIME LENS ========== */}
      <group position={[0, 0.02, 1.02]}>
        {/* Titanium PL Mount Collar */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.09]} castShadow>
          <cylinderGeometry args={[0.56, 0.6, 0.18, 48]} />
          <meshStandardMaterial color="#6e7682" metalness={0.95} roughness={0.2} />
        </mesh>

        {/* Red lens mount alignment dot */}
        <mesh position={[0, 0.54, 0.17]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial color="#e8412b" emissive="#e8412b" emissiveIntensity={1.2} />
        </mesh>

        {/* Rear barrel housing */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.44]} castShadow>
          <cylinderGeometry args={[0.52, 0.54, 0.52, 48]} />
          <meshStandardMaterial color="#111317" metalness={0.8} roughness={0.28} />
        </mesh>

        {/* Engraved focus/iris barrel with markings texture */}
        <mesh rotation={[Math.PI / 2, -Math.PI * 0.45, 0]} position={[0, 0, 0.86]} castShadow>
          <cylinderGeometry args={[0.55, 0.55, 0.42, 64, 1, true]} />
          <meshStandardMaterial
            map={textures.barrel}
            metalness={0.78}
            roughness={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Knurled Follow-Focus Gear Ring (slowly rotates) */}
        <mesh
          ref={focusRingRef}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0, 0.68]}
          castShadow
        >
          <cylinderGeometry args={[0.585, 0.585, 0.16, 64]} />
          <meshStandardMaterial
            color="#1b1d22"
            metalness={0.88}
            roughness={0.32}
            bumpMap={textures.knurl}
            bumpScale={0.03}
          />
        </mesh>

        {/* Secondary Iris Gear Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 1.06]} castShadow>
          <cylinderGeometry args={[0.575, 0.575, 0.12, 64]} />
          <meshStandardMaterial
            color="#17191d"
            metalness={0.88}
            roughness={0.32}
            bumpMap={textures.knurl}
            bumpScale={0.025}
          />
        </mesh>

        {/* Stepped Front Cinema Rim Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 1.24]} castShadow>
          <cylinderGeometry args={[0.63, 0.58, 0.24, 64]} />
          <meshStandardMaterial color="#14161b" metalness={0.84} roughness={0.22} />
        </mesh>

        {/* Inner gold anodized optical accent ring */}
        <mesh position={[0, 0, 1.33]}>
          <torusGeometry args={[0.535, 0.012, 16, 64]} />
          <meshStandardMaterial
            color="#f4a950"
            metalness={0.95}
            roughness={0.18}
            emissive="#f4a950"
            emissiveIntensity={hovered ? 0.9 : 0.22}
          />
        </mesh>

        {/* Dark interior optical tube cavity */}
        <mesh position={[0, 0, 1.08]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.49, 0.44, 0.48, 48, 1, true]} />
          <meshStandardMaterial color="#030405" roughness={0.95} side={THREE.BackSide} />
        </mesh>

        {/* 9 Radial Aperture Iris Blades */}
        <group position={[0, 0, 1.02]}>
          {irisBlades.map((angle, i) => (
            <group key={i} rotation={[0, 0, angle]}>
              <mesh position={[0.25, 0.08, 0]} rotation={[0, 0, 0.52]}>
                <boxGeometry args={[0.36, 0.19, 0.012]} />
                <meshStandardMaterial color="#17191f" metalness={0.85} roughness={0.45} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Inner coated glass optical element (cyan/amber reflection) */}
        <mesh position={[0, 0, 1.18]}>
          <sphereGeometry args={[0.44, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
          <meshPhysicalMaterial
            color="#2b6b88"
            metalness={0.1}
            roughness={0.04}
            transmission={0.62}
            ior={1.58}
            thickness={0.45}
            iridescence={1.0}
            iridescenceIOR={1.38}
            clearcoat={1}
            clearcoatRoughness={0.04}
            envMapIntensity={2.6}
          />
        </mesh>

        {/* Primary Front Curved Anamorphic Glass Element */}
        <mesh position={[0, 0, 1.24]} rotation={[Math.PI / 2, 0, 0]}>
          <sphereGeometry args={[0.52, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.36]} />
          <meshPhysicalMaterial
            color="#0b1f2e"
            metalness={0.08}
            roughness={0.02}
            transmission={0.78}
            ior={1.54}
            thickness={0.6}
            iridescence={0.9}
            iridescenceIOR={1.45}
            clearcoat={1}
            clearcoatRoughness={0.02}
            reflectivity={1}
            envMapIntensity={3.2}
          />
        </mesh>

        {/* Carbon Fiber Matte Box Sun Hood */}
        <group position={[0, 0, 1.46]}>
          {/* Top lip */}
          <mesh position={[0, 0.64, 0.14]} rotation={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[1.64, 0.055, 0.56]} />
            <meshStandardMaterial map={textures.carbon} metalness={0.55} roughness={0.38} />
          </mesh>
          {/* Bottom lip */}
          <mesh position={[0, -0.64, 0.1]} rotation={[0.1, 0, 0]} castShadow>
            <boxGeometry args={[1.56, 0.055, 0.44]} />
            <meshStandardMaterial map={textures.carbon} metalness={0.55} roughness={0.38} />
          </mesh>
          {/* Left cheek */}
          <mesh position={[-0.81, 0, 0.1]} rotation={[0, -0.1, 0]} castShadow>
            <boxGeometry args={[0.055, 1.28, 0.46]} />
            <meshStandardMaterial map={textures.carbon} metalness={0.55} roughness={0.38} />
          </mesh>
          {/* Right cheek */}
          <mesh position={[0.81, 0, 0.1]} rotation={[0, 0.1, 0]} castShadow>
            <boxGeometry args={[0.055, 1.28, 0.46]} />
            <meshStandardMaterial map={textures.carbon} metalness={0.55} roughness={0.38} />
          </mesh>
          {/* Hinged Top French Flag */}
          <mesh position={[0, 0.78, 0.48]} rotation={[0.38, 0, 0]} castShadow>
            <boxGeometry args={[1.72, 0.03, 0.46]} />
            <meshStandardMaterial color="#0d0e11" metalness={0.48} roughness={0.48} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
