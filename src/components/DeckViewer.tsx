import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Mic,
  Download,
  Presentation,
  CheckCircle2,
  Sparkles,
  Layers
} from 'lucide-react';
import { DECKS } from '../data/decksData';
import { SlideData } from '../types/decks';
import { generatePptxDeck, downloadBlob } from '../services/pptxGenerator';

export const DeckViewer: React.FC = () => {
  const [selectedDeckIndex, setSelectedDeckIndex] = useState<number>(0);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);
  const [showNotes, setShowNotes] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const currentDeck = DECKS[selectedDeckIndex];
  const currentSlide: SlideData = currentDeck.slides[currentSlideIndex];

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input
      if (['input', 'textarea'].includes((e.target as HTMLElement)?.tagName?.toLowerCase())) return;

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlideIndex, selectedDeckIndex]);

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(currentSlideIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentSlideIndex < currentDeck.slides.length - 1) {
      setCurrentSlideIndex(currentSlideIndex + 1);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleDownloadCurrentDeck = async () => {
    try {
      setIsDownloading(true);
      const blob = await generatePptxDeck(currentDeck);
      downloadBlob(blob, currentDeck.filename);
    } catch (err) {
      console.error(err);
      alert('Error downloading PPTX: ' + String(err));
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div ref={containerRef} className="space-y-4">
      {/* Deck Selector Tabs & Presenter Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
        {/* Decks Pill Tabs */}
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 gap-1 overflow-x-auto max-w-full">
          {DECKS.map((deck, idx) => (
            <button
              key={deck.id}
              onClick={() => {
                setSelectedDeckIndex(idx);
                setCurrentSlideIndex(0);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedDeckIndex === idx
                  ? 'bg-slate-800 text-sky-400 shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span>{deck.shortTitle}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-900 text-slate-500">
                {deck.slideCount}
              </span>
            </button>
          ))}
        </div>

        {/* Presenter Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNotes(!showNotes)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              showNotes
                ? 'bg-sky-500/10 border-sky-500/40 text-sky-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Speaker Script</span>
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
            title="Toggle Fullscreen (F)"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={handleDownloadCurrentDeck}
            disabled={isDownloading}
            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isDownloading ? 'Exporting...' : 'Download PPTX'}</span>
          </button>
        </div>
      </div>

      {/* Main 16:9 Presentation Viewport */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-10 flex flex-col justify-between min-h-[480px] sm:min-h-[580px] relative overflow-hidden">
        {/* Subtle Background Glow */}
        <div
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
          style={{ backgroundColor: currentDeck.themeColor }}
        />

        {/* Slide Header */}
        <div className="relative z-10 border-b border-slate-800/80 pb-5 mb-5 flex items-start justify-between gap-4">
          <div>
            <div className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-slate-900 border border-slate-700 text-sky-400 mb-2">
              {currentSlide.category}
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-snug">
              {currentSlide.title}
            </h2>
            {currentSlide.subtitle && (
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{currentSlide.subtitle}</p>
            )}
          </div>

          <div className="text-xs font-mono text-slate-500 font-semibold shrink-0 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            SLIDE {currentSlide.slideNumber} / {currentDeck.slideCount}
          </div>
        </div>

        {/* Slide Body Content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center space-y-5">
          {/* Stats Grid if present */}
          {currentSlide.stats && currentSlide.stats.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {currentSlide.stats.map((st, i) => (
                <div key={i} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
                  <div className="text-2xl font-extrabold text-sky-400 font-mono">{st.value}</div>
                  <div className="text-xs font-bold text-white mt-1">{st.label}</div>
                  {st.subtext && <div className="text-[11px] text-slate-400 mt-0.5">{st.subtext}</div>}
                </div>
              ))}
            </div>
          )}

          {/* Cards Grid if present */}
          {currentSlide.cards && currentSlide.cards.length > 0 && (
            <div className={`grid grid-cols-1 ${currentSlide.cards.length <= 2 ? 'md:grid-cols-2' : currentSlide.cards.length <= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-4'} gap-4`}>
              {currentSlide.cards.map((c, i) => (
                <div key={i} className="bg-slate-900/80 border border-slate-800/90 rounded-xl p-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">{c.title}</h4>
                      {c.badge && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-950 border border-sky-400/30 text-sky-300">
                          {c.badge}
                        </span>
                      )}
                    </div>
                    <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4 leading-relaxed">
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
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-sky-950/70 border-b border-slate-700 text-sky-300 font-bold">
                    {currentSlide.table.headers.map((h, i) => (
                      <th key={i} className="p-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-200">
                  {currentSlide.table.rows.map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-slate-900/40' : 'bg-slate-900/10'}>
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
            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800/80">
              <ul className="text-xs sm:text-sm text-slate-200 space-y-2.5 list-disc pl-5 leading-relaxed">
                {currentSlide.bulletPoints.map((bp, i) => (
                  <li key={i}>{bp}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Callout Box */}
          {currentSlide.callout && (
            <div className="bg-sky-950/40 border-l-4 border-sky-400 p-3.5 rounded-r-xl text-xs sm:text-sm italic text-sky-200">
              {currentSlide.callout.text}
            </div>
          )}
        </div>

        {/* Navigation Bar at Bottom of Viewport */}
        <div className="relative z-10 pt-5 mt-5 border-t border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-[60%] py-1">
            {currentDeck.slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setCurrentSlideIndex(idx)}
                className={`w-7 h-7 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                  currentSlideIndex === idx
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-600/30'
                    : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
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
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-30 border border-slate-800 text-xs font-bold text-slate-200 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>

            <button
              onClick={handleNext}
              disabled={currentSlideIndex === currentDeck.slides.length - 1}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-30 text-xs font-bold text-white flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Speaker Script Drawer */}
      {showNotes && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg space-y-1 animate-in fade-in">
          <div className="flex items-center gap-2 text-xs font-bold text-sky-400 uppercase tracking-wider">
            <Mic className="w-3.5 h-3.5" />
            <span>Presenter Talking Points & Speaker Script (Slide {currentSlide.slideNumber})</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic bg-slate-950 p-3 rounded-lg border border-slate-800/80">
            "{currentSlide.speakerNotes}"
          </p>
        </div>
      )}
    </div>
  );
};
