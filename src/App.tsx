import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Menu, X } from 'lucide-react';
import {
  ABOUT_INFO,
  CATEGORIES,
  PROCESS_STEPS,
  PROJECTS,
  SERVICES,
  type ProjectCategory,
} from './data/projects';
import { Tilt3D } from './components/ui/Tilt3D';
import { ReelFlipbook } from './components/ui/ReelFlipbook';

const NAV_ITEMS = [
  { label: 'Overview', id: 'top' },
  { label: 'About', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Reels', id: 'work' },
  { label: 'Contact', id: 'contact' },
] as const;

export function App() {
  const [activeNav, setActiveNav] = useState<string>('top');
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [activeServiceIdx, setActiveServiceIdx] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    service: SERVICES[0].title,
    message: '',
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Sync active nav item with scroll position
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { threshold: [0.25, 0.5], rootMargin: '-80px 0px -25% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const scrollTo = (id: string) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookService = (serviceTitle: string) => {
    setFormState((prev) => ({ ...prev, service: serviceTitle }));
    setFormSubmitted(false);
    scrollTo('contact');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) return;
    setFormSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#EBE9E1] text-[#241C1A]">
      {/* ================= FIXED EDITORIAL HEADER ================= */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-[#D4CFC3] bg-[#EBE9E1]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 md:px-10">
          <button
            type="button"
            onClick={() => scrollTo('top')}
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E43D12] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EBE9E1]"
          >
            <span
              aria-label="YOUR LOGO"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E43D12]/35 bg-[#241C1A] text-[5px] font-semibold leading-tight tracking-tight text-[#EBE9E1]"
            >
              YOUR LOGO
            </span>
            <span className="text-sm font-semibold tracking-[-0.01em] text-[#241C1A]">
              YOUR NAME
            </span>
            <span className="hidden text-xs text-[#786760] sm:inline">
              / Short-Form Editor
            </span>
          </button>

          <nav className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className={`relative py-1 text-xs transition-colors ${
                    isActive
                      ? 'font-medium text-[#E43D12]'
                      : 'text-[#5C4D47] hover:text-[#241C1A]'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#E43D12] transition-opacity ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="group inline-flex items-center gap-2 rounded-full bg-[#E43D12] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(228,61,18,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#C8320D] hover:shadow-[0_10px_24px_rgba(228,61,18,0.38)]"
            >
              <span>Inquire</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#E43D12] transition-transform group-hover:rotate-12">
                <ArrowUpRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#CFC9BC] bg-[#F5F3EE] text-[#241C1A] transition-colors hover:border-[#241C1A] hover:bg-[#241C1A] hover:text-[#EBE9E1] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="animate-service-reveal border-t border-[#D4CFC3] bg-[#FBF9F5] px-6 pb-6 pt-4 shadow-[0_18px_40px_rgba(36,28,26,0.12)] md:hidden">
            <nav className="flex flex-col divide-y divide-[#E2DFD5]">
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollTo(item.id)}
                    className={`flex items-center justify-between py-3.5 text-left text-sm transition-colors ${
                      isActive
                        ? 'font-semibold text-[#E43D12]'
                        : 'font-medium text-[#241C1A] hover:text-[#E43D12]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="timecode text-[10px] text-[#786760]">
                        0{idx + 1}
                      </span>
                      {item.label}
                    </span>
                    <ArrowRight
                      className={`h-3.5 w-3.5 ${
                        isActive ? 'text-[#E43D12]' : 'text-[#9A8982]'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 flex items-center gap-2 pt-2">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo('contact');
                }}
                className="flex-1 rounded-full border border-[#CFC9BC] bg-[#EBE9E1] py-2 text-center text-xs font-semibold text-[#241C1A]"
              >
                WhatsApp
              </a>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo('contact');
                }}
                className="flex-1 rounded-full border border-[#CFC9BC] bg-[#EBE9E1] py-2 text-center text-xs font-semibold text-[#241C1A]"
              >
                Instagram
              </a>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* ================= 1. HERO (UPGRADED AWWWARDS-GRADE EDITORIAL COVER) ================= */}
        <section
          id="top"
          className="paper-texture relative flex min-h-screen flex-col justify-between overflow-x-clip px-6 pb-8 pt-24 md:px-10 md:pt-28"
        >
          {/* Subtle vertical viewfinder side markings (desktop only) */}
          <span
            className="timecode pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 -rotate-90 text-[10px] tracking-[0.26em] text-[#786760]/70 lg:block"
            aria-hidden="true"
          >
            00:00:24 · 9:16
          </span>
          <span
            className="timecode pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rotate-90 text-[10px] tracking-[0.26em] text-[#786760]/70 lg:block"
            aria-hidden="true"
          >
            YOUR BRAND · 2026
          </span>

          {/* Quiet top metadata row */}
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between text-[11px] font-medium text-[#5C4D47]">
            <span className="timecode inline-flex items-center gap-2 text-[#E43D12]">
              <span className="h-2 w-2 rounded-full bg-[#E43D12]" />
              9:16 REELS &amp; SHORTS
            </span>
            <span className="timecode hidden sm:inline">
              ARCHIVE · {ABOUT_INFO.projectsCompleted}
            </span>
            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="border-b border-[#241C1A]/35 pb-0.5 text-[#241C1A] transition-colors hover:border-[#E43D12] hover:text-[#E43D12]"
            >
              24–48h Turnaround
            </button>
          </div>

          {/* Monumental Centered Stage: stacked cleanly on mobile, overlapping 3D poster on desktop */}
          <div className="relative mx-auto my-auto flex w-full max-w-6xl flex-col items-center justify-center py-8 text-center">
            <div className="relative flex w-full flex-col-reverse items-center justify-center gap-6 sm:block">
              {/* Typography wrapper */}
              <div className="relative flex w-full items-center justify-center">
                <span
                  className="font-editorial text-stroke-vermilion pointer-events-none absolute -translate-y-2 select-none whitespace-nowrap text-[clamp(2.6rem,11.5vw,11rem)] font-medium leading-[0.82] tracking-[-0.04em] sm:-translate-y-5"
                  aria-hidden="true"
                >
                  YOUR NAME
                </span>
                <h1
                  className="font-editorial pointer-events-none relative select-none whitespace-nowrap text-[clamp(2.6rem,11.5vw,11rem)] font-medium leading-[0.82] tracking-[-0.04em] text-[#E43D12]"
                  aria-label="YOUR NAME — Short-Form Video Editor"
                >
                  YOUR NAME
                </h1>
              </div>

              {/* Elevated 3D Emblem: above name on mobile, overlapping center on sm+ desktop */}
              <div className="relative z-10 sm:absolute sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2">
                <div className="animate-float-3d-gentle">
                  <Tilt3D
                    maxTilt={14}
                    scale={1.06}
                    className="relative h-[136px] w-[136px] rounded-full sm:h-[225px] sm:w-[225px] md:h-[260px] md:w-[260px]"
                  >
                    <div
                      className="relative h-full w-full"
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      {/* Outer counter-rotating 3D marigold dashed ring */}
                      <div
                        className="pointer-events-none absolute -inset-5 flex items-center justify-center sm:-inset-10"
                        style={{ perspective: '900px', transform: 'translateZ(-24px)' }}
                      >
                        <div className="animate-orbit-tilt-reverse h-full w-full rounded-full border border-dashed border-[#EFB11D]/85" />
                      </div>

                      {/* Inner rotating 3D blush orbital ring */}
                      <div
                        className="pointer-events-none absolute -inset-3 flex items-center justify-center sm:-inset-6"
                        style={{ perspective: '900px', transform: 'translateZ(-14px)' }}
                      >
                        <div className="animate-orbit-tilt h-full w-full rounded-full border-2 border-[#FFA2B6]/95" />
                      </div>

                      {/* Marigold offset shadow disc */}
                      <div
                        className="pointer-events-none absolute inset-0 rounded-full bg-[#EFB11D]"
                        style={{ transform: 'translate3d(8px, 8px, -20px)' }}
                      />

                      {/* Elevated logo placeholder */}
                      <div
                        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border-4 border-[#EBE9E1] bg-[#241C1A] text-center shadow-[0_28px_64px_rgba(36,28,26,0.3)]"
                        style={{ transform: 'translateZ(26px)' }}
                      >
                        <span className="timecode text-xs font-semibold uppercase tracking-[0.2em] text-[#EBE9E1]/80 sm:text-sm">
                          YOUR LOGO
                        </span>
                      </div>
                    </div>
                  </Tilt3D>
                </div>
              </div>
            </div>

            {/* Crisp Editorial Subtitle & Dual Pill Actions */}
            <p className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#D6536D] sm:mt-20">
              <span className="h-px w-5 bg-[#D6536D]/60" />
              Short-Form Video Editor
              <span className="h-px w-5 bg-[#D6536D]/60" />
            </p>
            <p className="font-editorial mt-2 max-w-xl text-2xl leading-[1.22] tracking-[-0.015em] text-[#241C1A] sm:text-3xl">
              I turn raw vertical footage into{' '}
              <em className="font-normal text-[#E43D12]">scroll-stopping Reels.</em>
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => scrollTo('work')}
                className="inline-flex items-center gap-2 rounded-full bg-[#E43D12] px-7 py-3 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(228,61,18,0.3)] transition-all hover:-translate-y-0.5 hover:bg-[#C8320D]"
              >
                <span>Open Reel Book</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollTo('services')}
                className="inline-flex items-center gap-2 rounded-full border border-[#241C1A]/25 bg-[#F5F3EE] px-7 py-3 text-xs font-semibold text-[#241C1A] transition-all hover:-translate-y-0.5 hover:border-[#241C1A] hover:bg-[#241C1A] hover:text-[#EBE9E1]"
              >
                <span>See Services</span>
              </button>
            </div>
          </div>

          {/* Seamless Infinite Editorial Marquee Ticker */}
          <div className="-mx-6 overflow-hidden border-y border-[#D4CFC3] bg-[#F5F3EE]/65 py-3 md:-mx-10">
            <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.16em] text-[#5C4D47]">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center gap-8">
                  <span>9:16 Vertical Reels</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E43D12]" />
                  <span>Hook-First Cuts</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D6536D]" />
                  <span>Animated Captions</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#EFB11D]" />
                  <span>Speed Ramps</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFA2B6]" />
                  <span>Beat-Synced Sound</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E43D12]" />
                  <span>Color Grading</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D6536D]" />
                  <span>24–48h Delivery</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#EFB11D]" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 2. ABOUT (EDITORIAL SPREAD + DROP-IN PORTRAIT SLOT) ================= */}
        <section
          id="about"
          className="flex min-h-screen flex-col justify-center overflow-x-clip border-t border-[#D4CFC3] bg-[#E2DFD5] px-6 py-24 md:px-10"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              {/* Left: Open-Air Cutout Portrait Stage (for transparent PNG — zero boxy frame!) */}
              <div className="mx-auto w-full max-w-[360px] lg:col-span-5 lg:mx-0 lg:max-w-none">
                <Tilt3D maxTilt={8} scale={1.02} glare={false} className="overflow-visible">
                  <div
                    className="relative flex aspect-[4/5] w-full flex-col items-center justify-end overflow-visible pt-10"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {/* Subtle giant background stroke text behind cutout */}
                    <span
                      className="font-editorial text-stroke-vermilion pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 select-none text-[clamp(4.5rem,9vw,6.8rem)] font-medium leading-none tracking-[-0.04em]"
                      style={{ transform: 'translate(-50%, 0) translateZ(-32px)' }}
                      aria-hidden="true"
                    >
                      Editor
                    </span>

                    {/* Bold vermilion arched studio backdrop behind transparent cutout */}
                    <div
                      className="absolute inset-x-4 bottom-0 top-14 overflow-hidden rounded-t-[190px] rounded-b-[28px] bg-[#E43D12] shadow-[0_28px_60px_rgba(228,61,18,0.28)]"
                      style={{ transform: 'translateZ(-16px)' }}
                      aria-hidden="true"
                    >
                      {/* Marigold geometric sun disc inside arch */}
                      <div className="absolute -right-8 top-8 h-36 w-36 rounded-full bg-[#EFB11D]/90" />
                      {/* Soft blush bottom gradient wash */}
                      <div
                        className="absolute inset-x-0 bottom-0 h-32"
                        style={{
                          background:
                            'linear-gradient(to top, rgba(36,28,26,0.34), transparent)',
                        }}
                      />
                    </div>

                    {/* Rotating 3D blush halo ring framing head/shoulders */}
                    <div
                      className="pointer-events-none absolute inset-x-2 top-10 flex h-[220px] items-center justify-center sm:h-[250px]"
                      style={{ perspective: '900px', transform: 'translateZ(-8px)' }}
                      aria-hidden="true"
                    >
                      <div className="animate-orbit-tilt h-full w-full rounded-full border-2 border-[#FFA2B6]/90" />
                    </div>

                    {/* Grounded contact shadow where cutout stands */}
                    <div
                      className="pointer-events-none absolute bottom-3 left-1/2 h-6 w-48 -translate-x-1/2 rounded-full bg-[#241C1A]/40 blur-lg"
                      style={{ transform: 'translate(-50%, 0) translateZ(6px)' }}
                      aria-hidden="true"
                    />

                    {/* Drop-in Transparent Cutout PNG Slot:
                        Replace placeholder block below with:
                        <img
                          src="/your-photo.png"
                          alt="YOUR NAME — Short-Form Video Editor"
                          className="relative z-10 h-[108%] w-auto object-contain object-bottom drop-shadow-[0_22px_34px_rgba(36,28,26,0.38)]"
                          style={{ transform: 'translateZ(28px)' }}
                        />
                    */}
                    <div
                      className="relative z-10 flex h-[84%] w-[78%] flex-col items-center justify-end pb-7 text-center"
                      style={{ transform: 'translateZ(26px)' }}
                    >
                      {/* Clean minimal human bust silhouette guide */}
                      <div className="flex flex-col items-center opacity-90">
                        <div className="h-20 w-20 rounded-full border-2 border-dashed border-[#EBE9E1]/80 bg-[#241C1A]/20 backdrop-blur-[2px]" />
                        <div className="mt-2.5 h-28 w-40 rounded-t-[72px] border-2 border-b-0 border-dashed border-[#EBE9E1]/80 bg-[#241C1A]/20 backdrop-blur-[2px]" />
                      </div>
                      <p className="timecode mt-4 rounded-full bg-[#241C1A] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#EFB11D] shadow-md">
                        your-photo.png
                      </p>
                      <p className="mt-1.5 text-[11px] font-medium text-[#FFEBE5]">
                        Background-removed PNG drops right here
                      </p>
                    </div>
                  </div>
                </Tilt3D>
              </div>

              {/* Right: Editorial Bio, Stats & Capabilities */}
              <div className="lg:col-span-7">
                <p className="timecode text-xs font-medium text-[#E43D12]">01 / About</p>
                <h2 className="font-editorial mt-3 text-4xl font-medium leading-[1.06] tracking-[-0.02em] text-[#241C1A] sm:text-5xl">
                  Crafting rhythm for the{' '}
                  <em className="font-normal text-[#E43D12]">vertical frame.</em>
                </h2>

                <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#3D312E]">
                  {ABOUT_INFO.statement}
                </p>

                {/* Color-coded 3-column stat bar */}
                <div className="mt-8 grid grid-cols-3 gap-4 border-y border-[#CFC9BC] py-5">
                  {[
                    { value: ABOUT_INFO.experience, label: 'Level', color: '#E43D12' },
                    { value: ABOUT_INFO.projectsCompleted, label: 'Completed', color: '#D6536D' },
                    { value: ABOUT_INFO.turnaround, label: 'Turnaround', color: '#EFB11D' },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <span
                        className="mb-2 block h-1 w-8 rounded-full"
                        style={{ backgroundColor: stat.color }}
                      />
                      <p className="font-editorial text-2xl font-medium text-[#241C1A] sm:text-3xl">
                        {stat.value}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5C4D47]">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* Hairline numbered principles */}
                <div className="mt-6">
                  {[
                    {
                      num: '01',
                      title: 'Hook-first pacing',
                      desc: 'The first three seconds are shaped first so viewers stay past the scroll.',
                      color: '#E43D12',
                    },
                    {
                      num: '02',
                      title: 'Readable animated captions',
                      desc: 'Clean, uncluttered subtitle timing built for silent mobile viewing.',
                      color: '#D6536D',
                    },
                    {
                      num: '03',
                      title: 'Direct collaboration',
                      desc: 'No agency layers. Send vertical clips, share feedback, and receive exports fast.',
                      color: '#EFB11D',
                    },
                  ].map((item) => (
                    <div
                      key={item.num}
                      className="flex items-baseline gap-4 border-b border-[#CFC9BC] py-4"
                    >
                      <span
                        className="timecode text-xs font-semibold"
                        style={{ color: item.color }}
                      >
                        {item.num}
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold text-[#241C1A]">{item.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#5C4D47]">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Quiet stack strip */}
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <span className="timecode mr-1 text-[10px] uppercase tracking-[0.14em] text-[#786760]">
                    Stack:
                  </span>
                  {ABOUT_INFO.toolkit.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-[#CFC9BC] bg-[#F5F3EE] px-3 py-1 text-[11px] font-medium text-[#241C1A]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. SERVICES (INTERACTIVE MASTER-DETAIL SHOWCASE) ================= */}
        <section
          id="services"
          className="flex min-h-screen flex-col justify-center overflow-x-clip border-t border-[#D4CFC3] bg-[#EBE9E1] px-6 py-24 md:px-10"
        >
          {(() => {
            const selectedService = SERVICES[activeServiceIdx] ?? SERVICES[0];

            return (
              <div className="mx-auto w-full max-w-6xl">
                <div className="flex flex-col justify-between gap-4 border-b border-[#D4CFC3] pb-6 md:flex-row md:items-end">
                  <div>
                    <p className="timecode text-xs font-medium text-[#E43D12]">
                      02 / Services
                    </p>
                    <h2 className="font-editorial mt-3 text-4xl font-medium leading-[1.06] tracking-[-0.02em] text-[#241C1A] sm:text-5xl">
                      Built for <em className="font-normal text-[#E43D12]">Reels</em> &amp;
                      Shorts.
                    </h2>
                  </div>
                  <p className="max-w-xs text-xs leading-relaxed text-[#5C4D47] sm:text-sm">
                    Pick a service to inspect deliverables, turnaround, and book directly.
                  </p>
                </div>

                {/* Mobile compact pill switcher */}
                <div className="mt-6 flex flex-wrap gap-2 lg:hidden">
                  {SERVICES.map((service, idx) => {
                    const active = idx === activeServiceIdx;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => setActiveServiceIdx(idx)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'bg-[#E43D12] text-white shadow-sm'
                            : 'border border-[#CFC9BC] bg-[#F5F3EE] text-[#5C4D47]'
                        }`}
                      >
                        <span className="timecode mr-1.5 text-[10px] opacity-80">
                          {service.index}
                        </span>
                        {service.title.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 grid items-start gap-10 lg:mt-10 lg:grid-cols-12">
                  {/* Desktop Left Interactive Rail (Single consistent accent) */}
                  <div className="hidden border-t border-[#CFC9BC] lg:col-span-5 lg:block">
                    {SERVICES.map((service, idx) => {
                      const active = idx === activeServiceIdx;
                      return (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => setActiveServiceIdx(idx)}
                          className={`group flex w-full items-center justify-between border-b border-[#CFC9BC] py-4 text-left transition-all duration-200 ${
                            active ? 'border-[#241C1A] pl-4' : 'hover:pl-2'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full transition-all duration-200"
                              style={{
                                backgroundColor: active ? '#E43D12' : '#C9C2B4',
                                transform: active ? 'scale(1.15)' : 'scale(1)',
                              }}
                            />
                            <div>
                              <span
                                className={`timecode block text-[10px] ${
                                  active ? 'text-[#E43D12]' : 'text-[#786760]'
                                }`}
                              >
                                {service.index}
                              </span>
                              <p
                                className={`text-base font-medium transition-colors ${
                                  active
                                    ? 'text-[#241C1A]'
                                    : 'text-[#5C4D47] group-hover:text-[#241C1A]'
                                }`}
                              >
                                {service.title}
                              </p>
                            </div>
                          </div>
                          <ArrowUpRight
                            className={`h-4 w-4 transition-all ${
                              active
                                ? 'translate-x-0.5 -translate-y-0.5 text-[#E43D12]'
                                : 'text-[#9A8982] group-hover:text-[#241C1A]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Right Service Paper (Flat, Zero 3D — Rich Espresso Brown + Vermilion Accent) */}
                  <div className="lg:col-span-7">
                    <div className="relative overflow-hidden rounded-[22px] border border-[#241C1A]/20 bg-[#241C1A] p-6 text-[#EBE9E1] shadow-[0_22px_50px_rgba(36,28,26,0.2)] sm:p-8 md:p-10">
                      {/* Clean top accent bar */}
                      <div className="absolute inset-x-0 top-0 h-1.5 bg-[#E43D12]" />

                      <div
                        key={selectedService.id}
                        className="animate-service-reveal"
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="timecode rounded-full bg-[#E43D12] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                            Service {selectedService.index}
                          </span>
                          <span className="timecode rounded-full border border-white/15 px-3 py-1 text-[10px] text-[#C8BEB3]">
                            {selectedService.turnaround}
                          </span>
                        </div>

                        <h3 className="font-editorial mt-6 text-3xl font-medium leading-[1.08] tracking-[-0.02em] text-[#EBE9E1] sm:text-4xl">
                          {selectedService.title}
                        </h3>
                        <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#E43D12]">
                          {selectedService.tagline}
                        </p>

                        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#C8BEB3]">
                          {selectedService.description}
                        </p>

                        {/* Clean 2-column deliverables checklist */}
                        <div className="mt-7 grid gap-3 border-t border-white/12 pt-6 sm:grid-cols-2">
                          {selectedService.deliverables.map((item) => (
                            <div key={item} className="flex items-start gap-2.5 text-xs">
                              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E43D12] text-white">
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              </span>
                              <span className="text-[#EBE9E1]/90">{item}</span>
                            </div>
                          ))}
                        </div>

                        {/* Footer CTA */}
                        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6">
                          <div>
                            <p className="text-[10px] uppercase tracking-[0.14em] text-[#C8BEB3]">
                              Pricing
                            </p>
                            <p className="font-editorial text-2xl font-medium text-[#EBE9E1]">
                              {selectedService.startingPrice}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleBookService(selectedService.title)}
                            className="inline-flex items-center gap-2 rounded-full bg-[#E43D12] px-6 py-3 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(228,61,18,0.35)] transition-colors hover:bg-[#C8320D]"
                          >
                            <span>Book This Service</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </section>

        {/* ================= 4. REELS SHOWCASE (MOBILE SNAP CAROUSEL + DESKTOP 3D) ================= */}
        <section
          id="work"
          className="flex min-h-screen flex-col justify-center overflow-x-clip border-t border-[#D4CFC3] bg-[#E2DFD5] px-6 py-24 md:px-10"
        >
          <div className="mx-auto w-full max-w-6xl">
            <div className="flex flex-col justify-between gap-5 border-b border-[#CFC9BC] pb-6 md:flex-row md:items-end">
              <div>
                <p className="timecode text-xs font-medium text-[#E43D12]">
                  03 / Selected Reels
                </p>
                <h2 className="font-editorial mt-3 text-4xl font-medium leading-[1.08] tracking-[-0.02em] text-[#241C1A] sm:text-5xl">
                  Recent vertical edits.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {CATEGORIES.map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`border-b-2 pb-1 text-xs transition-colors ${
                        active
                          ? 'border-[#E43D12] font-semibold text-[#241C1A]'
                          : 'border-transparent text-[#5C4D47] hover:text-[#241C1A]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive 3D Flipbook Reel Album */}
            <div className="mt-10">
              <ReelFlipbook projects={filteredProjects} />
            </div>
          </div>
        </section>

        {/* ================= 5. CONTACT (CLEAN CENTERED INVITATION + 3-COL PILLS) ================= */}
        <section
          id="contact"
          className="paper-texture flex min-h-screen flex-col justify-between overflow-x-clip border-t border-[#D4CFC3] bg-[#EBE9E1] px-6 pb-8 pt-24 md:px-10"
        >
          <div className="mx-auto my-auto w-full max-w-3xl py-6 text-center">
            <p className="timecode text-xs font-medium text-[#E43D12]">04 / Contact</p>
            <h2 className="font-editorial mt-3 text-4xl font-medium leading-[1.06] tracking-[-0.02em] text-[#241C1A] sm:text-6xl">
              Say <em className="font-normal text-[#E43D12]">hello.</em>
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5C4D47]">
              Have raw 9:16 clips ready to cut? Reach out directly or send a short brief below
              — replies within 24 hours.
            </p>

            {/* 3 Clean Equal Contact Cards */}
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                {
                  label: 'WhatsApp',
                  value: '+00 00000 00000',
                  href: '#contact',
                  external: false,
                },
                {
                  label: 'Instagram',
                  value: '@yourhandle',
                  href: '#contact',
                  external: false,
                },
                {
                  label: 'Email',
                  value: 'you@example.com',
                  href: 'mailto:you@example.com',
                  external: false,
                },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noreferrer' : undefined}
                  className="group flex items-center justify-between rounded-2xl border border-[#CFC9BC] bg-[#FBF9F5] px-4 py-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-[#E43D12]"
                >
                  <div className="min-w-0">
                    <p className="timecode text-[10px] uppercase tracking-[0.12em] text-[#E43D12]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-[#241C1A]">
                      {item.value}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#786760] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E43D12]" />
                </a>
              ))}
            </div>

            {/* Clean Open Centered Form */}
            <div className="mt-6 rounded-3xl border border-[#CFC9BC] bg-[#FBF9F5] p-6 text-left shadow-[0_14px_36px_rgba(36,28,26,0.06)] sm:p-8">
              {formSubmitted ? (
                <div className="py-6 text-center">
                  <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#E43D12] text-white">
                    <Check className="h-5 w-5 stroke-[2.5]" />
                  </span>
                  <h3 className="font-editorial mt-3 text-2xl font-medium text-[#241C1A]">
                    Message sent
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-sm text-xs text-[#5C4D47]">
                    Thanks, {formState.name}. Your brief for{' '}
                    <strong className="text-[#241C1A]">{formState.service}</strong> has been
                    noted.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormState({
                        name: '',
                        email: '',
                        service: SERVICES[0].title,
                        message: '',
                      });
                    }}
                    className="mt-5 rounded-full bg-[#241C1A] px-5 py-2 text-xs font-semibold text-[#EBE9E1] hover:bg-[#E43D12]"
                  >
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-[11px] font-medium text-[#5C4D47]">Name</span>
                      <input
                        type="text"
                        required
                        value={formState.name}
                        onChange={(e) =>
                          setFormState({ ...formState, name: e.target.value })
                        }
                        placeholder="Your name"
                        className="mt-1 w-full rounded-xl border border-[#D4CFC3] bg-[#EBE9E1]/55 px-3.5 py-2.5 text-sm text-[#241C1A] placeholder:text-[#9A8982] focus:border-[#E43D12] focus:bg-white focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-medium text-[#5C4D47]">Email</span>
                      <input
                        type="email"
                        required
                        value={formState.email}
                        onChange={(e) =>
                          setFormState({ ...formState, email: e.target.value })
                        }
                        placeholder="you@example.com"
                        className="mt-1 w-full rounded-xl border border-[#D4CFC3] bg-[#EBE9E1]/55 px-3.5 py-2.5 text-sm text-[#241C1A] placeholder:text-[#9A8982] focus:border-[#E43D12] focus:bg-white focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-[11px] font-medium text-[#5C4D47]">
                      Message / Drive link
                    </span>
                    <textarea
                      required
                      rows={3}
                      value={formState.message}
                      onChange={(e) =>
                        setFormState({ ...formState, message: e.target.value })
                      }
                      placeholder="Tell me about the Reel length, style, or link to your clips..."
                      className="mt-1 w-full resize-none rounded-xl border border-[#D4CFC3] bg-[#EBE9E1]/55 px-3.5 py-2.5 text-sm text-[#241C1A] placeholder:text-[#9A8982] focus:border-[#E43D12] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E43D12] px-6 py-3 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(228,61,18,0.28)] transition-all hover:-translate-y-0.5 hover:bg-[#C8320D]"
                  >
                    <span>Send Message</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>

            {/* Quiet 4-step footnote */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11px] text-[#5C4D47]">
              {PROCESS_STEPS.map((step) => (
                <span key={step.step}>
                  <span className="timecode mr-1 text-[#E43D12]">{step.step}</span>
                  {step.title}
                </span>
              ))}
            </div>
          </div>

          {/* Minimal Editorial Footer */}
          <footer className="mx-auto mt-8 flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-[#D4CFC3] pt-5 text-xs text-[#5C4D47]">
            <span>© 2026 YOUR NAME</span>
            <div className="flex flex-wrap items-center gap-6">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className="transition-colors hover:text-[#E43D12]"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className="timecode text-[11px]">Captions · Motion · Storytelling</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

export default App;
