import { useEffect, useRef } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import type { FilmProject } from '../../data/projects';
import { drawProjectFrame } from '../../lib/textures';

interface ShowreelCardProps {
  project: FilmProject;
  onPlay: () => void;
}

const PREVIEW_CYCLE_SECONDS = 18;

export function ShowreelCard({ project, onPlay }: ShowreelCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      drawProjectFrame(ctx, canvas.width, canvas.height, project, 0.35, false);
      if (progressRef.current) {
        progressRef.current.style.transform = 'scaleX(0.28)';
      }
      return;
    }

    let raf = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const elapsed = (now - start) / 1000;
      drawProjectFrame(
        ctx,
        canvas.width,
        canvas.height,
        project,
        elapsed * 0.65,
        false,
      );

      if (progressRef.current) {
        const progress = (elapsed % PREVIEW_CYCLE_SECONDS) / PREVIEW_CYCLE_SECONDS;
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [project]);

  return (
    <button
      type="button"
      onClick={onPlay}
      className="group relative block w-full overflow-hidden rounded-3xl border border-[#d4af63]/[0.22] bg-[#141820] text-left shadow-[0_24px_60px_-24px_rgba(0,0,0,0.75)] transition duration-300 hover:-translate-y-0.5 hover:border-[#d4af63]/60 hover:shadow-[0_26px_64px_-22px_rgba(212,175,99,0.28)] focus-visible:border-[#d4af63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af63]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090b0f]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[#090b0f]">
        <canvas
          ref={canvasRef}
          width={960}
          height={540}
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
        />

        {/* Subtle center play trigger with hover cue */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#090b0f]/25 transition duration-300 group-hover:bg-[#090b0f]/35 group-focus-visible:bg-[#090b0f]/35">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#d4af63]/45 bg-[#090b0f]/65 text-[#f5f2eb] backdrop-blur-md transition duration-300 ease-out group-hover:scale-105 group-hover:border-[#d4af63] group-hover:bg-[#d4af63] group-hover:text-[#090b0f] group-hover:shadow-[0_10px_28px_rgba(212,175,99,0.4)] group-focus-visible:scale-105 group-focus-visible:border-[#d4af63] group-focus-visible:bg-[#d4af63] group-focus-visible:text-[#090b0f] sm:h-16 sm:w-16">
            <Play className="h-5 w-5 pl-0.5 sm:h-6 sm:w-6" />
          </span>
        </div>

        {/* Responsive editorial caption bar */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-[#090b0f]/92 via-[#090b0f]/55 to-transparent px-5 pb-5 pt-10 sm:px-6 sm:pb-6 sm:pt-12">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af63]/25 bg-[#d4af63]/[0.14] px-2.5 py-0.5 text-[11px] font-medium tracking-[0.04em] text-[#e4c47d] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d4af63]" />
              Featured Preview
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 truncate text-xs font-medium text-[#f5f2eb] sm:text-sm">
              <span>Watch Preview</span>
              <span className="text-[#9fa4ad]">·</span>
              <span className="timecode text-[#e4c47d]">{project.duration}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#e4c47d] opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 group-focus-visible:opacity-100" />
            </p>
          </div>

          <span className="timecode hidden shrink-0 rounded-full border border-[#d4af63]/30 bg-[#090b0f]/70 px-3 py-1 text-[10px] tracking-[0.06em] text-[#f5f2eb] backdrop-blur-sm transition-colors duration-300 group-hover:border-[#d4af63] group-hover:bg-[#d4af63]/20 group-hover:text-[#e4c47d] sm:inline-flex">
            {project.aspect} · {project.fps}
          </span>
        </div>

        {/* Simulated playback progress bar along bottom edge */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15">
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-[#d4af63] transition-opacity duration-300 group-hover:brightness-110"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </div>
    </button>
  );
}
