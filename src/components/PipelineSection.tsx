import { useState } from 'react';
import { SlideImage } from './SlideImage';
import { PIPELINE_STEPS, type PipelineStep } from '../data/slidesData';

const STYLE_MAP: Record<
  PipelineStep['accent'],
  {
    activeCard: string;
    idleCard: string;
    cardKicker: string;
    activePill: string;
    panel: string;
    badge: string;
    proto: string;
  }
> = {
  blue: {
    activeCard: 'bg-blue-50 border-2 border-blue-600 ring-2 ring-blue-100',
    idleCard: 'bg-blue-50/45 border border-blue-200 hover:border-blue-500',
    cardKicker: 'text-blue-700',
    activePill: 'bg-blue-600 text-white shadow-sm',
    panel: 'bg-blue-950 border-blue-800',
    badge: 'bg-blue-600 text-white',
    proto: 'text-blue-200',
  },
  amber: {
    activeCard: 'bg-amber-50 border-2 border-amber-600 ring-2 ring-amber-100',
    idleCard: 'bg-amber-50/45 border border-amber-200 hover:border-amber-500',
    cardKicker: 'text-amber-700',
    activePill: 'bg-amber-600 text-white shadow-sm',
    panel: 'bg-amber-950 border-amber-800',
    badge: 'bg-amber-600 text-white',
    proto: 'text-amber-200',
  },
  indigo: {
    activeCard: 'bg-indigo-50 border-2 border-indigo-600 ring-2 ring-indigo-100',
    idleCard: 'bg-indigo-50/45 border border-indigo-200 hover:border-indigo-500',
    cardKicker: 'text-indigo-700',
    activePill: 'bg-indigo-600 text-white shadow-sm',
    panel: 'bg-indigo-950 border-indigo-800',
    badge: 'bg-indigo-600 text-white',
    proto: 'text-indigo-200',
  },
  emerald: {
    activeCard: 'bg-emerald-50 border-2 border-emerald-600 ring-2 ring-emerald-100',
    idleCard: 'bg-emerald-50/45 border border-emerald-200 hover:border-emerald-500',
    cardKicker: 'text-emerald-700',
    activePill: 'bg-emerald-600 text-white shadow-sm',
    panel: 'bg-emerald-950 border-emerald-800',
    badge: 'bg-emerald-600 text-white',
    proto: 'text-emerald-200',
  },
};

export function PipelineSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const currentStep = PIPELINE_STEPS[activeIdx];
  const currentTheme = STYLE_MAP[currentStep.accent];

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + PIPELINE_STEPS.length) % PIPELINE_STEPS.length);
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % PIPELINE_STEPS.length);
  };

  return (
    <section id="pipeline" className="w-full py-6 lg:py-8">
      <div className="max-w-[1280px] mx-auto px-6 md:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-blue-700 mb-1.5">
              Detection Pipeline · Working Principle
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
              Multi-Stage Filtering Working Principle
            </h2>
            <p className="text-sm md:text-base text-slate-600 mt-1.5 leading-relaxed">
              Select any stage below to inspect how incoming SMTP messages are authenticated, scanned, classified, and routed in under 150ms.
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start lg:self-auto overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={handlePrev}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              ◀ Prev
            </button>
            {PIPELINE_STEPS.map((step, idx) => {
              const isSelected = idx === activeIdx;
              const pillTheme = STYLE_MAP[step.accent].activePill;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    isSelected ? pillTheme : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  {step.stepLabel}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleNext}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              Next ▶
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PIPELINE_STEPS.map((step, idx) => {
            const isSelected = idx === activeIdx;
            const theme = STYLE_MAP[step.accent];
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`text-left flex flex-col rounded-2xl overflow-hidden shadow-xs cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isSelected ? theme.activeCard : theme.idleCard
                }`}
              >
                <div className="h-[190px] w-full bg-slate-200 overflow-hidden">
                  <SlideImage
                    src={step.image}
                    alt={step.imageAlt}
                    className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.02]"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col gap-1.5">
                  <span className={`font-mono-tech text-[11px] font-semibold ${theme.cardKicker}`}>
                    {step.badge}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{step.title}</h3>
                  <p className="text-sm text-slate-700 leading-snug">
                    {step.summaryStrong ? (
                      <>
                        {step.summaryStrong.before}
                        <strong>{step.summaryStrong.strong1}</strong>
                        {step.summaryStrong.mid}
                        <strong>{step.summaryStrong.strong2}</strong>
                        {step.summaryStrong.after}
                      </>
                    ) : (
                      step.summary
                    )}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Step Detail Inspector */}
        <div
          className={`mt-6 rounded-2xl text-slate-100 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border transition-colors ${currentTheme.panel}`}
        >
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <span
                className={`font-mono-tech text-xs font-semibold px-2.5 py-0.5 rounded ${currentTheme.badge}`}
              >
                {currentStep.badge}
              </span>
              <span className={`font-mono-tech text-xs ${currentTheme.proto}`}>
                {currentStep.proto}
              </span>
            </div>
            <p className="text-sm md:text-base text-slate-100 leading-relaxed max-w-4xl">
              {currentStep.desc}
            </p>
          </div>
          <div className="flex items-center gap-8 shrink-0 lg:border-l lg:border-white/20 lg:pl-8 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/15">
            <div>
              <div className="font-mono-tech text-[10px] uppercase text-slate-300">
                Stage Latency
              </div>
              <div className="font-mono-tech text-xl font-bold text-emerald-300 mt-0.5">
                {currentStep.latency}
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-[10px] uppercase text-slate-300">
                Primary Catch
              </div>
              <div className="text-sm font-semibold text-white max-w-[200px] mt-0.5 leading-snug">
                {currentStep.catchText}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
