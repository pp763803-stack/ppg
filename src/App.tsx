import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Menu,
  Minimize2,
  RotateCcw,
  X,
} from 'lucide-react';
import { SlideImage } from './components/SlideImage';
import { PipelineSection } from './components/PipelineSection';
import { PacketTracerSection } from './components/PacketTracerSection';
import { SLIDE_IMAGES } from './data/slidesData';

interface WebSlide {
  id: number;
  code: string;
  label: string;
  title: string;
}

const SLIDES: WebSlide[] = [
  { id: 0, code: '01', label: 'Intro', title: 'Introduction' },
  { id: 1, code: '02', label: 'Applications', title: 'Applications' },
  { id: 2, code: '03', label: 'Pipeline', title: 'Working Principle' },
  { id: 3, code: '04', label: 'Simulation', title: 'Cisco Packet Tracer' },
  { id: 4, code: '05', label: 'Advantages', title: 'Advantages' },
  { id: 5, code: '06', label: 'Trade-offs', title: 'Disadvantages' },
  { id: 6, code: '07', label: 'Conclusion', title: 'Conclusion' },
];

const APPLICATIONS = [
  {
    title: 'Enterprise & Corporate',
    description:
      'Prevents Business Email Compromise (BEC), executive impersonation, and invoice fraud.',
  },
  {
    title: 'Banking & FinTech',
    description:
      'Blocks credential-harvesting links targeting online banking portals and OTP workflows.',
  },
  {
    title: 'Healthcare Systems',
    description:
      'Stops ransomware attachments from compromising HIPAA-protected patient records.',
  },
  {
    title: 'Cloud Webmail & ISPs',
    description:
      'Filters millions of bulk spam campaigns per hour at the ISP edge before delivery.',
  },
];

const ADVANTAGES = [
  {
    title: 'High Threat Catch Rate (>99%)',
    description:
      'Combines reputation filtering with ML classifiers to stop zero-day phishing URLs and spoofed domains.',
    highlight: true,
  },
  {
    title: 'Reduced Bandwidth & Storage Waste',
    description:
      'Drops bulk spam at the perimeter firewall/gateway before it consumes internal mail server disk space.',
    highlight: false,
  },
  {
    title: 'Stronger Regulatory Compliance',
    description:
      'Enforces DMARC/DKIM auditing and protects sensitive credentials under GDPR, HIPAA, and ISO 27001.',
    highlight: false,
  },
  {
    title: 'Employee Productivity',
    description:
      'Keeps inboxes clean so staff spend less time triaging junk mail or recovering from accidental clicks.',
    highlight: false,
  },
];

const DISADVANTAGES = [
  {
    title: 'False Positives (Legitimate Mail Blocked)',
    description:
      'Strict heuristic or DMARC policies can quarantine valid invoices or client emails, requiring manual review.',
    highlight: true,
  },
  {
    title: 'Evolving Adversarial Phishing',
    description:
      'Attackers use AI-generated spear phishing and compromised legitimate accounts to bypass static rules.',
    highlight: false,
  },
  {
    title: 'Delivery Latency Overhead',
    description:
      'Deep attachment sandboxing and URL detonation add processing delay during peak mail bursts.',
    highlight: false,
  },
  {
    title: 'Maintenance & Model Retraining Cost',
    description:
      'Requires continuous updates to threat feeds, allowlists, and ML training datasets to prevent drift.',
    highlight: false,
  },
];

const TAKEAWAYS = [
  {
    title: '1. Layered Protocol + AI Defense',
    description:
      'SPF, DKIM, and DMARC stop domain spoofing, while NLP classifiers catch social-engineering lures.',
  },
  {
    title: '2. Validated in Cisco Packet Tracer',
    description:
      'Segmented DMZ mail servers and firewall ACLs isolate untrusted SMTP traffic from internal LANs.',
  },
  {
    title: '3. Human-in-the-Loop Awareness',
    description:
      'Continuous security training paired with automated quarantine feedback minimizes false positives.',
  },
];

const HERO_STATS = [
  { value: '>85%', label: 'Global email traffic involving spam or phishing' },
  { value: '<150 ms', label: 'Average 4-stage inspection pipeline latency' },
  { value: '>99%', label: 'Combined reputation and ML threat catch rate' },
  { value: '3 Zones', label: 'Sender LAN, ASA DMZ perimeter, and Receiver LAN' },
];

const STORAGE_KEY = 'email_security_active_slide';

function readInitialSlide(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed < SLIDES.length) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return 0;
}

export default function App() {
  const [activeSlide, setActiveSlide] = useState<number>(readInitialSlide);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);

  const totalSlides = SLIDES.length;
  const currentMeta = SLIDES[activeSlide];
  const progressPercent = ((activeSlide + 1) / totalSlides) * 100;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(activeSlide));
    } catch {
      // ignore storage errors
    }
    stageRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSlide]);

  const goToSlide = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(totalSlides - 1, index));
      setActiveSlide(next);
      setMobileMenuOpen(false);
    },
    [totalSlides],
  );

  const goNext = useCallback(() => {
    setActiveSlide((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
  }, [totalSlides]);

  const goPrev = useCallback(() => {
    setActiveSlide((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (rootRef.current?.requestFullscreen) {
          await rootRef.current.requestFullscreen();
        }
      } catch {
        // graceful fallback in sandboxed iframe
      }
    } else {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        // ignore exit error
      }
    }
  }, [isFullscreen]);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(totalSlides - 1);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        void toggleFullscreen();
      } else if (/^[1-7]$/.test(e.key)) {
        goToSlide(Number(e.key) - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, goToSlide, totalSlides, toggleFullscreen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    if (Math.abs(delta) > 65) {
      if (delta > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  const renderSlide = () => {
    switch (activeSlide) {
      case 0:
        return (
          <section className="w-full py-6 lg:py-10">
            <div className="max-w-[1280px] mx-auto px-6 md:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center gap-4">
                  <p className="text-xs font-semibold tracking-wide text-blue-700">
                    Network Security Seminar · Slide 1 of 7
                  </p>
                  <h1 className="text-3xl md:text-[2.7rem] font-bold text-slate-900 leading-[1.12] tracking-tight [text-wrap:balance]">
                    E-mail Spam &amp; Phishing Detection System
                  </h1>
                  <p className="text-base md:text-lg text-slate-600 leading-relaxed max-w-xl">
                    An automated multi-layered security framework designed to inspect incoming SMTP traffic, authenticate sender identity, and block malicious or unsolicited messages before they reach end-user inboxes.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => goToSlide(3)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Open Simulation
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(2)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-slate-300 hover:border-slate-400 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Working Principle
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <h3 className="text-sm font-semibold text-slate-900 mb-1">
                        The Threat Landscape
                      </h3>
                      <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
                        Over 85% of global email traffic consists of spam, credential-harvesting phishing links, and spoofed business email compromise (BEC) attempts.
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <h3 className="text-sm font-semibold text-slate-900 mb-1">Core Objective</h3>
                      <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
                        Combine protocol authentication (SPF, DKIM, DMARC) with machine learning classification and Cisco network perimeter filtering.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="h-full min-h-[280px] lg:min-h-[410px] rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-100">
                    <SlideImage
                      src={SLIDE_IMAGES.intro}
                      alt="Security analyst reviewing email threat logs at desk"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
                {HERO_STATS.map((stat) => (
                  <div key={stat.label}>
                    <div className="font-display font-mono-tech text-2xl md:text-3xl font-bold text-slate-900">
                      {stat.value}
                    </div>
                    <p className="text-xs md:text-sm text-slate-600 mt-0.5 leading-snug">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 1:
        return (
          <section className="w-full py-8 lg:py-12">
            <div className="max-w-[1280px] mx-auto px-6 md:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 order-2 lg:order-1">
                  <div className="h-full min-h-[300px] lg:min-h-[440px] rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-100">
                    <SlideImage
                      src={SLIDE_IMAGES.application}
                      alt="Security operations engineers monitoring email gateway traffic"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center gap-4">
                  <p className="text-xs font-semibold tracking-wide text-blue-700">
                    Real-World Deployment · Slide 2 of 7
                  </p>
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
                    Key Applications Across Industries
                  </h2>
                  <p className="text-base text-slate-600 leading-relaxed">
                    Deployed at the mail gateway layer to safeguard critical communications across high-trust sectors.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {APPLICATIONS.map((app) => (
                      <div
                        key={app.title}
                        className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs"
                      >
                        <h3 className="text-sm font-semibold text-slate-900 mb-1.5">
                          {app.title}
                        </h3>
                        <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
                          {app.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 2:
        return <PipelineSection />;

      case 3:
        return <PacketTracerSection />;

      case 4:
        return (
          <section className="w-full py-8 lg:py-12">
            <div className="max-w-[1280px] mx-auto px-6 md:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center gap-4">
                  <p className="text-xs font-semibold tracking-wide text-emerald-700">
                    System Benefits · Slide 5 of 7
                  </p>
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
                    Advantages of Automated Detection
                  </h2>
                  <ul className="flex flex-col gap-3 pt-2">
                    {ADVANTAGES.map((item) => (
                      <li
                        key={item.title}
                        className={`p-4 rounded-xl border ${
                          item.highlight
                            ? 'bg-emerald-50/80 border-emerald-200'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                        <p className="text-xs md:text-sm text-slate-600 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-6">
                  <div className="h-full min-h-[300px] lg:min-h-[440px] rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-100">
                    <SlideImage
                      src={SLIDE_IMAGES.advantage}
                      alt="Office professional safely reading verified business emails"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 5:
        return (
          <section className="w-full py-8 lg:py-12">
            <div className="max-w-[1280px] mx-auto px-6 md:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 order-2 lg:order-1">
                  <div className="h-full min-h-[300px] lg:min-h-[440px] rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-100">
                    <SlideImage
                      src={SLIDE_IMAGES.disadvantage}
                      alt="Network administrator reviewing quarantined email logs and server latency"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center gap-4">
                  <p className="text-xs font-semibold tracking-wide text-amber-700">
                    Limitations &amp; Challenges · Slide 6 of 7
                  </p>
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
                    Disadvantages &amp; Operational Trade-offs
                  </h2>
                  <ul className="flex flex-col gap-3 pt-2">
                    {DISADVANTAGES.map((item) => (
                      <li
                        key={item.title}
                        className={`p-4 rounded-xl border ${
                          item.highlight
                            ? 'bg-amber-50/80 border-amber-200'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                        <p className="text-xs md:text-sm text-slate-600 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        );

      default:
        return (
          <section className="w-full py-8 lg:py-12">
            <div className="max-w-[1280px] mx-auto px-6 md:px-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center gap-5">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                      Summary &amp; Outlook · Slide 7 of 7
                    </p>
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
                      Conclusion &amp; Key Takeaways
                    </h2>
                  </div>
                  <p className="text-base text-slate-600 leading-relaxed">
                    An effective email spam and phishing detection system cannot rely on a single filter. Defense-in-depth—combining Cisco perimeter security, DNS authentication, and adaptive ML—is essential for modern organizations.
                  </p>
                  <div className="flex flex-col gap-3">
                    {TAKEAWAYS.map((item) => (
                      <div
                        key={item.title}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                        <p className="text-xs md:text-sm text-slate-600 mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => goToSlide(0)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Back to Start
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(3)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 hover:border-slate-400 text-slate-800 text-sm font-semibold cursor-pointer transition-colors"
                    >
                      Replay Simulation
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="h-full min-h-[300px] lg:min-h-[440px] rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-100">
                    <SlideImage
                      src={SLIDE_IMAGES.conclusion}
                      alt="Engineering team reviewing network security topology around conference table"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
    }
  };

  const slideBgClass =
    activeSlide === 1 || activeSlide === 3 || activeSlide === 5 ? 'bg-slate-50' : 'bg-white';

  return (
    <div ref={rootRef} className="h-dvh w-screen flex flex-col overflow-hidden bg-white text-slate-900">
      {/* Sticky Website Top Bar */}
      <header className="shrink-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6 md:px-10 h-15 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => goToSlide(0)}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-blue-700 transition-colors"
          >
            Email Security
          </button>

          <nav
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600"
            aria-label="Slide navigation"
          >
            {SLIDES.slice(0, 5).map((slide) => {
              const isActive = activeSlide === slide.id;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(slide.id)}
                  className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-slate-900 ${
                    isActive ? 'text-blue-700 font-semibold' : ''
                  }`}
                >
                  {slide.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  Exit
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  Fullscreen
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            className="lg:hidden border-t border-slate-200 bg-white px-6 py-2 flex flex-col"
            aria-label="Mobile slide menu"
          >
            {SLIDES.map((slide) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goToSlide(slide.id)}
                className={`text-left py-2.5 text-sm border-b border-slate-100 last:border-b-0 flex items-center justify-between cursor-pointer ${
                  activeSlide === slide.id ? 'text-blue-700 font-semibold' : 'text-slate-700'
                }`}
              >
                <span>
                  {slide.code}. {slide.title}
                </span>
                {activeSlide === slide.id && <span className="text-xs">Active</span>}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Full-Viewport Slide Stage */}
      <main
        ref={stageRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`flex-1 min-h-0 overflow-y-auto slim-scroll flex items-center transition-colors ${slideBgClass}`}
      >
        <div className="w-full my-auto">{renderSlide()}</div>
      </main>

      {/* Slide-Wise Bottom Navigation Bar with Progress Line */}
      <footer className="shrink-0 bg-white border-t border-slate-200 relative">
        <div
          className="h-[2px] bg-blue-600 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
          aria-hidden="true"
        />
        <div className="max-w-[1280px] mx-auto px-4 md:px-10 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono-tech text-xs font-semibold text-slate-900 whitespace-nowrap shrink-0">
              {currentMeta.code} / 0{totalSlides}
            </span>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-medium text-slate-600 truncate hidden sm:inline">
              {currentMeta.title}
            </span>
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
            role="tablist"
            aria-label="Slides"
          >
            {SLIDES.map((slide) => {
              const active = slide.id === activeSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Slide ${slide.id + 1}: ${slide.title}`}
                  onClick={() => goToSlide(slide.id)}
                  className={`font-mono-tech px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {slide.code}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              disabled={activeSlide === 0}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0 ${
                activeSlide === 0
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:bg-slate-50 cursor-pointer'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={activeSlide === totalSlides - 1}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 ${
                activeSlide === totalSlides - 1
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:bg-blue-700 cursor-pointer'
              }`}
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
