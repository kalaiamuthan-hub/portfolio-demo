import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createFilmStripTexture } from '../../lib/textures';

function buildRibbonGeometry(curve: THREE.CatmullRomCurve3, width: number, segments = 120) {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const points = curve.getPoints(segments);
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segments; i++) {
    const p = points[i];
    const t = i / segments;
    const tangent = curve.getTangent(t).normalize();
    const binormal = new THREE.Vector3().crossVectors(tangent, up).normalize();
    const side = new THREE.Vector3().crossVectors(binormal, tangent).normalize();

    const p1 = p.clone().addScaledVector(side, width * 0.5);
    const p2 = p.clone().addScaledVector(side, -width * 0.5);

    positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    uvs.push(t * 4.5, 1, t * 4.5, 0);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function FilmStrips() {
  const { map, alphaMap } = useMemo(() => createFilmStripTexture(), []);

  const ribbons = useMemo(() => {
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-12, 3.8, -6),
      new THREE.Vector3(-6, 1.4, -2.5),
      new THREE.Vector3(0.5, 3.2, 2.2),
      new THREE.Vector3(7, 0.8, -1.8),
      new THREE.Vector3(12, 2.6, -9),
    ]);

    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(13, 4.6, -15),
      new THREE.Vector3(6.5, 2.2, -11),
      new THREE.Vector3(-1, 5.1, -8.5),
      new THREE.Vector3(-8.5, 2.0, -12.5),
      new THREE.Vector3(-14, 4.2, -18),
    ]);

    const c3 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-10, 0.6, -20),
      new THREE.Vector3(-4, 2.9, -24),
      new THREE.Vector3(3.5, 1.1, -26),
      new THREE.Vector3(11, 3.8, -22),
    ]);

    return [
      buildRibbonGeometry(c1, 0.88),
      buildRibbonGeometry(c2, 0.96),
      buildRibbonGeometry(c3, 0.82),
    ];
  }, []);

  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    map.offset.x += delta * 0.045;
    alphaMap.offset.x = map.offset.x;
  });

  return (
    <group>
      {ribbons.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial
            ref={i === 0 ? matRef : undefined}
            map={map}
            alphaMap={alphaMap}
            alphaTest={0.25}
            transparent
            opacity={0.82}
            side={THREE.DoubleSide}
            roughness={0.28}
            metalness={0.35}
            emissive="#f4a950"
            emissiveMap={map}
            emissiveIntensity={0.22}
          />
        </mesh>
      ))}
    </group>
  );
}
