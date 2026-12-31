import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS, type FilmProject, type ProjectCategory } from '../../data/projects';
import { createProjectTexture } from '../../lib/textures';

interface ScreenNodeProps {
  project: FilmProject;
  position: [number, number, number];
  rotation: [number, number, number];
  isActive: boolean;
  onSelect: (project: FilmProject) => void;
  delay: number;
}

function ScreenNode({
  project,
  position,
  rotation,
  isActive,
  onSelect,
  delay,
}: ScreenNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const borderMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const screenMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const texture = useMemo(() => createProjectTexture(project), [project]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const g = groupRef.current;
    if (!g) return;

    const floatY = Math.sin(t * 0.6 + delay) * 0.09;
    const targetZ = position[2] + (hovered && isActive ? 0.68 : isActive ? 0 : -1.2);
    const targetScale = hovered && isActive ? 1.08 : isActive ? 1.0 : 0.88;

    g.position.y = THREE.MathUtils.damp(g.position.y, position[1] + floatY, 4, delta);
    g.position.z = THREE.MathUtils.damp(g.position.z, targetZ, 4.5, delta);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, targetScale, 5, delta));

    if (borderMatRef.current) {
      const emissiveTarget = hovered && isActive ? 1.1 : isActive ? 0.28 : 0.04;
      borderMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        borderMatRef.current.emissiveIntensity,
        emissiveTarget,
        5,
        delta
      );
    }

    if (screenMatRef.current) {
      const brightTarget = hovered && isActive ? 1.25 : isActive ? 0.85 : 0.16;
      screenMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        screenMatRef.current.emissiveIntensity,
        brightTarget,
        5,
        delta
      );
      screenMatRef.current.opacity = THREE.MathUtils.damp(
        screenMatRef.current.opacity,
        isActive ? 1 : 0.28,
        5,
        delta
      );
    }

    // Subtle live preview Ken Burns drift on hover
    if (hovered && isActive) {
      texture.offset.x = Math.sin(t * 1.4) * 0.015;
      texture.repeat.set(0.96, 0.96);
    } else {
      texture.offset.x = THREE.MathUtils.lerp(texture.offset.x, 0, delta * 6);
      texture.repeat.set(1, 1);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        if (isActive) onSelect(project);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (isActive) {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Brushed titanium display chassis */}
      <mesh position={[0, 0, -0.05]} castShadow>
        <boxGeometry args={[3.32, 1.92, 0.08]} />
        <meshStandardMaterial color="#121419" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* Thin glowing cinema border accent */}
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[3.24, 1.84, 0.018]} />
        <meshStandardMaterial
          ref={borderMatRef}
          color={hovered ? '#f4a950' : '#2a2e36'}
          emissive={hovered ? '#f4a950' : project.palette.accent}
          emissiveIntensity={0.28}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Cinema screen surface */}
      <mesh position={[0, 0, 0.008]}>
        <planeGeometry args={[3.14, 1.76]} />
        <meshStandardMaterial
          ref={screenMatRef}
          map={texture}
          emissive="#ffffff"
          emissiveMap={texture}
          emissiveIntensity={0.85}
          roughness={0.18}
          metalness={0.08}
          transparent
          opacity={1}
        />
      </mesh>

      {/* Subtle glass reflection sheen */}
      <mesh position={[0, 0, 0.014]}>
        <planeGeometry args={[3.14, 1.76]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={hovered ? 0.07 : 0.04}
          roughness={0.06}
          metalness={0.2}
          clearcoat={1}
        />
      </mesh>
    </group>
  );
}

interface GalleryScreensProps {
  activeCategory: ProjectCategory;
  onSelectProject: (project: FilmProject) => void;
}

export function GalleryScreens({ activeCategory, onSelectProject }: GalleryScreensProps) {
  // Curved panoramic theater arc of 9 projects centered around z = -12.5
  const placements = useMemo(() => {
    const centerZ = -12.5;
    const radius = 9.2;
    return PROJECTS.map((project, i) => {
      // Arrange in 2 staggered cinema tiers
      const row = i < 5 ? 0 : 1;
      const colCount = row === 0 ? 5 : 4;
      const col = row === 0 ? i : i - 5;
      const spread = row === 0 ? 1.56 : 1.18;
      const angle = ((col / (colCount - 1)) - 0.5) * spread;

      const x = Math.sin(angle) * radius;
      const z = centerZ - Math.cos(angle) * (radius * 0.45) + row * 1.45;
      const y = row === 0 ? 1.65 : 3.95;

      return {
        project,
        position: [x, y, z] as [number, number, number],
        rotation: [row === 1 ? 0.08 : 0, -angle * 0.72, 0] as [number, number, number],
        delay: i * 0.75,
      };
    });
  }, []);

  return (
    <group>
      {/* Subtle hero peripheral ambient frames framing the camera opening */}
      <group position={[-4.8, 1.9, -2.6]} rotation={[0, 0.42, 0]} scale={0.62}>
        <ScreenNode
          project={PROJECTS[0]}
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
          isActive
          onSelect={onSelectProject}
          delay={0.2}
        />
      </group>
      <group position={[4.85, 2.25, -2.9]} rotation={[0, -0.44, 0]} scale={0.58}>
        <ScreenNode
          project={PROJECTS[1]}
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
          isActive
          onSelect={onSelectProject}
          delay={1.1}
        />
      </group>

      {/* Main 3D Screening Gallery Arc */}
      {placements.map(({ project, position, rotation, delay }) => {
        const isActive =
          activeCategory === 'All' || project.category === activeCategory;
        return (
          <ScreenNode
            key={project.id}
            project={project}
            position={position}
            rotation={rotation}
            isActive={isActive}
            onSelect={onSelectProject}
            delay={delay}
          />
        );
      })}
    </group>
  );
}
