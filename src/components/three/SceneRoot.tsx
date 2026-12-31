import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { CinemaCamera } from './CinemaCamera';
import { StudioEnvironment } from './StudioEnvironment';
import { FilmStrips } from './FilmStrips';
import { GalleryScreens } from './GalleryScreens';
import { ServiceSculptures } from './ServiceSculptures';
import type { FilmProject, ProjectCategory } from '../../data/projects';

interface CameraRigProps {
  scrollProgressRef: React.MutableRefObject<number>;
  introProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

/**
 * Scroll-driven cinematic camera dolly traveling smoothly through all 5 acts:
 * 0.00 - Hero (front 3/4 view of the cinema camera)
 * 0.28 - Screening Room Gallery (wide arc of 9 floating cinema screens)
 * 0.56 - Craft / About (close macro orbit around the hero cinema camera lens & body)
 * 0.78 - Services Suite (tracking across the 5 bespoke 3D sculptural objects)
 * 1.00 - Contact / Wrap (pulling back far above the illuminated soundstage)
 */
function CameraRig({
  scrollProgressRef,
  introProgressRef,
  reducedMotion,
}: CameraRigProps) {
  const { camera } = useThree();
  const smoothedProgress = useRef(0);
  const lookTarget = useRef(new THREE.Vector3(0, 1.35, 0));

  const posCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0.4, 1.75, 6.8), // 0.00 Hero
          new THREE.Vector3(0.0, 2.55, -3.2), // 0.25 Gallery entry
          new THREE.Vector3(0.2, 2.45, -7.2), // 0.42 Gallery wide
          new THREE.Vector3(-2.65, 1.55, 2.95), // 0.60 About macro side of camera
          new THREE.Vector3(0.0, 2.2, -18.2), // 0.80 Services suite
          new THREE.Vector3(3.2, 5.2, 11.5), // 1.00 Outro pull-back
        ],
        false,
        'catmullrom',
        0.5
      ),
    []
  );

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0.0, 1.38, 0.0), // 0.00 Hero camera lens
          new THREE.Vector3(0.0, 2.35, -14.5), // 0.25 Gallery center
          new THREE.Vector3(0.0, 2.45, -15.5), // 0.42 Gallery center
          new THREE.Vector3(0.1, 1.35, 0.3), // 0.60 About camera body & optics
          new THREE.Vector3(0.0, 1.8, -26.0), // 0.80 Services sculptures
          new THREE.Vector3(0.0, 1.5, -10.0), // 1.00 Studio overview
        ],
        false,
        'catmullrom',
        0.5
      ),
    []
  );

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const intro = introProgressRef.current;
    const targetScroll = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    smoothedProgress.current = THREE.MathUtils.damp(
      smoothedProgress.current,
      targetScroll,
      3.4,
      dt
    );

    const p = smoothedProgress.current;
    posCurve.getPointAt(p, tmpPos);
    lookCurve.getPointAt(p, tmpLook);

    // Subtle cinematic intro push-in from darkness
    if (intro < 1) {
      const easeIntro = 1 - Math.pow(1 - intro, 3);
      tmpPos.z += (1 - easeIntro) * 2.8;
      tmpPos.y -= (1 - easeIntro) * 0.45;
    }

    // Subtle mouse parallax (respects reduced motion)
    if (!reducedMotion) {
      const px = state.pointer.x;
      const py = state.pointer.y;
      tmpPos.x += px * 0.55;
      tmpPos.y += py * 0.28;
    }

    camera.position.lerp(tmpPos, 1 - Math.exp(-dt * 6));
    lookTarget.current.lerp(tmpLook, 1 - Math.exp(-dt * 6));
    camera.lookAt(lookTarget.current);
  });

  return null;
}

interface SceneRootProps {
  scrollProgressRef: React.MutableRefObject<number>;
  introProgressRef: React.MutableRefObject<number>;
  activeCategory: ProjectCategory;
  activeServiceId: string | null;
  isMobile: boolean;
  reducedMotion: boolean;
  onSelectProject: (project: FilmProject) => void;
  onSelectCamera: () => void;
  onSelectService: (id: string) => void;
  onReady?: () => void;
}

export function SceneRoot({
  scrollProgressRef,
  introProgressRef,
  activeCategory,
  activeServiceId,
  isMobile,
  reducedMotion,
  onSelectProject,
  onSelectCamera,
  onSelectService,
  onReady,
}: SceneRootProps) {
  useEffect(() => {
    const id = window.setTimeout(() => onReady?.(), 250);
    return () => window.clearTimeout(id);
  }, [onReady]);

  return (
    <Canvas
      shadows
      dpr={isMobile ? [1, 1.35] : [1, 2]}
      camera={{ position: [0.4, 1.75, 9.2], fov: isMobile ? 52 : 42, near: 0.1, far: 120 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }}
      className="h-full w-full"
    >
      <CameraRig
        scrollProgressRef={scrollProgressRef}
        introProgressRef={introProgressRef}
        reducedMotion={reducedMotion}
      />

      <StudioEnvironment isMobile={isMobile} />

      <CinemaCamera
        onSelect={onSelectCamera}
        introProgressRef={introProgressRef}
        scrollProgressRef={scrollProgressRef}
        position={[0, 1.35, 0]}
        scale={isMobile ? 0.92 : 1.15}
      />

      <FilmStrips />

      <GalleryScreens
        activeCategory={activeCategory}
        onSelectProject={onSelectProject}
      />

      <ServiceSculptures
        activeServiceId={activeServiceId}
        onSelectService={onSelectService}
      />

      <EffectComposer multisampling={isMobile ? 0 : 4}>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.92}
          intensity={isMobile ? 0.32 : 0.46}
        />
        <Vignette eskil={false} offset={0.28} darkness={0.58} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  );
}
