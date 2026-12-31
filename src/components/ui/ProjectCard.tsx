import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import type { FilmProject } from '../../data/projects';
import { drawProjectFrame } from '../../lib/textures';

interface ProjectCardProps {
  project: FilmProject;
  onSelect: (project: FilmProject) => void;
}

const REST_TIME = 0.35;
const SCRUB_CYCLE_SECONDS = 12;

export function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const frameTimeRef = useRef(REST_TIME);
  const [isActive, setIsActive] = useState(false);

  // Draw resting frame whenever project changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    frameTimeRef.current = REST_TIME;
    drawProjectFrame(ctx, canvas.width, canvas.height, project, REST_TIME, false);
    if (progressRef.current) {
      progressRef.current.style.transform = 'scaleX(0)';
    }
  }, [project]);

  // Smooth live canvas scrub while hovered or keyboard-focused
  useEffect(() => {
    if (!isActive) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let raf = 0;
    let lastNow = performance.now();

    const loop = (now: number) => {
      const delta = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      frameTimeRef.current += delta * 0.7;

      drawProjectFrame(
        ctx,
        canvas.width,
        canvas.height,
        project,
        frameTimeRef.current,
        false,
      );

      if (progressRef.current) {
        const progress =
          ((frameTimeRef.current - REST_TIME) % SCRUB_CYCLE_SECONDS) /
          SCRUB_CYCLE_SECONDS;
        progressRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, progress))})`;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [isActive, project]);

  return (
    <button
      type="button"
      onClick={() => onSelect(project)}
      onMouseEnter={() => setIsActive(true)}
      onMouseLeave={() => setIsActive(false)}
      onFocus={() => setIsActive(true)}
      onBlur={() => setIsActive(false)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#d4af63]/[0.18] bg-[#141820] text-left shadow-[0_6px_20px_rgba(0,0,0,0.35)] transition duration-300 hover:-translate-y-0.5 hover:border-[#d4af63]/55 hover:shadow-[0_18px_36px_-14px_rgba(212,175,99,0.22)] focus-visible:border-[#d4af63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af63]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090b0f]"
    >
      {/* Crisp 16:9 Cinema Frame Preview */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#090b0f]">
        <canvas
          ref={canvasRef}
          width={768}
          height={432}
          className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
        />

        {/* Subtle aspect-ratio & FPS pills */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="timecode rounded-full border border-[#d4af63]/25 bg-[#090b0f]/75 px-2.5 py-0.5 text-[10px] tracking-[0.06em] text-[#f5f2eb] backdrop-blur-sm">
            {project.aspect}
          </span>
          <span className="timecode rounded-full border border-white/15 bg-[#090b0f]/75 px-2.5 py-0.5 text-[10px] tracking-[0.06em] text-[#e4c47d] backdrop-blur-sm">
            {project.fps}
          </span>
        </div>

        {/* Hover / focus play overlay */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#090b0f]/35 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-[#d4af63] text-[#090b0f] shadow-[0_8px_24px_rgba(212,175,99,0.35)] transition duration-300 ease-out group-hover:scale-100 group-hover:bg-[#e4c47d] group-focus-visible:scale-100">
            <Play className="h-5 w-5 pl-0.5" />
          </span>
        </div>

        {/* Duration pill */}
        <span className="timecode pointer-events-none absolute bottom-3 right-3 rounded-full border border-white/15 bg-[#090b0f]/80 px-2.5 py-0.5 text-[10px] tracking-[0.06em] text-[#f5f2eb] backdrop-blur-sm">
          {project.duration}
        </span>

        {/* Subtle scrub timeline along bottom edge */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-[#d4af63]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>

      {/* Clean editorial metadata */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full border border-[#d4af63]/20 bg-[#d4af63]/[0.12] px-2.5 py-0.5 text-[11px] font-medium text-[#e4c47d]">
              {project.category}
            </span>
            <span className="timecode shrink-0 text-[11px] text-[#9fa4ad]">
              {project.year}
            </span>
          </div>
          <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.02em] text-[#f5f2eb] transition-colors duration-200 group-hover:text-[#e4c47d] group-focus-visible:text-[#e4c47d]">
            {project.title}
          </h3>
          <p className="mt-1 text-xs text-[#9fa4ad]">{project.client}</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#d4af63]/[0.12] pt-3.5">
          {project.deliverables.slice(0, 3).map((d) => (
            <span
              key={d}
              className="rounded-full border border-white/10 bg-[#090b0f]/55 px-2.5 py-0.5 text-[11px] text-[#9fa4ad]"
            >
              {d}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}
