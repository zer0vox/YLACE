import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Download, FileText, CheckCircle2, AlertTriangle, Package, Sparkles, Monitor, Loader2, Presentation } from 'lucide-react';
import { DECKS } from '../data/decksData';
import { generatePptxDeck } from '../services/pptxGenerator';
import { downloadBlob } from '../services/download';
import { generateStandaloneHtml } from '../services/standaloneHtmlGenerator';
import { generateAllDecksZip } from '../services/zipGenerator';

const TOTAL_SLIDES = DECKS.reduce((n, d) => n + (d.slideCount ?? d.slides.length), 0);

interface Toast {
  kind: 'success' | 'error';
  message: string;
}

export const DownloadsCenter: React.FC = () => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((kind: Toast['kind'], message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ kind, message });
    toastTimer.current = setTimeout(() => setToast(null), kind === 'error' ? 6000 : 4000);
  }, []);

  // Clear any pending toast timer on unmount (avoids setState-after-unmount).
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const handleDownloadPptx = async (deckId: string) => {
    const deck = DECKS.find(d => d.id === deckId);
    if (!deck) return;

    try {
      setDownloadingId(deckId);
      setStatusMessage(`Synthesizing 16:9 widescreen slides for "${deck.shortTitle}"…`);
      const blob = await generatePptxDeck(deck);
      downloadBlob(blob, deck.filename);
      showToast('success', `Downloaded ${deck.filename} successfully!`);
    } catch (err) {
      console.error(err);
      showToast('error', `Could not generate ${deck.shortTitle} PowerPoint. Please try again.`);
    } finally {
      setDownloadingId(null);
      setStatusMessage(null);
    }
  };

  const handleDownloadStandaloneHtml = () => {
    try {
      setDownloadingId('html-offline');
      setStatusMessage('Packaging zero-dependency standalone HTML presentation…');
      const html = generateStandaloneHtml();
      const blob = new Blob([html], { type: 'text/html' });
      downloadBlob(blob, 'RF_Lab_Interactive_Decks.html');
      showToast('success', 'Downloaded RF_Lab_Interactive_Decks.html — runs 100% offline in any browser.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Could not export the standalone HTML presentation.');
    } finally {
      setDownloadingId(null);
      setStatusMessage(null);
    }
  };

  const handleDownloadZipBundle = async () => {
    try {
      setDownloadingId('zip-bundle');
      const blob = await generateAllDecksZip((msg) => setStatusMessage(msg));
      downloadBlob(blob, 'RF_Lab_All_Decks_and_Materials.zip');
      showToast('success', 'Downloaded RF_Lab_All_Decks_and_Materials.zip — complete package.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Could not package the ZIP archive.');
    } finally {
      setDownloadingId(null);
      setStatusMessage(null);
    }
  };

  const handleDownloadMarkdown = () => {
    const lines: string[] = [`# RF Lab Presentation Decks & Engineering Documentation\n`];
    DECKS.forEach(deck => {
      lines.push(`\n# ${deck.title}\n**Audience:** ${deck.audience}\n`);
      deck.slides.forEach(slide => {
        lines.push(`## Slide ${slide.slideNumber}: ${slide.title}`);
        if (slide.subtitle) lines.push(`*${slide.subtitle}*\n`);
        if (slide.stats) {
          slide.stats.forEach(st => lines.push(`- **${st.label}:** ${st.value} (${st.subtext || ''})`));
          lines.push('');
        }
        if (slide.bulletPoints) {
          slide.bulletPoints.forEach(bp => lines.push(`- ${bp}`));
          lines.push('');
        }
        if (slide.table) {
          lines.push(`| ${slide.table.headers.join(' | ')} |`);
          lines.push(`| ${slide.table.headers.map(() => '---').join(' | ')} |`);
          slide.table.rows.forEach(r => lines.push(`| ${r.join(' | ')} |`));
          lines.push('');
        }
        lines.push(`**Speaker Script:**\n> "${slide.speakerNotes}"\n\n---\n`);
      });
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    downloadBlob(blob, 'RF_Lab_Decks_Transcript.md');
    showToast('success', 'Downloaded RF_Lab_Decks_Transcript.md');
  };

  const handleDownloadJsonPreset = () => {
    const preset = {
      app: 'RF Lab',
      version: '1.0.0',
      exportDate: new Date().toISOString(),
      linkBudget: {
        scenario: 'Metro-Core 14.2km Gigabit PtP Link',
        freqMhz: 5800, distanceKm: 14.2, txPowerDbm: 24.0, txGainDbi: 23.0, rxGainDbi: 23.0,
        cableLossDb: 2.0, rxSensitivityDbm: -82.0, bandwidthMhz: 20.0, noiseFigureDb: 5.0,
        hTxMeters: 35.0, hRxMeters: 18.0, kFactor: 1.333,
      },
      antennaDesigns: {
        yagiUda: { freqMhz: 2400, elementCount: 5 },
        rhombic: { freqMhz: 14.0, waveElevationAngleDeg: 18.0 },
        lpda: { fMinMhz: 100, fMaxMhz: 500, tau: 0.89, sigma: 0.08 },
      },
    };
    const blob = new Blob([JSON.stringify(preset, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'rf-lab-preset-metro-core.json');
    showToast('success', 'Downloaded sample RF Lab preset JSON');
  };

  return (
    <div className="space-y-6">
      {/* Toast Banner (announced to assistive tech) */}
      {toast && (
        <div
          role={toast.kind === 'error' ? 'alert' : 'status'}
          aria-live={toast.kind === 'error' ? 'assertive' : 'polite'}
          aria-atomic="true"
          className={`fixed top-20 right-6 z-50 max-w-sm px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-up border ${
            toast.kind === 'error'
              ? 'bg-surface border-danger/50 text-danger-soft'
              : 'bg-surface border-success/50 text-success-soft'
          }`}
        >
          {toast.kind === 'error'
            ? <AlertTriangle className="w-5 h-5 text-danger-soft shrink-0" aria-hidden="true" />
            : <CheckCircle2 className="w-5 h-5 text-success-soft shrink-0" aria-hidden="true" />}
          <span className="font-medium text-sm text-fg">{toast.message}</span>
        </div>
      )}

      {/* Hero Action Banner: All-in-One Bundle */}
      <div className="bg-gradient-to-r from-surface via-surface to-surface border border-line rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-accent/10 rounded-full blur-3xl pointer-events-none" aria-hidden="true" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/15 border border-accent/40 text-accent-soft text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Complete Package Ready for Immediate Download
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-fg-strong tracking-tight">
              Download All Presentations &amp; Engineering Materials
            </h2>
            <p className="text-fg-muted text-sm sm:text-base leading-relaxed">
              Instantly download all three 16:9 PowerPoint decks (.pptx), the offline interactive presentation (.html), complete speaker transcripts (.md), and sample JSON engineering presets in one unified ZIP archive.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              onClick={handleDownloadZipBundle}
              disabled={downloadingId !== null}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-11 rounded-xl bg-accent hover:bg-accent-strong text-accent-fg font-semibold shadow-lg shadow-accent/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 cursor-pointer"
            >
              {downloadingId === 'zip-bundle' ? (
                <><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /><span>Packaging ZIP…</span></>
              ) : (
                <><Package className="w-5 h-5" aria-hidden="true" /><span>Download All (.ZIP Bundle)</span></>
              )}
            </button>

            <button
              onClick={handleDownloadStandaloneHtml}
              disabled={downloadingId !== null}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-11 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line-strong text-fg font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:hover:scale-100 cursor-pointer"
            >
              {downloadingId === 'html-offline' ? (
                <><Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /><span>Exporting HTML…</span></>
              ) : (
                <><Monitor className="w-5 h-5 text-primary-soft" aria-hidden="true" /><span>Offline HTML Deck (.html)</span></>
              )}
            </button>
          </div>
        </div>

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 pt-4 border-t border-line flex items-center gap-2 text-xs text-primary-soft"
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      {/* Grid of 3 Individual PowerPoint Decks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-fg-strong flex items-center gap-2">
              <Presentation className="w-5 h-5 text-primary-soft" aria-hidden="true" />
              Individual PowerPoint Presentations (.pptx)
            </h3>
            <p className="text-xs text-fg-subtle">16:9 widescreen, custom palettes, stat cards, comparison tables, and full speaker notes.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {DECKS.map((deck) => {
            const isDownloading = downloadingId === deck.id;
            return (
              <div
                key={deck.id}
                className="bg-surface border border-line hover:border-line-strong rounded-xl p-5 flex flex-col justify-between transition-all shadow-md group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-semibold px-2.5 py-1 rounded-md border font-mono"
                      style={{
                        backgroundColor: `${deck.themeColor}15`,
                        borderColor: `${deck.themeColor}40`,
                        color: deck.themeColor === '#059669' ? '#34d399' : deck.themeColor === '#7c3aed' ? '#c084fc' : '#38bdf8',
                      }}
                    >
                      {deck.slideCount} SLIDES • 16:9
                    </span>
                    <span className="text-[11px] font-mono text-fg-subtle uppercase">.pptx</span>
                  </div>

                  <h4 className="text-base font-bold text-fg-strong group-hover:text-primary-soft transition-colors line-clamp-2">
                    {deck.title}
                  </h4>

                  <p className="text-xs text-fg-subtle line-clamp-3 leading-relaxed">
                    {deck.description}
                  </p>

                  <div className="pt-2 border-t border-line text-[11px] text-fg-subtle">
                    <span className="text-fg-faint font-medium">Audience: </span>
                    {deck.audience}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-line">
                  <button
                    onClick={() => handleDownloadPptx(deck.id)}
                    disabled={downloadingId !== null}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-11 rounded-lg bg-surface-2 hover:bg-primary text-fg hover:text-primary-fg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isDownloading ? (
                      <><Loader2 className="w-4 h-4 animate-spin text-primary-soft" aria-hidden="true" /><span>Generating {deck.shortTitle}…</span></>
                    ) : (
                      <><Download className="w-4 h-4" aria-hidden="true" /><span>Download Deck ({deck.filename})</span></>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Auxiliary Downloads (Markdown, JSON Preset) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-surface/60 border border-line rounded-xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-surface-2 text-primary-soft">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-semibold text-fg-strong">Full Markdown Transcripts</div>
              <div className="text-xs text-fg-subtle">All {TOTAL_SLIDES} slides with speaker notes &amp; formulas (.md)</div>
            </div>
          </div>
          <button
            onClick={handleDownloadMarkdown}
            className="px-3.5 py-2 min-h-11 rounded-lg bg-surface-2 hover:bg-surface-3 text-xs font-medium text-fg-muted transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download</span>
          </button>
        </div>

        <div className="bg-surface/60 border border-line rounded-xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-surface-2 text-success-soft">
              <Package className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-sm font-semibold text-fg-strong">Sample RF Preset JSON</div>
              <div className="text-xs text-fg-subtle">Metro-Core 14.2 km link &amp; antenna config (.json)</div>
            </div>
          </div>
          <button
            onClick={handleDownloadJsonPreset}
            className="px-3.5 py-2 min-h-11 rounded-lg bg-surface-2 hover:bg-surface-3 text-xs font-medium text-fg-muted transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download</span>
          </button>
        </div>
      </div>
    </div>
  );
};
