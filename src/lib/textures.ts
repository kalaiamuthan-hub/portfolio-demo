import * as THREE from 'three';
import type { FilmProject } from '../data/projects';

function createCanvas(w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

/**
 * Generates an engraved cinema prime lens barrel texture (focus distance + T-stop ticks).
 */
export function createLensBarrelTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(1024, 256);

  // Anodized matte black metal base
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#0a0b0e');
  bg.addColorStop(0.5, '#15171c');
  bg.addColorStop(1, '#08090c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  // Fine brushed metal grain
  for (let i = 0; i < 650; i++) {
    const y = Math.random() * 256;
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`;
    ctx.fillRect(0, y, 1024, 1);
  }

  // Distance scale markings
  const marks = ["2'", "2'6\"", "3'", "4'", "5'", "7'", "10'", "15'", "25'", '∞'];
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  marks.forEach((m, i) => {
    const x = 60 + i * 96;
    ctx.fillStyle = i % 2 === 0 ? '#edeae4' : '#f4a950';
    ctx.fillText(m, x, 72);
    ctx.fillRect(x - 1.5, 86, 3, 22);
    // Minor ticks
    for (let t = 1; t < 4; t++) {
      ctx.fillStyle = 'rgba(237,234,228,0.45)';
      ctx.fillRect(x + t * 24 - 1, 94, 2, 12);
    }
  });

  // T-stop markings
  const stops = ['T1.4', '2', '2.8', '4', '5.6', '8', '11', '16', '22'];
  ctx.font = '500 20px "JetBrains Mono", monospace';
  stops.forEach((s, i) => {
    const x = 80 + i * 108;
    ctx.fillStyle = i === 0 ? '#f4a950' : '#d5d2cc';
    ctx.fillText(s, x, 196);
    ctx.fillRect(x - 1, 152, 2, 18);
  });

  // Thin engraved band
  ctx.fillStyle = 'rgba(244,169,80,0.45)';
  ctx.fillRect(0, 126, 1024, 2);

  // Small cinema brand stamp
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '600 18px "Barlow Condensed", sans-serif';
  ctx.fillText('KAIRO ANAMORPHIC · 50MM T1.4 · PL MOUNT', 512, 236);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates fluted gear/knurling bump map for cinema lens focus rings.
 */
export function createKnurledBumpTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 128);
  ctx.fillStyle = '#222222';
  ctx.fillRect(0, 0, 512, 128);
  const teeth = 64;
  const step = 512 / teeth;
  for (let i = 0; i < teeth; i++) {
    const grad = ctx.createLinearGradient(i * step, 0, (i + 1) * step, 0);
    grad.addColorStop(0, '#101010');
    grad.addColorStop(0.45, '#f0f0f0');
    grad.addColorStop(0.55, '#f0f0f0');
    grad.addColorStop(1, '#101010');
    ctx.fillStyle = grad;
    ctx.fillRect(i * step, 0, step, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/**
 * Generates walnut wood grip texture for the camera side handle.
 */
export function createWalnutTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = '#2c1910';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    const y = Math.random() * 256;
    ctx.strokeStyle =
      Math.random() > 0.5 ? 'rgba(72,42,24,0.45)' : 'rgba(18,9,5,0.55)';
    ctx.lineWidth = 1 + Math.random() * 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + Math.sin(i) * 8, 170, y - Math.cos(i) * 8, 256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an authentic brushed carbon-fiber matte box texture.
 */
export function createCarbonTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(128, 128);
  ctx.fillStyle = '#0e1014';
  ctx.fillRect(0, 0, 128, 128);
  const size = 8;
  for (let y = 0; y < 128; y += size) {
    for (let x = 0; x < 128; x += size) {
      const even = ((x + y) / size) % 2 === 0;
      ctx.fillStyle = even ? '#181b21' : '#0c0e11';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = even ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.01)';
      ctx.fillRect(x, y, size, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a realistic 35mm celluloid film strip texture with sprocket holes and frames.
 */
export function createFilmStripTexture(): {
  map: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
} {
  const { canvas, ctx } = createCanvas(1024, 256);
  const { canvas: aCanvas, ctx: aCtx } = createCanvas(1024, 256);

  // Dark acetate base
  ctx.fillStyle = '#0b0a0a';
  ctx.fillRect(0, 0, 1024, 256);
  aCtx.fillStyle = '#ffffff';
  aCtx.fillRect(0, 0, 1024, 256);

  // Amber film edge markings
  ctx.fillStyle = 'rgba(244,169,80,0.42)';
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.fillText('KODAK 5219  VISION3  500T   •   34A   •   KAIRO STUDIO   •   35A', 28, 12);
  ctx.fillText('SAFETY FILM   •   24FPS   •   ANAMORPHIC 2.39:1', 560, 249);

  // Sprocket holes top & bottom
  const holeCount = 24;
  const step = 1024 / holeCount;
  for (let i = 0; i < holeCount; i++) {
    const x = i * step + 10;
    // Top
    ctx.clearRect(x, 18, 22, 18);
    aCtx.fillStyle = '#000000';
    aCtx.fillRect(x, 18, 22, 18);
    // Bottom
    ctx.clearRect(x, 220, 22, 18);
    aCtx.fillRect(x, 220, 22, 18);
  }

  // 4 cinematic frames inside the strip
  const frameColors = [
    ['#0b1824', '#f4a950', '#2b4d66'],
    ['#1c110d', '#ff7b39', '#4f2818'],
    ['#091418', '#58c4dd', '#1f3b45'],
    ['#141114', '#e2c799', '#382f2c'],
  ];
  for (let f = 0; f < 4; f++) {
    const fx = f * 256 + 10;
    const fy = 48;
    const fw = 236;
    const fh = 160;
    const [bg, accent, mid] = frameColors[f];

    const grad = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
    grad.addColorStop(0, bg);
    grad.addColorStop(0.55, mid);
    grad.addColorStop(1, '#09090b');
    ctx.fillStyle = grad;
    ctx.fillRect(fx, fy, fw, fh);

    // Anamorphic light streak
    const streak = ctx.createRadialGradient(
      fx + fw * (0.35 + f * 0.1),
      fy + fh * 0.48,
      2,
      fx + fw * (0.35 + f * 0.1),
      fy + fh * 0.48,
      fw * 0.65
    );
    streak.addColorStop(0, accent + 'bb');
    streak.addColorStop(0.35, accent + '33');
    streak.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = streak;
    ctx.fillRect(fx, fy, fw, fh);

    // Horizon silhouette
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fillRect(fx, fy + fh * 0.7, fw, fh * 0.3);

    // Subtle film frame border
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(fx, fy, fw, fh);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const alphaMap = new THREE.CanvasTexture(aCanvas);
  alphaMap.wrapS = THREE.RepeatWrapping;

  return { map, alphaMap };
}

/**
 * Generates a realistic cinema director's monitor overlay texture.
 */
export function createDirectorMonitorTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 320);

  // Live view dark studio gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#091119');
  grad.addColorStop(0.55, '#192a38');
  grad.addColorStop(1, '#2a1d14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Glowing lens subject silhouette
  const flare = ctx.createRadialGradient(256, 152, 8, 256, 152, 160);
  flare.addColorStop(0, 'rgba(244,169,80,0.75)');
  flare.addColorStop(0.3, 'rgba(88,184,217,0.22)');
  flare.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = flare;
  ctx.fillRect(0, 0, 512, 320);

  // Framing guides (2.39:1 safe area)
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(36, 48, 440, 212);
  // Center crosshair
  ctx.beginPath();
  ctx.moveTo(246, 154);
  ctx.lineTo(266, 154);
  ctx.moveTo(256, 144);
  ctx.lineTo(256, 164);
  ctx.stroke();

  // Top telemetry bar
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.fillRect(0, 0, 512, 32);
  ctx.fillStyle = '#e8412b';
  ctx.beginPath();
  ctx.arc(22, 16, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#edeae4';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('REC  24.00 FPS   180.0°   EI 800   5600K   T1.4', 36, 21);

  // Bottom bar with waveform
  ctx.fillStyle = 'rgba(0,0,0,0.68)';
  ctx.fillRect(0, 272, 512, 48);
  ctx.fillStyle = '#f4a950';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText('TC 01:04:18:12', 18, 301);
  ctx.fillStyle = '#58b8d9';
  ctx.fillText('LOGC4 · ARRIRAW 4.6K', 165, 301);

  // Mini waveform scope
  ctx.strokeStyle = 'rgba(88,217,156,0.75)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let x = 0; x < 110; x += 2) {
    const wy = 296 - Math.sin(x * 0.14) * 9 - Math.cos(x * 0.37) * 5;
    if (x === 0) ctx.moveTo(385 + x, wy);
    else ctx.lineTo(385 + x, wy);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a high-resolution, art-directed cinema still frame for a project screen.
 * Shared between 3D gallery planes and the Screening Room canvas.
 */
export function drawProjectFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: FilmProject,
  time = 0,
  isLogC = false
) {
  const { bg, mid, accent, glow, horizon } = project.palette;

  ctx.save();

  // Optional LogC flat desaturation filter simulation
  if (isLogC) {
    ctx.filter = 'contrast(0.68) saturate(0.42) brightness(1.12)';
  }

  // Base atmospheric gradient
  const sky = ctx.createLinearGradient(0, 0, w, h);
  sky.addColorStop(0, bg);
  sky.addColorStop(0.55, mid);
  sky.addColorStop(1, '#050608');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const shift = Math.sin(time * 0.45) * 0.04;

  // Mood-specific cinematic composition
  switch (project.mood) {
    case 'noir': {
      // Volumetric shaft through brutalist skylight
      const shaft = ctx.createLinearGradient(w * (0.28 + shift), 0, w * 0.65, h);
      shaft.addColorStop(0, accent + '66');
      shaft.addColorStop(0.45, glow + '24');
      shaft.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(w * (0.34 + shift), 0);
      ctx.lineTo(w * (0.56 + shift), 0);
      ctx.lineTo(w * 0.85, h);
      ctx.lineTo(w * 0.22, h);
      ctx.closePath();
      ctx.fill();

      // Monolith architecture pillars
      ctx.fillStyle = 'rgba(4,6,9,0.78)';
      ctx.fillRect(0, 0, w * 0.19, h);
      ctx.fillRect(w * 0.78, 0, w * 0.22, h);
      ctx.fillRect(w * 0.44, h * 0.28, w * 0.08, h * 0.55);
      // Wet floor reflection
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
      break;
    }
    case 'studio-gold': {
      // Sculpted automotive light tunnel
      const rim = ctx.createRadialGradient(w * (0.5 + shift), h * 0.44, w * 0.03, w * 0.5, h * 0.48, w * 0.55);
      rim.addColorStop(0, '#fff3de');
      rim.addColorStop(0.18, accent + 'cc');
      rim.addColorStop(0.55, mid + '55');
      rim.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, w, h);

      // Sweeping overhead softbox curve
      ctx.strokeStyle = accent + 'aa';
      ctx.lineWidth = Math.max(2, h * 0.012);
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.62, w * 0.42, h * 0.18, 0, Math.PI, Math.PI * 2);
      ctx.stroke();

      // Anamorphic horizontal streak
      const flare = ctx.createLinearGradient(0, h * 0.52, w, h * 0.52);
      flare.addColorStop(0, 'rgba(255,140,60,0)');
      flare.addColorStop(0.5, glow + 'cc');
      flare.addColorStop(1, 'rgba(255,140,60,0)');
      ctx.fillStyle = flare;
      ctx.fillRect(0, h * 0.515, w, Math.max(2, h * 0.01));
      break;
    }
    case 'neon-rain': {
      // Bokeh lantern glow spheres
      for (let i = 0; i < 14; i++) {
        const bx = ((i * 97 + time * 18) % (w + 120)) - 60;
        const by = h * (0.28 + ((i * 53) % 45) * 0.01);
        const br = 12 + (i % 4) * 14;
        const c = i % 2 === 0 ? accent : glow;
        const g = ctx.createRadialGradient(bx, by, 1, bx, by, br);
        g.addColorStop(0, c + 'aa');
        g.addColorStop(1, c + '00');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle falling rain streaks
      ctx.strokeStyle = 'rgba(210,235,255,0.16)';
      ctx.lineWidth = 1;
      for (let r = 0; r < 65; r++) {
        const rx = ((r * 37 + time * 45) % w);
        const ry = ((r * 71 + time * 260) % h);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 26);
        ctx.stroke();
      }
      break;
    }
    case 'alpine': {
      // Soft dawn sun halo
      const sun = ctx.createRadialGradient(w * (0.64 + shift), h * 0.36, 4, w * 0.64, h * 0.36, w * 0.42);
      sun.addColorStop(0, '#fff2df');
      sun.addColorStop(0.22, accent + '88');
      sun.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);

      // Layered mountain ridgelines
      const drawRidge = (yBase: number, color: string, amp: number, seed: number) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += w / 18) {
          const y = yBase - Math.abs(Math.sin(x * 0.008 + seed)) * amp - Math.cos(x * 0.02 + seed) * (amp * 0.25);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      };
      drawRidge(h * 0.64, horizon, h * 0.16, 1.2);
      drawRidge(h * 0.78, '#0b1016', h * 0.12, 3.8);
      break;
    }
    case 'prism': {
      // Optical lens rings & refractive caustics
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      for (let i = 1; i <= 6; i++) {
        ctx.strokeStyle = i % 2 === 0 ? accent + '77' : glow + '55';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(Math.sin(time * 0.6 + i) * 10, Math.cos(time * 0.4 + i) * 6, h * 0.08 * i, 0, Math.PI * 2);
        ctx.stroke();
      }
      const prismGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, h * 0.36);
      prismGrad.addColorStop(0, '#ffffffcc');
      prismGrad.addColorStop(0.25, accent + '66');
      prismGrad.addColorStop(0.6, glow + '22');
      prismGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = prismGrad;
      ctx.beginPath();
      ctx.arc(0, 0, h * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    default: {
      // Warm horizon cinema plate (desert / ocean / minimal / city-dusk)
      const orb = ctx.createRadialGradient(w * (0.5 + shift), h * 0.56, 6, w * 0.5, h * 0.56, w * 0.48);
      orb.addColorStop(0, accent + 'dd');
      orb.addColorStop(0.32, glow + '44');
      orb.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = orb;
      ctx.fillRect(0, 0, w, h);

      // Horizon line + sea/dune plane
      ctx.fillStyle = 'rgba(5,6,8,0.68)';
      ctx.fillRect(0, h * 0.62, w, h * 0.38);

      // Water/surface sheen
      const sheen = ctx.createLinearGradient(0, h * 0.62, 0, h);
      sheen.addColorStop(0, accent + '44');
      sheen.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(w * 0.25, h * 0.62, w * 0.5, h * 0.38);

      // Subtle architectural frame line
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      ctx.lineTo(w, h * 0.62);
      ctx.stroke();
      break;
    }
  }

  // Anamorphic horizontal light sweep across frame
  const sweepX = ((time * 0.14) % 1.6 - 0.3) * w;
  const sweep = ctx.createLinearGradient(sweepX - 80, 0, sweepX + 80, 0);
  sweep.addColorStop(0, 'rgba(255,255,255,0)');
  sweep.addColorStop(0.5, 'rgba(255,244,225,0.06)');
  sweep.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sweep;
  ctx.fillRect(0, 0, w, h);

  // Subtle dark cinema gradient at bottom for typography legibility
  const leg = ctx.createLinearGradient(0, h * 0.45, 0, h);
  leg.addColorStop(0, 'rgba(0,0,0,0)');
  leg.addColorStop(1, 'rgba(4,5,7,0.86)');
  ctx.fillStyle = leg;
  ctx.fillRect(0, h * 0.45, w, h * 0.55);

  // Delicate anamorphic letterbox bars
  const barH = Math.round(h * 0.08);
  ctx.fillStyle = '#040507';
  ctx.fillRect(0, 0, w, barH);
  ctx.fillRect(0, h - barH, w, barH);

  // Film metadata top corners
  ctx.fillStyle = 'rgba(237,234,228,0.68)';
  ctx.font = `500 ${Math.max(10, Math.round(h * 0.032))}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(`${project.index} / ${project.category.toUpperCase()}`, w * 0.045, barH * 0.64);
  ctx.textAlign = 'right';
  ctx.fillText(`${project.aspect} · ${project.fps}`, w * 0.955, barH * 0.64);

  // Main film title inside frame
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f5f2ec';
  ctx.font = `600 ${Math.max(22, Math.round(h * 0.115))}px "Barlow Condensed", sans-serif`;
  ctx.fillText(project.title, w * 0.045, h - barH - h * 0.095);

  ctx.fillStyle = accent;
  ctx.font = `500 ${Math.max(10, Math.round(h * 0.033))}px "JetBrains Mono", monospace`;
  ctx.fillText(`${project.client.toUpperCase()}  ·  ${project.duration}  ·  ${project.year}`, w * 0.045, h - barH - h * 0.035);

  // Reset filter
  ctx.filter = 'none';

  // Optical vignette
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.25, w * 0.5, h * 0.5, w * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.48)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

export function createProjectTexture(project: FilmProject): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(768, 432);
  drawProjectFrame(ctx, 768, 432, project, 0.4, false);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createVerticalReelTexture(
  title: string,
  subtitle: string,
  accent: string,
  bgA: string,
  bgB: string
): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(360, 640);
  const grad = ctx.createLinearGradient(0, 0, 360, 640);
  grad.addColorStop(0, bgA);
  grad.addColorStop(0.55, bgB);
  grad.addColorStop(1, '#050608');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 360, 640);

  const glow = ctx.createRadialGradient(180, 260, 10, 180, 260, 210);
  glow.addColorStop(0, accent + '99');
  glow.addColorStop(0.45, accent + '22');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 360, 640);

  // Subtle horizontal UI ticks
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('9:16 REEL · 60FPS', 24, 42);

  ctx.fillStyle = '#f5f2ec';
  ctx.font = '600 42px "Barlow Condensed", sans-serif';
  ctx.fillText(title, 24, 540);
  ctx.fillStyle = accent;
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 24, 572);

  // Progress bar
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(24, 602, 312, 3);
  ctx.fillStyle = accent;
  ctx.fillRect(24, 602, 200, 3);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
