import { useCallback, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import type { FilmProject } from '../../data/projects';

interface ReelFlipbookProps {
  projects: FilmProject[];
}

const ACCENT_HEX = ['#E43D12', '#D6536D', '#EFB11D'];

/**
 * True-to-life Stacked 3D Flipbook:
 * - Renders the REAL next/previous page directly underneath while the ACTUAL top page
 *   lifts and swings around the left spine (rotateY 0 -> -180deg) — zero blank overlay pop!
 * - Supports live finger/mouse drag-to-turn, spring-back when released early, and slow
 *   velvety easing when turned via buttons or Table of Contents.
 */
export function ReelFlipbook({ projects }: ReelFlipbookProps) {
  const totalPages = projects.length + 2; // 0 = cover, 1..N = reels, N+1 = contact back cover
  const [pageIndex, setPageIndex] = useState(0);

  // Real stacked-page flip state
  const [turnState, setTurnState] = useState<{
    from: number;
    to: number;
    dir: 'next' | 'prev';
    angle: number; // 0deg = flat right, -180deg = flipped left
    dragging: boolean;
    animating: boolean;
  } | null>(null);

  const bookRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 3, ry: -2 });
  const [isHovering, setIsHovering] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; width: number; t: number } | null>(null);
  const lastMoveRef = useRef<{ x: number; t: number } | null>(null);
  const activeVideoRef = useRef<HTMLVideoElement | null>(null);
  const finishTimerRef = useRef<number | null>(null);

  const safeIndex = totalPages > 0 ? pageIndex % totalPages : 0;
  const isCover = safeIndex === 0;
  const isBackCover = safeIndex === totalPages - 1;
  const currentProject = !isCover && !isBackCover ? projects[safeIndex - 1] : null;
  const accentFor = (idx: number) => {
    if (idx === 0) return '#E43D12';
    if (idx === totalPages - 1) return '#D6536D';
    return ACCENT_HEX[(idx - 1) % ACCENT_HEX.length];
  };
  const accent = accentFor(safeIndex);

  const scrollToContact = useCallback(() => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const clearTimer = () => {
    if (finishTimerRef.current !== null) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
  };

  const pauseVideo = () => {
    if (activeVideoRef.current) {
      activeVideoRef.current.pause();
    }
  };

  const completeTurn = useCallback(
    (targetIdx: number, dir: 'next' | 'prev', fromIdx: number) => {
      clearTimer();
      pauseVideo();
      setTurnState({
        from: fromIdx,
        to: targetIdx,
        dir,
        angle: dir === 'next' ? -180 : 0,
        dragging: false,
        animating: true,
      });

      finishTimerRef.current = window.setTimeout(() => {
        setPageIndex(targetIdx);
        setTurnState(null);
      }, 980);
    },
    []
  );

  const flipTo = useCallback(
    (targetIdx: number, dir: 'next' | 'prev') => {
      if (turnState?.animating || totalPages <= 1 || targetIdx === safeIndex) return;
      clearTimer();
      pauseVideo();

      // Mount turning sheet at start angle, then swing smoothly on next frame
      const startAngle = dir === 'next' ? 0 : -180;
      setTurnState({
        from: safeIndex,
        to: targetIdx,
        dir,
        angle: startAngle,
        dragging: false,
        animating: true,
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTurnState((prev) =>
            prev
              ? {
                  ...prev,
                  angle: dir === 'next' ? -180 : 0,
                }
              : null
          );
        });
      });

      finishTimerRef.current = window.setTimeout(() => {
        setPageIndex(targetIdx);
        setTurnState(null);
      }, 1020);
    },
    [safeIndex, totalPages, turnState?.animating]
  );

  const goNext = useCallback(() => {
    flipTo((safeIndex + 1) % totalPages, 'next');
  }, [flipTo, safeIndex, totalPages]);

  const goPrev = useCallback(() => {
    flipTo((safeIndex - 1 + totalPages) % totalPages, 'prev');
  }, [flipTo, safeIndex, totalPages]);

  // Subtle desk pointer tilt when not turning
  const handlePointerMoveTilt = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (dragStartRef.current || turnState) return;
      const el = bookRef.current;
      if (!el) return;
      if (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      setTilt({
        rx: (0.5 - py) * 7,
        ry: (px - 0.5) * 9,
      });
    },
    [turnState]
  );

  // Live finger / mouse drag handlers with velocity flick detection
  const beginDrag = (clientX: number, clientY = 0) => {
    if (turnState?.animating || totalPages <= 1) return;
    const width = bookRef.current?.getBoundingClientRect().width || 320;
    const now = performance.now();
    dragStartRef.current = { x: clientX, y: clientY, width, t: now };
    lastMoveRef.current = { x: clientX, t: now };
  };

  const moveDrag = (clientX: number, clientY = 0) => {
    if (!dragStartRef.current || turnState?.animating) return;
    const { x, y, width } = dragStartRef.current;
    const dx = clientX - x;
    const dy = clientY - y;

    // Ignore mostly-vertical scrolls so mobile page scrolling stays effortless
    if (!turnState?.dragging && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
      dragStartRef.current = null;
      return;
    }
    if (Math.abs(dx) < 6) return;

    lastMoveRef.current = { x: clientX, t: performance.now() };
    pauseVideo();

    const dir: 'next' | 'prev' = dx < 0 ? 'next' : 'prev';
    const targetIdx =
      dir === 'next'
        ? (safeIndex + 1) % totalPages
        : (safeIndex - 1 + totalPages) % totalPages;
    // Slight resistance curve near start/end feels like thick paper pivoting from binding
    const linear = Math.min(1, Math.abs(dx) / (width * 1.05));
    const eased = linear * linear * (3 - 2 * linear);
    const angle = dir === 'next' ? -eased * 180 : -180 + eased * 180;

    setTurnState({
      from: safeIndex,
      to: targetIdx,
      dir,
      angle,
      dragging: true,
      animating: false,
    });
  };

  const endDrag = (clientX: number) => {
    if (!dragStartRef.current) return;
    const { x, width, t } = dragStartRef.current;
    const dx = clientX - x;
    const last = lastMoveRef.current;
    dragStartRef.current = null;
    lastMoveRef.current = null;

    if (!turnState || !turnState.dragging) return;

    const dt = Math.max(16, (last?.t ?? performance.now()) - t);
    const velocity = Math.abs(dx) / dt; // px/ms — detects quick thumb flicks
    const ratio = Math.abs(dx) / (width * 1.05);
    const isFlick = velocity > 0.35 && Math.abs(dx) > 28;

    if (ratio > 0.22 || isFlick) {
      completeTurn(turnState.to, turnState.dir, turnState.from);
    } else {
      // Gently settle back flat to current page
      setTurnState((prev) =>
        prev
          ? {
              ...prev,
              dragging: false,
              animating: true,
              angle: prev.dir === 'next' ? 0 : -180,
            }
          : null
      );
      finishTimerRef.current = window.setTimeout(() => {
        setTurnState(null);
      }, 620);
    }
  };

  // Reusable real page renderer (used for BOTH resting page, underneath page, and turning page!)
  const renderPageContent = (idx: number, isInteractive: boolean) => {
    const pageAccent = accentFor(idx);

    if (idx === 0) {
      /* ================= FRONT COVER ================= */
      return (
        <div className="relative flex h-full min-h-[500px] flex-col items-center justify-between bg-gradient-to-br from-[#2E2421] via-[#241C1A] to-[#171210] py-10 pl-10 pr-6 text-center text-[#EBE9E1]">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(125deg, rgba(255,255,255,0.09) 0%, transparent 38%, rgba(0,0,0,0.22) 100%)',
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-black/60 via-white/12 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-7 w-px bg-white/15"
            aria-hidden="true"
          />

          <div className="relative flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E43D12]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#D6536D]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFA2B6]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#EFB11D]" />
          </div>

          <div className="relative my-auto flex flex-col items-center py-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#EBE9E1]/35 bg-[#171210] text-center shadow-[0_14px_30px_rgba(0,0,0,0.5)]">
              <span className="timecode text-[10px] font-semibold uppercase tracking-[0.14em] text-[#EBE9E1]/80">
                YOUR LOGO
              </span>
            </div>
            <p className="timecode mt-5 text-[10px] uppercase tracking-[0.22em] text-[#FFA2B6]">
              Selected Reels · 9:16
            </p>
            <h3 className="font-editorial mt-3 text-4xl font-medium leading-[1.06] tracking-[-0.02em] text-[#EBE9E1]">
              Swipe to see
              <br />
              <em className="font-normal text-[#EFB11D]">my works.</em>
            </h3>
            <p className="mt-3 max-w-[240px] text-xs leading-relaxed text-[#C8BEB3]">
              Drag or swipe left to turn the page like a real book.
            </p>

            {isInteractive && (
              <button
                type="button"
                onClick={goNext}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#E43D12] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(228,61,18,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#C8320D]"
              >
                <span>Open First Reel</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="relative flex w-full items-center justify-between border-t border-white/10 pt-3.5 text-[10px] text-[#C8BEB3]">
            <span>YOUR BRAND</span>
            <span className="timecode text-[#EFB11D]">
              Cover · {projects.length} Reels
            </span>
          </div>
        </div>
      );
    }

    if (idx === totalPages - 1) {
      /* ================= FINAL CTA PAGE ================= */
      return (
        <div className="relative flex h-full min-h-[500px] flex-col justify-between overflow-hidden bg-[#E43D12] py-8 pl-10 pr-6 text-left text-[#EBE9E1]">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#241C1A]/35 via-black/10 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-7 w-px bg-white/20"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute right-5 top-5 h-7 w-7 border-r-2 border-t-2 border-[#EFB11D]/85"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute bottom-5 right-5 h-7 w-7 border-b-2 border-r-2 border-[#FFA2B6]/80"
            aria-hidden="true"
          />

          <div className="relative flex items-center justify-between">
            <span className="timecode rounded-full bg-[#241C1A] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#EFB11D]">
              Final Page
            </span>
            <span className="timecode text-[10px] text-white/80">9:16 Reels</span>
          </div>

          <div className="relative my-auto py-4">
            <p className="timecode text-[10px] uppercase tracking-[0.2em] text-[#FFA2B6]">
              Ready for your edit?
            </p>
            <h3 className="font-editorial mt-2 text-4xl font-medium leading-[1.03] tracking-[-0.02em] text-white">
              Let&apos;s cut your
              <br />
              <em className="font-normal text-[#EFB11D]">next Reel.</em>
            </h3>
            <p className="mt-3 max-w-[240px] text-xs leading-relaxed text-[#FFEBE5]">
              Share your raw clips directly — fast 24–48h turnaround with clean captions and
              smooth flow.
            </p>

            {isInteractive && (
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={scrollToContact}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#241C1A] px-5 py-2.5 text-xs font-semibold text-[#EBE9E1] shadow-[0_10px_24px_rgba(36,28,26,0.3)] transition-all hover:-translate-y-0.5 hover:bg-black"
                >
                  <span>Book an Edit</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToContact();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/40 bg-white/15 px-5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-[#E43D12]"
                >
                  <span>WhatsApp Quick Chat</span>
                </a>
              </div>
            )}
          </div>

          <div className="relative flex items-center justify-between border-t border-white/25 pt-3 text-[11px] text-white/90">
            {isInteractive ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-[#EFB11D]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Back to Cover</span>
              </button>
            ) : (
              <span>Back to Cover</span>
            )}
            <span className="timecode text-[10px]">YOUR BRAND</span>
          </div>
        </div>
      );
    }

    /* ================= REEL VIDEO PAGE ================= */
    const proj = projects[idx - 1];
    if (!proj) return null;

    return (
      <div className="relative flex h-full min-h-[500px] flex-col items-center justify-between bg-gradient-to-l from-[#F5F3EE] via-[#F2EFE8] to-[#E6E2D7] pb-5 pl-9 pr-4 pt-5">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-7 bg-gradient-to-r from-[#241C1A]/28 via-[#241C1A]/8 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 left-6 z-10 w-px bg-[#C7C0B2]/90"
          aria-hidden="true"
        />

        <div className="mb-3 flex w-full items-center justify-between">
          <span
            className="timecode rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white"
            style={{ backgroundColor: pageAccent }}
          >
            Reel {String(idx).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
          </span>
          <span className="timecode text-[10px] text-[#786760]">
            {proj.aspect} · {proj.fps}
          </span>
        </div>

        <div className="relative w-full max-w-[235px] overflow-hidden rounded-[22px] border border-[#241C1A]/20 bg-[#241C1A] p-1.5 shadow-[0_20px_42px_rgba(36,28,26,0.28)]">
          <div className="mb-1 flex items-center justify-between px-2 pt-0.5">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: pageAccent }}
            />
            <span className="h-1 w-10 rounded-full bg-white/25" />
            <span className="timecode text-[9px] text-[#EBE9E1]/70">{proj.index}</span>
          </div>
          <div className="aspect-[9/16] w-full overflow-hidden rounded-[17px] bg-black">
            {isInteractive && proj.videoSrc ? (
              <video
                ref={activeVideoRef}
                key={proj.id}
                src={proj.videoSrc}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#181412] text-center text-[#EBE9E1]/70">
                <span className="font-editorial text-4xl text-[#EFB11D]/70">
                  {proj.index}
                </span>
                <span className="timecode mt-1 text-[9px] uppercase tracking-[0.18em]">
                  {proj.aspect} Video Slot
                </span>
                <span className="mt-1.5 px-4 text-[10px] text-[#EBE9E1]/50">
                  Add your reel video
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-3.5 w-full border-t border-[#E2DFD5] pt-2.5 text-center">
          <p className="font-editorial text-lg font-medium text-[#241C1A]">{proj.title}</p>
          <p className="text-[11px] text-[#786760]">{proj.category}</p>
        </div>
      </div>
    );
  };

  // Determine which REAL page sits underneath vs which REAL page swings on top
  const isTurning = turnState !== null;
  const basePageIdx = isTurning
    ? turnState.dir === 'next'
      ? turnState.to
      : turnState.from
    : safeIndex;
  const turningPageIdx = isTurning
    ? turnState.dir === 'next'
      ? turnState.from
      : turnState.to
    : safeIndex;
  const turningIsCover =
    turningPageIdx === 0 || turningPageIdx === totalPages - 1;
  const sheetAngle = turnState?.angle ?? 0;
  const bendIntensity = Math.sin((Math.abs(sheetAngle) * Math.PI) / 180);

  // Real physical distinction:
  // - Front/Back hardcover ("attai"): firm, stiff, heavy, minimal flex
  // - Inner Reel pages ("paper"): soft, light, silky flexible curl & arch
  const turnTransform = turningIsCover
    ? `translateZ(${(bendIntensity * 16).toFixed(1)}px) rotateY(${sheetAngle.toFixed(
        2
      )}deg) skewY(${(
        (turnState?.dir === 'next' ? -1 : 1) *
        bendIntensity *
        1.4
      ).toFixed(2)}deg) scaleX(${(1 - bendIntensity * 0.015).toFixed(3)})`
    : `translateZ(${(bendIntensity * 54).toFixed(1)}px) rotateY(${sheetAngle.toFixed(
        2
      )}deg) skewY(${(
        (turnState?.dir === 'next' ? -1 : 1) *
        bendIntensity *
        11
      ).toFixed(2)}deg) scaleX(${(1 - bendIntensity * 0.14).toFixed(3)})`;

  const turnTransition = turnState?.dragging
    ? 'none'
    : turningIsCover
      ? 'transform 1120ms cubic-bezier(0.28, 0.56, 0.2, 1)'
      : 'transform 860ms cubic-bezier(0.2, 0.72, 0.26, 1)';

  return (
    <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-12">
      {/* ================= 3D STACKED-PAGE BOOK (MOBILE ONLY, RIGHT ON DESKTOP) ================= */}
      <div
        className="mx-auto w-full max-w-[390px] select-none lg:order-2 lg:col-span-5 lg:mx-0 lg:justify-self-end"
        style={{ touchAction: 'pan-y' }}
        onTouchStart={(e) => {
          if ((e.target as HTMLElement).closest('video, button, a')) return;
          const t = e.touches[0];
          if (t) {
            setIsHovering(true);
            beginDrag(t.clientX, t.clientY);
          }
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          if (t) moveDrag(t.clientX, t.clientY);
        }}
        onTouchEnd={(e) => {
          const x = e.changedTouches[0]?.clientX;
          if (typeof x === 'number') endDrag(x);
          setIsHovering(false);
          setTilt({ rx: 3, ry: -2 });
        }}
        onMouseDown={(e) => {
          if ((e.target as HTMLElement).closest('video, button, a')) return;
          beginDrag(e.clientX, e.clientY);
        }}
        onMouseMove={(e) => moveDrag(e.clientX, e.clientY)}
        onMouseUp={(e) => endDrag(e.clientX)}
        onMouseLeave={(e) => {
          if (dragStartRef.current) endDrag(e.clientX);
          setIsHovering(false);
          setTilt({ rx: 3, ry: -2 });
        }}
      >
        <div
          ref={bookRef}
          onMouseMove={handlePointerMoveTilt}
          onMouseEnter={() => setIsHovering(true)}
          className="relative cursor-grab pb-6 pt-2 active:cursor-grabbing"
          style={{ perspective: '2200px' }}
        >
          {/* Grounded desk shadow */}
          <div
            className="pointer-events-none absolute inset-x-4 bottom-0 h-10 rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(36,28,26,0.34) 0%, rgba(36,28,26,0.12) 48%, transparent 76%)',
            }}
            aria-hidden="true"
          />

          <div
            className={`relative pr-3.5 ${!isHovering && !isTurning ? 'animate-float-3d-gentle' : ''}`}
            style={{
              transformStyle: 'preserve-3d',
              transform:
                isHovering || isTurning
                  ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
                  : undefined,
              transition: isHovering
                ? 'transform 140ms ease-out'
                : 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Physical back hardcover board */}
            <div
              className="pointer-events-none absolute -bottom-3.5 left-1.5 right-0 top-3 rounded-r-[18px] rounded-l-[10px] bg-[#1b1412] shadow-[0_24px_50px_rgba(36,28,26,0.34)]"
              style={{ transform: 'translateZ(-18px)' }}
              aria-hidden="true"
            />
            {/* Thick ruled paper edge stack */}
            <div
              className="pointer-events-none absolute -bottom-2.5 left-1 right-1 top-2 rounded-r-[17px] rounded-l-[10px] border border-[#C7C0B2]"
              style={{
                transform: 'translateZ(-11px)',
                background:
                  'repeating-linear-gradient(to right, #EDE9DF 0px, #EDE9DF 2px, #D9D2C4 3px, #EDE9DF 4px)',
              }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-1.5 left-0.5 right-2 top-1 rounded-r-[16px] rounded-l-[10px] border border-[#CFC9BC] bg-[#F2EFE8]"
              style={{ transform: 'translateZ(-5px)' }}
              aria-hidden="true"
            />

            {/* Book Frame holding UNDERNEATH REAL PAGE + CURLING REAL TOP PAGE */}
            <div
              className="relative min-h-[500px] overflow-visible rounded-r-[18px] rounded-l-[10px]"
              style={{
                perspective: '1100px',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Layer A: REAL Underneath Page (already visible as the top page lifts!) */}
              <div className="relative min-h-[500px] overflow-hidden rounded-r-[18px] rounded-l-[10px] border border-[#CFC9BC] shadow-[0_18px_46px_rgba(36,28,26,0.22)]">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1.5"
                  style={{ backgroundColor: accentFor(basePageIdx) }}
                />
                {renderPageContent(basePageIdx, !isTurning)}

                {/* Subtle physical corner-peel hint on resting page */}
                {!isTurning && !isBackCover && (
                  <div
                    className="pointer-events-none absolute bottom-0 right-0 z-20 h-9 w-9 overflow-hidden"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full w-full"
                      style={{
                        background:
                          'linear-gradient(135deg, transparent 48%, rgba(36,28,26,0.12) 50%, rgba(245,243,238,0.85) 56%, rgba(214,207,194,0.95) 100%)',
                        boxShadow: '-3px -3px 8px rgba(36,28,26,0.16)',
                      }}
                    />
                  </div>
                )}

                {/* Two-stage realistic cast shadow from lifted page onto underneath page */}
                {isTurning && (
                  <div
                    className="pointer-events-none absolute inset-0 z-20"
                    style={{
                      background: `linear-gradient(to right,
                        rgba(20,14,12,${(0.52 * bendIntensity + 0.16 * Math.max(0, 1 - Math.abs(sheetAngle) / 180)).toFixed(2)}) 0%,
                        rgba(20,14,12,${(0.24 * Math.max(0, 1 - Math.abs(sheetAngle) / 180)).toFixed(2)}) ${Math.round(
                          18 + (1 - Math.abs(sheetAngle) / 180) * 42
                        )}%,
                        transparent ${Math.round(48 + (1 - Math.abs(sheetAngle) / 180) * 42)}%)`,
                    }}
                    aria-hidden="true"
                  />
                )}
              </div>

              {/* Layer B: REAL Turning Top Page — stiff board for Covers, soft flexible curl for inner paper */}
              {isTurning && (
                <div
                  className="pointer-events-none absolute inset-0 z-30"
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                    transform: turnTransform,
                    transition: turnTransition,
                  }}
                  aria-hidden="true"
                >
                  {/* Front face */}
                  <div
                    className={`absolute inset-0 overflow-hidden rounded-l-[10px] border ${
                      turningIsCover
                        ? 'border-[#1b1412] shadow-[0_26px_54px_rgba(24,16,14,0.46)]'
                        : 'border-[#CFC9BC]/80 shadow-[0_24px_48px_rgba(36,28,26,0.22)]'
                    }`}
                    style={{
                      backfaceVisibility: 'hidden',
                      borderTopRightRadius: turningIsCover
                        ? '18px'
                        : `${Math.round(18 + bendIntensity * 44)}px`,
                      borderBottomRightRadius: turningIsCover
                        ? '18px'
                        : `${Math.round(18 + bendIntensity * 62)}px`,
                    }}
                  >
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-1.5"
                      style={{ backgroundColor: accentFor(turningPageIdx) }}
                    />
                    {renderPageContent(turningPageIdx, false)}

                    {turningIsCover ? (
                      /* Hardcover stiff matte linen sheen + thick board rim */
                      <>
                        <div
                          className="pointer-events-none absolute inset-0 z-30"
                          style={{
                            background: `linear-gradient(to left,
                              rgba(0,0,0,${(bendIntensity * 0.24).toFixed(2)}) 0%,
                              rgba(255,255,255,${(bendIntensity * 0.14).toFixed(2)}) 22%,
                              rgba(0,0,0,${(bendIntensity * 0.18).toFixed(2)}) 100%)`,
                          }}
                        />
                        <div
                          className="pointer-events-none absolute inset-y-0 right-0 z-30 w-1.5"
                          style={{
                            background:
                              'linear-gradient(to left, rgba(20,14,12,0.75), rgba(255,255,255,0.18))',
                            opacity: bendIntensity,
                          }}
                        />
                      </>
                    ) : (
                      /* Soft flexible inner paper multi-wave light & shadow */
                      <>
                        <div
                          className="pointer-events-none absolute inset-0 z-30"
                          style={{
                            background: `linear-gradient(to left,
                              rgba(36,28,26,${(bendIntensity * 0.22).toFixed(2)}) 0%,
                              rgba(255,253,248,${(bendIntensity * 0.44).toFixed(2)}) 14%,
                              rgba(36,28,26,${(bendIntensity * 0.12).toFixed(2)}) 34%,
                              rgba(255,253,248,${(bendIntensity * 0.24).toFixed(2)}) 56%,
                              rgba(36,28,26,${(bendIntensity * 0.08).toFixed(2)}) 78%,
                              rgba(36,28,26,${(bendIntensity * 0.26).toFixed(2)}) 100%)`,
                          }}
                        />
                        <div
                          className="pointer-events-none absolute inset-y-0 right-0 z-30 w-3"
                          style={{
                            background:
                              'linear-gradient(to left, rgba(255,252,245,0.9), rgba(226,219,206,0.35), transparent)',
                            opacity: bendIntensity,
                          }}
                        />
                      </>
                    )}
                  </div>

                  {/* Back face — dark cloth inner lining for Covers, soft grained cream sheet for Paper */}
                  <div
                    className={`absolute inset-0 flex items-center justify-center rounded-r-[10px] border ${
                      turningIsCover
                        ? 'border-[#332724] shadow-[0_26px_54px_rgba(24,16,14,0.42)]'
                        : 'border-[#D4CCBC] shadow-[0_22px_44px_rgba(36,28,26,0.2)]'
                    }`}
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                      borderTopLeftRadius: turningIsCover
                        ? '18px'
                        : `${Math.round(18 + bendIntensity * 44)}px`,
                      borderBottomLeftRadius: turningIsCover
                        ? '18px'
                        : `${Math.round(18 + bendIntensity * 62)}px`,
                      background: turningIsCover
                        ? 'linear-gradient(to left, #1c1513 0%, #2b211e 42%, #1e1715 100%)'
                        : `linear-gradient(to left,
                            #DDD5C5 0%,
                            #FAF8F3 ${Math.round(18 + bendIntensity * 26)}%,
                            #E6DFD1 ${Math.round(52 + bendIntensity * 14)}%,
                            #F4F1EA 100%)`,
                    }}
                  >
                    <span
                      className={`timecode text-xs uppercase tracking-[0.22em] ${
                        turningIsCover ? 'text-[#EBE9E1]/35' : 'text-[#786760]/45'
                      }`}
                    >
                      {turningIsCover ? 'Hardcover · YOUR BRAND' : 'YOUR BRAND'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Book Page Navigation Bar */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={turnState?.animating || totalPages <= 1}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#CFC9BC] bg-[#F5F3EE] px-4 py-2 text-[11px] font-semibold text-[#241C1A] shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#241C1A] hover:bg-[#241C1A] hover:text-[#EBE9E1] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isCover ? 'Final Page' : 'Prev'}</span>
            <span className="sm:hidden">Prev</span>
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const active = idx === safeIndex;
              const isDotCover = idx === 0;
              const isDotBack = idx === totalPages - 1;
              const dotHex = isDotCover
                ? '#241C1A'
                : isDotBack
                  ? '#E43D12'
                  : ACCENT_HEX[(idx - 1) % ACCENT_HEX.length];
              return (
                <button
                  key={
                    isDotCover
                      ? 'cover'
                      : isDotBack
                        ? 'back-cover'
                        : projects[idx - 1]?.id
                  }
                  type="button"
                  aria-label={
                    isDotCover
                      ? 'Go to Cover'
                      : isDotBack
                        ? 'Go to Contact page'
                        : `Go to Reel ${idx}`
                  }
                  onClick={() => flipTo(idx, idx > safeIndex ? 'next' : 'prev')}
                  className={`h-2 rounded-full transition-all ${
                    active ? 'w-7' : 'w-2 opacity-35 hover:opacity-80'
                  }`}
                  style={{ backgroundColor: dotHex }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            disabled={turnState?.animating || totalPages <= 1}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E43D12] px-4 py-2 text-[11px] font-semibold text-white shadow-[0_6px_18px_rgba(228,61,18,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#C8320D] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isBackCover ? (
              <>
                <RotateCcw className="h-3 w-3" />
                <span>Start</span>
              </>
            ) : (
              <>
                <span>{isCover ? 'Open' : 'Next'}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* ================= DESKTOP-ONLY EDITORIAL INDEX (LEFT SIDE ON DESKTOP) ================= */}
      <aside className="hidden lg:order-1 lg:col-span-7 lg:flex lg:flex-col lg:justify-between lg:pr-6">
        {isCover ? (
          <div>
            <p className="timecode text-xs font-medium uppercase tracking-[0.16em] text-[#E43D12]">
              Inside the Reel Book
            </p>
            <h3 className="font-editorial mt-3 text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-[#241C1A]">
              Three vertical edits, bound into one flipbook.
            </h3>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#5C4D47]">
              Drag the book on the right directly to lift and turn the real page, or jump to
              any reel chapter below.
            </p>
          </div>
        ) : currentProject ? (
          <div>
            <div className="flex items-center gap-3">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: accent }}
              />
              <p className="timecode text-xs font-medium uppercase tracking-[0.14em] text-[#5C4D47]">
                Now Viewing · {currentProject.category}
              </p>
            </div>
            <h3 className="font-editorial mt-3 text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-[#241C1A]">
              {currentProject.title}
            </h3>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#5C4D47]">
              {currentProject.synopsis}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {currentProject.deliverables.map((item) => (
                <span
                  key={item}
                  className="rounded-sm border border-[#CFC9BC] bg-[#F5F3EE] px-3 py-1 text-xs font-medium text-[#241C1A]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ) : isBackCover ? (
          <div>
            <p className="timecode text-xs font-medium uppercase tracking-[0.16em] text-[#E43D12]">
              Final Page · Let&apos;s Collaborate
            </p>
            <h3 className="font-editorial mt-3 text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-[#241C1A]">
              Liked the cuts? Let&apos;s edit your next Reel.
            </h3>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#5C4D47]">
              Reach out on WhatsApp, Instagram, or email with your raw vertical footage and
              target vibe — replies usually land within 24 hours.
            </p>
            <button
              type="button"
              onClick={scrollToContact}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E43D12] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(228,61,18,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#C8320D]"
            >
              <span>Go to Contact</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        <div className="mt-10 border-t border-[#CFC9BC]">
          <p className="timecode py-3 text-[10px] uppercase tracking-[0.18em] text-[#786760]">
            Table of Contents — Click to flip page
          </p>
          {projects.map((p, idx) => {
            const targetPage = idx + 1;
            const active = safeIndex === targetPage;
            const rowColor = ACCENT_HEX[idx % ACCENT_HEX.length];
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => flipTo(targetPage, targetPage > safeIndex ? 'next' : 'prev')}
                className={`group flex w-full items-center justify-between border-t border-[#CFC9BC] py-4 text-left transition-all ${
                  active ? 'pl-3' : 'hover:pl-2'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className="timecode inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold text-white transition-transform group-hover:scale-105"
                    style={{ backgroundColor: active ? rowColor : '#241C1A' }}
                  >
                    {p.index}
                  </span>
                  <div>
                    <p
                      className={`text-base font-medium transition-colors ${
                        active ? 'text-[#E43D12]' : 'text-[#241C1A] group-hover:text-[#E43D12]'
                      }`}
                    >
                      {p.title}
                    </p>
                    <p className="text-xs text-[#5C4D47]">
                      {p.category} · {p.aspect} · {p.fps}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                    active ? 'text-[#E43D12]' : 'text-[#786760]'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
