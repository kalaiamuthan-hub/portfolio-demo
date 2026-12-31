import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  MoveHorizontal,
  Pause,
  Play,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { FilmProject } from '../../data/projects';
import { drawProjectFrame } from '../../lib/textures';

interface ScreeningModalProps {
  project: FilmProject | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

type GradeViewMode = 'graded' | 'logc' | 'split';

function formatTC(s: number) {
  const totalFrames = Math.floor(s * 24 * 45);
  const ff = totalFrames % 24;
  const sec = Math.floor(totalFrames / 24) % 60;
  const min = Math.floor(totalFrames / (24 * 60));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `01:${pad(min)}:${pad(sec)}:${pad(ff)}`;
}

interface ScreeningSessionProps {
  project: FilmProject;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function ScreeningSession({
  project,
  onClose,
  onPrev,
  onNext,
}: ScreeningSessionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [viewMode, setViewMode] = useState<GradeViewMode>('graded');
  const [splitPos, setSplitPos] = useState(0.5);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [isDraggingScrub, setIsDraggingScrub] = useState(false);
  const [scrub, setScrub] = useState(0.08);

  const rafRef = useRef<number | null>(null);
  const simTimeRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);
  const viewModeRef = useRef<GradeViewMode>(viewMode);
  const splitPosRef = useRef(splitPos);
  const scrubRef = useRef(scrub);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  useEffect(() => {
    splitPosRef.current = splitPos;
  }, [splitPos]);

  useEffect(() => {
    scrubRef.current = scrub;
  }, [scrub]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onNext, onPrev]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (isPlayingRef.current) {
        simTimeRef.current += dt;
        const nextScrub = (scrubRef.current + dt * 0.045) % 1;
        scrubRef.current = nextScrub;
        setScrub(nextScrub);
      }

      const w = canvas.width;
      const h = canvas.height;
      const t = simTimeRef.current + scrubRef.current * 6;
      const mode = viewModeRef.current;

      if (mode === 'split') {
        const splitX = Math.round(w * splitPosRef.current);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, splitX, h);
        ctx.clip();
        drawProjectFrame(ctx, w, h, project, t, true);
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, w - splitX, h);
        ctx.clip();
        drawProjectFrame(ctx, w, h, project, t, false);
        ctx.restore();
      } else {
        drawProjectFrame(ctx, w, h, project, t, mode === 'logc');
      }

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [project]);

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = Math.max(0.02, Math.min(0.98, (clientX - rect.left) / rect.width));
    splitPosRef.current = next;
    setSplitPos(next);
  }, []);

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (viewMode !== 'split') return;
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingSplit(true);
    updateSplitFromClientX(e.clientX);
  };

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingSplit || viewMode !== 'split') return;
    updateSplitFromClientX(e.clientX);
  };

  const handleStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingSplit) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDraggingSplit(false);
  };

  const handleSliderKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft') {
      e.stopPropagation();
      e.preventDefault();
      setSplitPos((p) => {
        const next = Math.max(0.02, p - 0.04);
        splitPosRef.current = next;
        return next;
      });
    } else if (e.key === 'ArrowRight') {
      e.stopPropagation();
      e.preventDefault();
      setSplitPos((p) => {
        const next = Math.min(0.98, p + 0.04);
        splitPosRef.current = next;
        return next;
      });
    }
  };

  const updateScrubFromEvent = useCallback((clientX: number, target: HTMLDivElement) => {
    const rect = target.getBoundingClientRect();
    const next = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    scrubRef.current = next;
    setScrub(next);
  }, []);

  const handleScrubPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingScrub(true);
    updateScrubFromEvent(e.clientX, e.currentTarget);
  };

  const handleScrubPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingScrub) return;
    e.stopPropagation();
    updateScrubFromEvent(e.clientX, e.currentTarget);
  };

  const handleScrubPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingScrub) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDraggingScrub(false);
  };

  const isSplit = viewMode === 'split';
  const isLogC = viewMode === 'logc';

  return (
    <>
      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5 sm:py-3.5 md:px-7">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#e8412b]" />
          <span className="timecode truncate text-[10px] uppercase tracking-[0.2em] text-[#b4b8c2] sm:text-[11px] sm:tracking-[0.22em]">
            Screening Room · {project.index} / {project.category}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onPrev}
            className="rounded border border-white/10 p-1.5 text-[#c8ccd4] transition hover:border-[#f4a950]/50 hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f4a950]"
            aria-label="Previous project"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            className="rounded border border-white/10 p-1.5 text-[#c8ccd4] transition hover:border-[#f4a950]/50 hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f4a950]"
            aria-label="Next project"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-0.5 rounded border border-white/10 p-1.5 text-[#c8ccd4] transition hover:border-white/40 hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-white/60 sm:ml-1"
            aria-label="Close screening room"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Interactive Cinema Reel Canvas */}
      <div
        ref={stageRef}
        className={`relative aspect-video w-full select-none overflow-hidden bg-black ${
          isSplit ? 'cursor-ew-resize touch-none' : 'cursor-pointer'
        }`}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        onClick={() => {
          if (!isSplit) setIsPlaying((p) => !p);
        }}
      >
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="h-full w-full object-cover"
        />

        {/* Before/After Split Comparison Overlay */}
        {isSplit && (
          <>
            <div className="pointer-events-none absolute left-3 top-[10%] z-10 sm:left-5">
              <span className="timecode inline-flex items-center gap-1.5 rounded border border-[#58b8d9]/50 bg-black/65 px-2 py-0.5 text-[9px] tracking-[0.14em] text-[#8fd9f2] backdrop-blur-sm sm:px-2.5 sm:py-1 sm:text-[10px]">
                RAW LOG-C
              </span>
            </div>
            <div className="pointer-events-none absolute right-3 top-[10%] z-10 sm:right-5">
              <span className="timecode inline-flex items-center gap-1.5 rounded border border-[#f4a950]/50 bg-black/65 px-2 py-0.5 text-[9px] tracking-[0.14em] text-[#f7c079] backdrop-blur-sm sm:px-2.5 sm:py-1 sm:text-[10px]">
                GRADED REC.709
              </span>
            </div>

            <div
              className="pointer-events-none absolute inset-y-0 z-10 w-px bg-white/80 shadow-[0_0_12px_rgba(0,0,0,0.9)]"
              style={{ left: `${splitPos * 100}%` }}
            >
              <button
                type="button"
                role="slider"
                aria-label="Color grade split comparison"
                aria-valuemin={2}
                aria-valuemax={98}
                aria-valuenow={Math.round(splitPos * 100)}
                onKeyDown={handleSliderKeyDown}
                onClick={(e) => e.stopPropagation()}
                className={`pointer-events-auto absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-black/75 text-white shadow-lg backdrop-blur-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f4a950] sm:h-9 sm:w-9 ${
                  isDraggingSplit ? 'scale-110 border-[#f4a950] text-[#f4a950]' : 'hover:border-[#f4a950] hover:text-[#f4a950]'
                }`}
              >
                <MoveHorizontal className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            </div>
          </>
        )}

        {/* Bottom player controls */}
        <div
          className="absolute inset-x-0 bottom-0 z-20 flex flex-col gap-2 bg-gradient-to-t from-black/92 via-black/50 to-transparent px-4 pb-3 pt-10 sm:px-5 sm:pb-4"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div
            className="group relative h-2 w-full cursor-pointer py-0.5"
            onPointerDown={handleScrubPointerDown}
            onPointerMove={handleScrubPointerMove}
            onPointerUp={handleScrubPointerUp}
            onPointerCancel={handleScrubPointerUp}
          >
            <div className="relative h-1.5 w-full rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#f4a950]"
                style={{ width: `${scrub * 100}%` }}
              />
              <div
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black bg-[#f4a950] opacity-0 shadow transition-opacity group-hover:opacity-100"
                style={{ left: `${scrub * 100}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5 sm:gap-3 sm:pt-1">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#f4a950] hover:text-black focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f4a950]"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 pl-0.5" />}
              </button>
              <span className="timecode text-[11px] text-[#edeae4] sm:text-xs">
                {formatTC(scrub)}
              </span>
              <span className="hidden text-[11px] text-[#8d93a0] md:inline">
                {project.aspect} · {project.fps}
              </span>
            </div>

            {/* Interactive Color Grade Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setViewMode((m) => (m === 'split' ? 'graded' : 'split'))}
                className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-[10px] font-medium tracking-wider transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f4a950] sm:px-3 sm:text-[11px] ${
                  isSplit
                    ? 'border-[#edeae4]/60 bg-white/15 text-white'
                    : 'border-white/15 bg-white/[0.04] text-[#c8ccd4] hover:border-white/35 hover:text-white'
                }`}
                aria-pressed={isSplit}
              >
                <Columns2 className="h-3 w-3" />
                <span className="timecode">
                  {isSplit ? 'SPLIT: ON' : 'COMPARE'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode((m) => (m === 'logc' ? 'graded' : 'logc'))}
                className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-[10px] font-medium tracking-wider transition focus:outline-none focus-visible:ring-1 focus-visible:ring-[#f4a950] sm:gap-2 sm:px-3 sm:text-[11px] ${
                  isLogC
                    ? 'border-[#58b8d9]/60 bg-[#58b8d9]/15 text-[#8fd9f2]'
                    : 'border-[#f4a950]/50 bg-[#f4a950]/15 text-[#f7c079]'
                }`}
              >
                <SlidersHorizontal className="h-3 w-3" />
                <span className="timecode">
                  {isLogC ? 'RAW LOG-C' : 'GRADED REC.709'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial metadata & technical breakdown */}
      <div className="grid gap-6 px-4 py-5 sm:gap-8 sm:px-6 sm:py-7 md:grid-cols-3 md:px-8">
        <div className="md:col-span-2">
          <p className="timecode text-[10px] uppercase tracking-[0.2em] text-[#f4a950] sm:text-[11px] sm:tracking-[0.22em]">
            {project.client} · {project.year}
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-wide text-white sm:text-4xl md:text-5xl">
            {project.title}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#b7bcc6] sm:mt-4">
            {project.synopsis}
          </p>

          <div className="mt-5 flex flex-wrap gap-2 sm:mt-6">
            {project.deliverables.map((d) => (
              <span
                key={d}
                className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-[#d6d9e0] sm:px-3 sm:text-xs"
              >
                {d}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-4 border-t border-white/10 pt-5 md:border-l md:border-t-0 md:pl-7 md:pt-0">
          <div>
            <p className="timecode text-[10px] uppercase tracking-[0.2em] text-[#7c8290]">
              Camera &amp; Optics
            </p>
            <p className="mt-1 text-sm text-[#edeae4]">{project.camera}</p>
            <p className="text-xs text-[#9ca2ae]">{project.lens}</p>
          </div>
          <div>
            <p className="timecode text-[10px] uppercase tracking-[0.2em] text-[#7c8290]">
              Color Pipeline
            </p>
            <p className="mt-1 text-xs text-[#d6d9e0]">{project.colorSpace}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
            {project.stats.map((st) => (
              <div key={st.label}>
                <p className="timecode text-[9px] uppercase tracking-wider text-[#7c8290]">
                  {st.label}
                </p>
                <p className="mt-1 text-xs font-medium text-[#f4a950]">
                  {st.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Subtle keyboard shortcut cues */}
      <div className="hidden items-center justify-between gap-4 border-t border-white/10 px-6 py-2.5 text-[10px] text-[#8d93a0] sm:flex md:px-8">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="timecode rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[9px] text-[#c8ccd4]">
              Space
            </kbd>
            Play / Pause
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="timecode rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[9px] text-[#c8ccd4]">
              ←
            </kbd>
            <kbd className="timecode rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[9px] text-[#c8ccd4]">
              →
            </kbd>
            Prev / Next
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="timecode rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[9px] text-[#c8ccd4]">
              Esc
            </kbd>
            Close
          </span>
        </div>
        {isSplit && (
          <span className="timecode text-[9px] uppercase tracking-[0.14em] text-[#b4b8c2]">
            Drag frame to compare grade · {Math.round(splitPos * 100)}%
          </span>
        )}
      </div>
    </>
  );
}

export function ScreeningModal({
  project,
  onClose,
  onPrev,
  onNext,
}: ScreeningModalProps) {
  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#020305]/92 p-2.5 backdrop-blur-xl sm:p-4 md:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-lg border border-white/10 bg-[#0d0e11] shadow-2xl"
          >
            <ScreeningSession
              key={project.id}
              project={project}
              onClose={onClose}
              onPrev={onPrev}
              onNext={onNext}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
