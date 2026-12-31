import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { createDustParticlesMaterial, createVolumetricBeamMaterial } from '../../lib/shaders';

interface StudioEnvironmentProps {
  isMobile?: boolean;
}

export function StudioEnvironment({ isMobile = false }: StudioEnvironmentProps) {
  const beamLeftMat = useMemo(() => createVolumetricBeamMaterial('#f4a950', 0.11), []);
  const beamRightMat = useMemo(() => createVolumetricBeamMaterial('#58b8d9', 0.09), []);
  const beamBackMat = useMemo(() => createVolumetricBeamMaterial('#ffd8a8', 0.075), []);
  const dustMat = useMemo(() => createDustParticlesMaterial(), []);

  const dustCount = isMobile ? 220 : 520;
  const dustGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(dustCount * 3);
    const scales = new Float32Array(dustCount);
    const phases = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 1] = Math.random() * 11 - 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 44 - 8;
      scales[i] = Math.random() * 1.15 + 0.35;
      phases[i] = Math.random() * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [dustCount]);

  const beamGroupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    beamLeftMat.uniforms.uTime.value = t;
    beamRightMat.uniforms.uTime.value = t * 0.85;
    beamBackMat.uniforms.uTime.value = t * 0.65;
    dustMat.uniforms.uTime.value = t;

    if (beamGroupRef.current) {
      beamGroupRef.current.rotation.y = Math.sin(t * 0.14) * 0.04;
    }
  });

  return (
    <>
      <color attach="background" args={['#050608']} />
      <fogExp2 attach="fog" args={['#050608', 0.036]} />

      {/* Studio Softbox HDRI Reflections (zero external fetch) */}
      <Environment resolution={256} frames={1} environmentIntensity={0.85}>
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#ffe0b8"
          position={[8, 6, 6]}
          scale={[10, 4, 1]}
          rotation={[0, -Math.PI / 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#6ec4e8"
          position={[-9, 4, -2]}
          scale={[8, 5, 1]}
          rotation={[0, Math.PI / 2.6, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.8}
          color="#f4a950"
          position={[0, 10, 2]}
          scale={[8, 8, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#ffffff"
          position={[0, 2, 12]}
          scale={[6, 2, 1]}
          rotation={[0, Math.PI, 0]}
        />
      </Environment>

      {/* Core 3-Point + Practical Cinema Lighting */}
      <ambientLight intensity={0.22} color="#a8b4c8" />
      <hemisphereLight args={['#3b4f66', '#100c09', 0.35]} />

      {/* Warm Tungsten Key Light */}
      <spotLight
        position={[7.5, 8.5, 6.5]}
        angle={0.42}
        penumbra={0.85}
        intensity={95}
        distance={32}
        decay={1.8}
        color="#ffc27a"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />

      {/* Cool Cinema Cyan Rim Light */}
      <spotLight
        position={[-8.5, 6, -4.5]}
        angle={0.5}
        penumbra={0.9}
        intensity={75}
        distance={30}
        decay={1.8}
        color="#58b8d9"
      />

      {/* Subtle Overhead Hair Light */}
      <pointLight position={[0, 6.2, -2]} intensity={14} distance={16} color="#ffdfb8" />

      {/* Volumetric Haze Spotlight Cones */}
      <group ref={beamGroupRef}>
        <mesh position={[5.6, 5.2, 3.2]} rotation={[0.35, 0, 0.56]}>
          <coneGeometry args={[4.4, 13.5, 32, 1, true]} />
          <primitive object={beamLeftMat} attach="material" />
        </mesh>
        <mesh position={[-6.2, 4.8, -2.5]} rotation={[-0.22, 0, -0.58]}>
          <coneGeometry args={[4.8, 14.5, 32, 1, true]} />
          <primitive object={beamRightMat} attach="material" />
        </mesh>
        <mesh position={[0, 6.4, -14]} rotation={[0.18, 0, 0]}>
          <coneGeometry args={[6.2, 16, 32, 1, true]} />
          <primitive object={beamBackMat} attach="material" />
        </mesh>
      </group>

      {/* Studio Truss Grid Hint Overhead */}
      <group position={[0, 8.2, -6]}>
        {[-12, -4, 4, 12].map((z, i) => (
          <mesh key={i} position={[0, 0, z]}>
            <boxGeometry args={[32, 0.14, 0.14]} />
            <meshStandardMaterial color="#161920" metalness={0.85} roughness={0.35} />
          </mesh>
        ))}
        {[-10, 0, 10].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]}>
            <boxGeometry args={[0.14, 0.14, 34]} />
            <meshStandardMaterial color="#161920" metalness={0.85} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Dark Reflective Obsidian Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.85, -8]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <MeshReflectorMaterial
          blur={isMobile ? [180, 60] : [360, 120]}
          resolution={isMobile ? 256 : 512}
          mixBlur={0.9}
          mixStrength={1.35}
          roughness={0.72}
          depthScale={0.65}
          minDepthThreshold={0.3}
          maxDepthThreshold={1.5}
          color="#0a0c10"
          metalness={0.48}
          mirror={0.42}
        />
      </mesh>

      {/* Subtle studio floor circular stage marking */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.83, 0]}>
        <ringGeometry args={[3.45, 3.49, 96]} />
        <meshBasicMaterial color="#f4a950" transparent opacity={0.18} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.83, -12.5]}>
        <ringGeometry args={[8.4, 8.44, 128]} />
        <meshBasicMaterial color="#58b8d9" transparent opacity={0.14} />
      </mesh>

      {/* Atmospheric Floating Dust Motes */}
      <points geometry={dustGeometry} material={dustMat} />
    </>
  );
}
