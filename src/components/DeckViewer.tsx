import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Mic,
  Download,
  Presentation,
  Info,
  CheckCircle2,
  AlertTriangle,
  Quote,
  Loader2,
  type LucideIcon,
} from 'lucide-react';
import { DECKS } from '../data/decksData';
import { SlideData } from '../types/decks';
import { generatePptxDeck } from '../services/pptxGenerator';
import { downloadBlob } from '../services/download';

const CALLOUT_STYLES: Record<NonNullable<SlideData['callout']>['type'], { wrap: string; Icon: LucideIcon; label: string }> = {
  info: { wrap: 'bg-primary/10 border-primary text-primary-soft', Icon: Info, label: 'Note' },
  success: { wrap: 'bg-success/10 border-success text-success-soft', Icon: CheckCircle2, label: 'Success' },
  warning: { wrap: 'bg-warning/10 border-warning text-warning-soft', Icon: AlertTriangle, label: 'Warning' },
  quote: { wrap: 'bg-surface-2 border-line-strong text-fg-muted', Icon: Quote, label: 'Quote' },
};

export const DeckViewer: React.FC = () => {
  const [selectedDeckIndex, setSelectedDeckIndex] = useState<number>(0);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [showNotes, setShowNotes] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const currentDeck = DECKS[selectedDeckIndex];
  const currentSlide: SlideData = currentDeck.slides[currentSlideIndex];
  const slideCount = currentDeck.slides.length;

  const handlePrev = useCallback(() => setCurrentSlideIndex((i) => Math.max(0, i - 1)), []);
  const handleNext = useCallback(
    () => setCurrentSlideIndex((i) => Math.min(slideCount - 1, i + 1)),
    [slideCount],
  );

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  // Keep isFullscreen in sync with the browser (Esc / OS gestures exit too).
  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Keyboard navigation — registered once; re-binds only when deck length changes.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      // Don't hijack Space while a button/link is focused — it activates that control.
      const isControl = tag === 'button' || tag === 'a' || el?.getAttribute('role') === 'button';

      if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !isControl)) {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key.toLowerCase() === 'f' && !isControl) {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, toggleFullscreen]);

  const handleDownloadCurrentDeck = async () => {
    try {
      setIsDownloading(true);
      const blob = await generatePptxDeck(currentDeck);
      downloadBlob(blob, currentDeck.filename);
    } catch (err) {
      console.error(err);
    } finally {
      setIsDownloading(false);
    }
  };

  const selectDeck = (idx: number) => {
    setSelectedDeckIndex(idx);
    setCurrentSlideIndex(0);
  };

  return (
    <div ref={containerRef} className="space-y-4 bg-base">
      {/* Deck Selector Tabs & Presenter Toolbar */}
      <div className="bg-surface border border-line rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
        {/* Decks Pill Tabs */}
        <div className="flex bg-base p-1 rounded-lg border border-line gap-1 overflow-x-auto max-w-full" role="tablist" aria-label="Presentation decks">
          {DECKS.map((deck, idx) => (
            <button
              key={deck.id}
              role="tab"
              aria-selected={selectedDeckIndex === idx}
              onClick={() => selectDeck(idx)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedDeckIndex === idx
                  ? 'bg-surface-2 text-primary-soft shadow-sm border border-line-strong'
                  : 'text-fg-subtle hover:text-fg-strong'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{deck.shortTitle}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-surface text-fg-subtle font-mono">
                {deck.slideCount}
              </span>
            </button>
          ))}
        </div>

        {/* Presenter Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNotes(!showNotes)}
            aria-pressed={showNotes}
            className={`px-3 py-1.5 min-h-9 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              showNotes
                ? 'bg-primary/10 border-primary/40 text-primary-soft'
                : 'bg-surface-2 border-line-strong text-fg-subtle hover:text-fg-strong'
            }`}
          >
            <Mic className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Speaker Script</span>
          </button>

          <button
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen (F)' : 'Enter fullscreen (F)'}
            className="p-2 rounded-lg bg-surface-2 border border-line-strong text-fg-subtle hover:text-fg-strong cursor-pointer transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" aria-hidden="true" /> : <Maximize2 className="w-4 h-4" aria-hidden="true" />}
          </button>

          <button
            onClick={handleDownloadCurrentDeck}
            disabled={isDownloading}
            className="px-3 py-1.5 min-h-9 rounded-lg bg-accent hover:bg-accent-strong text-accent-fg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50 transition-colors"
          >
            {isDownloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Download className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{isDownloading ? 'Exporting…' : 'Download PPTX'}</span>
          </button>
        </div>
      </div>

      {/* Main 16:9 Presentation Viewport */}
      <div
        className="bg-surface border border-line rounded-2xl shadow-2xl p-6 sm:p-10 flex flex-col justify-between min-h-[480px] sm:min-h-[580px] relative overflow-hidden"
        role="group"
        aria-roledescription="slide"
        aria-label={`Slide ${currentSlide.slideNumber} of ${currentDeck.slideCount}: ${currentSlide.title}`}
      >
        {/* Subtle Background Glow (data-driven deck accent) */}
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
          style={{ backgroundColor: currentDeck.themeColor }}
          aria-hidden="true"
        />

        {/* Slide Header */}
        <div className="relative z-10 border-b border-line pb-5 mb-5 flex items-start justify-between gap-4">
          <div>
            <div className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-surface-2 border border-line-strong text-primary-soft mb-2">
              {currentSlide.category}
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-fg-strong tracking-tight leading-snug">
              {currentSlide.title}
            </h2>
            {currentSlide.subtitle && (
              <p className="text-xs sm:text-sm text-fg-subtle mt-1">{currentSlide.subtitle}</p>
            )}
          </div>

          <div className="text-xs font-mono text-fg-subtle font-semibold shrink-0 bg-surface-2 px-3 py-1.5 rounded-lg border border-line">
            SLIDE {currentSlide.slideNumber} / {currentDeck.slideCount}
          </div>
        </div>

        {/* Slide Body Content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center space-y-5">
          {/* Stats Grid if present */}
          {currentSlide.stats && currentSlide.stats.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {currentSlide.stats.map((st, i) => (
                <div key={i} className="bg-surface-2 border border-line rounded-xl p-4">
                  <div className="text-2xl font-extrabold text-primary-soft font-mono">{st.value}</div>
                  <div className="text-xs font-bold text-fg-strong mt-1">{st.label}</div>
                  {st.subtext && <div className="text-[11px] text-fg-subtle mt-0.5">{st.subtext}</div>}
                </div>
              ))}
            </div>
          )}

          {/* Cards Grid if present */}
          {currentSlide.cards && currentSlide.cards.length > 0 && (
            <div className={`grid grid-cols-1 ${currentSlide.cards.length <= 2 ? 'md:grid-cols-2' : currentSlide.cards.length <= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-4'} gap-4`}>
              {currentSlide.cards.map((c, i) => (
                <div key={i} className="bg-surface-2 border border-line rounded-xl p-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-fg-strong">{c.title}</h4>
                      {c.badge && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-base border border-primary/30 text-primary-soft font-mono">
                          {c.badge}
                        </span>
                      )}
                    </div>
                    <ul className="text-xs text-fg-muted space-y-1.5 list-disc pl-4 leading-relaxed">
                      {c.items.map((it, j) => (
                        <li key={j}>{it}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Table if present */}
          {currentSlide.table && (
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-xs border-collapse">
                <caption className="sr-only">{currentSlide.title}</caption>
                <thead>
                  <tr className="bg-primary/15 border-b border-line-strong text-primary-soft font-bold">
                    {currentSlide.table.headers.map((h, i) => (
                      <th key={i} scope="col" className="p-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-fg-muted">
                  {currentSlide.table.rows.map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-surface-2/40' : 'bg-transparent'}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="p-3 font-medium">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Bullet points if no cards */}
          {currentSlide.bulletPoints && !currentSlide.cards && (
            <div className="bg-surface-2 p-5 rounded-xl border border-line">
              <ul className="text-xs sm:text-sm text-fg-muted space-y-2.5 list-disc pl-5 leading-relaxed">
                {currentSlide.bulletPoints.map((bp, i) => (
                  <li key={i}>{bp}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Callout Box — styled by type (not color-only: carries an icon + label) */}
          {currentSlide.callout && (() => {
            const { wrap, Icon, label } = CALLOUT_STYLES[currentSlide.callout.type] ?? CALLOUT_STYLES.info;
            return (
              <div className={`border-l-4 p-3.5 rounded-r-xl text-xs sm:text-sm flex items-start gap-2.5 ${wrap}`}>
                <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span><span className="sr-only">{label}: </span>{currentSlide.callout.text}</span>
              </div>
            );
          })()}
        </div>

        {/* Navigation Bar at Bottom of Viewport */}
        <div className="relative z-10 pt-5 mt-5 border-t border-line flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-[60%] py-1" role="tablist" aria-label="Jump to slide">
            {currentDeck.slides.map((s, idx) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={currentSlideIndex === idx}
                aria-label={`Slide ${s.slideNumber}`}
                onClick={() => setCurrentSlideIndex(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer shrink-0 ${
                  currentSlideIndex === idx
                    ? 'bg-primary text-primary-fg shadow-md shadow-primary/30'
                    : 'bg-surface-2 text-fg-subtle hover:text-fg-strong hover:bg-surface-3'
                }`}
              >
                {s.slideNumber}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              disabled={currentSlideIndex === 0}
              className="px-3.5 py-2 min-h-11 rounded-xl bg-surface-2 hover:bg-surface-3 disabled:opacity-30 border border-line text-xs font-bold text-fg-muted flex items-center gap-1 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Prev</span>
            </button>

            <button
              onClick={handleNext}
              disabled={currentSlideIndex === slideCount - 1}
              className="px-4 py-2 min-h-11 rounded-xl bg-primary hover:bg-primary-strong disabled:opacity-30 text-xs font-bold text-primary-fg flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Speaker Script Drawer */}
      {showNotes && (
        <div className="bg-surface border border-line rounded-xl p-4 shadow-lg space-y-1 animate-fade-in">
          <div className="flex items-center gap-2 text-xs font-bold text-primary-soft uppercase tracking-wider">
            <Mic className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Presenter Talking Points &amp; Speaker Script (Slide {currentSlide.slideNumber})</span>
          </div>
          <p className="text-xs sm:text-sm text-fg-muted leading-relaxed italic bg-base p-3 rounded-lg border border-line">
            "{currentSlide.speakerNotes}"
          </p>
        </div>
      )}
    </div>
  );
};
