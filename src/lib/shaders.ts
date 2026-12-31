import * as THREE from 'three';

/**
 * Volumetric studio spotlight cone shader with Fresnel edge softening
 * and subtle animated atmospheric haze turbulence.
 */
export function createVolumetricBeamMaterial(color: string, opacity = 0.14): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      void main() {
        vec3 viewDir = normalize(vViewPos);
        float fresnel = abs(dot(normalize(vNormal), viewDir));
        float edgeFade = pow(fresnel, 1.8);

        // Top-to-bottom cone attenuation (vUv.y = 1 near lamp, 0 far end)
        float verticalFade = smoothstep(0.0, 0.72, vUv.y) * smoothstep(1.0, 0.88, vUv.y);

        // Drifting studio haze streaks
        float n = noise(vec2(vUv.x * 6.0, vUv.y * 3.0 - uTime * 0.08));
        float n2 = noise(vec2(vUv.x * 12.0 + 1.7, vUv.y * 6.0 - uTime * 0.04));
        float haze = 0.72 + 0.28 * (n * 0.65 + n2 * 0.35);

        float alpha = edgeFade * verticalFade * haze * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

/**
 * Custom soft dust mote shader for atmospheric particles in studio light.
 */
export function createDustParticlesMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        vec3 pos = position;
        pos.y += sin(uTime * 0.25 + aPhase) * 0.35;
        pos.x += cos(uTime * 0.18 + aPhase * 1.3) * 0.28;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aScale * uPixelRatio * (110.0 / max(1.0, -mvPosition.z));
        vAlpha = 0.22 + 0.35 * sin(uTime * 0.7 + aPhase);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.05, d);
        vec3 col = mix(vec3(0.45, 0.72, 0.85), vec3(0.98, 0.74, 0.44), vAlpha);
        gl_FragColor = vec4(col, glow * vAlpha * 0.65);
      }
    `,
  });
}
