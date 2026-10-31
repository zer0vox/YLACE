import React, { useState } from 'react';
import { Download, FileText, CheckCircle2, Package, Sparkles, Monitor, Loader2, Presentation } from 'lucide-react';
import { DECKS } from '../data/decksData';
import { generatePptxDeck, downloadBlob } from '../services/pptxGenerator';
import { generateStandaloneHtml } from '../services/standaloneHtmlGenerator';
import { generateAllDecksZip } from '../services/zipGenerator';

export const DownloadsCenter: React.FC = () => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleDownloadPptx = async (deckId: string) => {
    const deck = DECKS.find(d => d.id === deckId);
    if (!deck) return;

    try {
      setDownloadingId(deckId);
      setStatusMessage(`Synthesizing 16:9 widescreen slides for "${deck.shortTitle}"...`);
      const blob = await generatePptxDeck(deck);
      downloadBlob(blob, deck.filename);
      showToast(`Downloaded ${deck.filename} successfully!`);
    } catch (err) {
      console.error(err);
      alert('Error generating PowerPoint file: ' + String(err));
    } finally {
      setDownloadingId(null);
      setStatusMessage(null);
    }
  };

  const handleDownloadStandaloneHtml = () => {
    try {
      setDownloadingId('html-offline');
      setStatusMessage('Packaging zero-dependency standalone HTML presentation...');
      const html = generateStandaloneHtml();
      const blob = new Blob([html], { type: 'text/html' });
      downloadBlob(blob, 'RF_Lab_Interactive_Decks.html');
      showToast('Downloaded RF_Lab_Interactive_Decks.html (Runs 100% offline in any browser!)');
    } catch (err) {
      console.error(err);
      alert('Error exporting HTML: ' + String(err));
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
      showToast('Downloaded RF_Lab_All_Decks_and_Materials.zip complete package!');
    } catch (err) {
      console.error(err);
      alert('Error packaging ZIP: ' + String(err));
    } finally {
      setDownloadingId(null);
      setStatusMessage(null);
    }
  };

  const handleDownloadMarkdown = () => {
    let md = `# RF Lab Presentation Decks & Engineering Documentation\n\n`;
    DECKS.forEach(deck => {
      md += `\n# ${deck.title}\n**Audience:** ${deck.audience}\n\n`;
      deck.slides.forEach(slide => {
        md += `## Slide ${slide.slideNumber}: ${slide.title}\n`;
        if (slide.subtitle) md += `*${slide.subtitle}*\n\n`;
        if (slide.stats) {
          slide.stats.forEach(st => md += `- **${st.label}:** ${st.value} (${st.subtext || ''})\n`);
          md += `\n`;
        }
        if (slide.bulletPoints) {
          slide.bulletPoints.forEach(bp => md += `- ${bp}\n`);
          md += `\n`;
        }
        if (slide.table) {
          md += `| ${slide.table.headers.join(' | ')} |\n`;
          md += `| ${slide.table.headers.map(() => '---').join(' | ')} |\n`;
          slide.table.rows.forEach(r => md += `| ${r.join(' | ')} |\n`);
          md += `\n`;
        }
        md += `**Speaker Script:**\n> "${slide.speakerNotes}"\n\n---\n\n`;
      });
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    downloadBlob(blob, 'RF_Lab_Decks_Transcript.md');
    showToast('Downloaded RF_Lab_Decks_Transcript.md');
  };

  const handleDownloadJsonPreset = () => {
    const preset = {
      app: "RF Lab",
      version: "1.0.0",
      exportDate: new Date().toISOString(),
      linkBudget: {
        scenario: "Metro-Core 14.2km Gigabit PtP Link",
        freqMhz: 5800,
        distanceKm: 14.2,
        txPowerDbm: 24.0,
        txGainDbi: 23.0,
        rxGainDbi: 23.0,
        cableLossDb: 2.0,
        rxSensitivityDbm: -82.0,
        bandwidthMhz: 20.0,
        noiseFigureDb: 5.0,
        hTxMeters: 35.0,
        hRxMeters: 18.0,
        kFactor: 1.333
      },
      antennaDesigns: {
        yagiUda: { freqMhz: 2400, elementCount: 5 },
        rhombic: { freqMhz: 14.0, waveElevationAngleDeg: 18.0 },
        lpda: { fMinMhz: 100, fMaxMhz: 500, tau: 0.89, sigma: 0.08 }
      }
    };
    const blob = new Blob([JSON.stringify(preset, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'rf-lab-preset-metro-core.json');
    showToast('Downloaded sample RF Lab preset JSON');
  };

  return (
    <div className="space-y-6">
      {/* Toast Banner */}
      {successToast && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-950 border border-emerald-500 text-emerald-200 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="font-medium text-sm">{successToast}</span>
        </div>
      )}

      {/* Hero Action Banner: All-in-One Bundle */}
      <div className="bg-gradient-to-r from-sky-950/80 via-slate-900 to-indigo-950/80 border border-sky-500/30 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Complete Package Ready for Immediate Download
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Download All Presentations & Engineering Materials
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Instantly download all three 16:9 PowerPoint decks (.pptx), the offline interactive presentation (.html), complete speaker transcripts (.md), and sample JSON engineering presets in one unified ZIP archive.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              onClick={handleDownloadZipBundle}
              disabled={downloadingId !== null}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-semibold shadow-lg shadow-sky-600/30 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {downloadingId === 'zip-bundle' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Packaging ZIP...</span>
                </>
              ) : (
                <>
                  <Package className="w-5 h-5" />
                  <span>Download All (.ZIP Bundle)</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadStandaloneHtml}
              disabled={downloadingId !== null}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {downloadingId === 'html-offline' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Exporting HTML...</span>
                </>
              ) : (
                <>
                  <Monitor className="w-5 h-5 text-sky-400" />
                  <span>Offline HTML Deck (.html)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center gap-2 text-xs text-sky-300">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      {/* Grid of 3 Individual PowerPoint Decks */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Presentation className="w-5 h-5 text-sky-400" />
              Individual PowerPoint Presentations (.pptx)
            </h3>
            <p className="text-xs text-slate-400">16:9 widescreen, custom palettes, stat cards, comparison tables, and full speaker notes.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {DECKS.map((deck) => {
            const isDownloading = downloadingId === deck.id;
            return (
              <div
                key={deck.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-xl p-5 flex flex-col justify-between transition-all shadow-md group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-semibold px-2.5 py-1 rounded-md border"
                      style={{
                        backgroundColor: `${deck.themeColor}15`,
                        borderColor: `${deck.themeColor}40`,
                        color: deck.themeColor === '#059669' ? '#34d399' : deck.themeColor === '#7c3aed' ? '#c084fc' : '#38bdf8'
                      }}
                    >
                      {deck.slideCount} SLIDES • 16:9
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 uppercase">.pptx</span>
                  </div>

                  <h4 className="text-base font-bold text-white group-hover:text-sky-300 transition-colors line-clamp-2">
                    {deck.title}
                  </h4>

                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {deck.description}
                  </p>

                  <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                    <span className="text-slate-500 font-medium">Audience: </span>
                    {deck.audience}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/80">
                  <button
                    onClick={() => handleDownloadPptx(deck.id)}
                    disabled={downloadingId !== null}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-sky-600 text-white text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isDownloading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                        <span>Generating {deck.shortTitle}...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4 text-sky-400" />
                        <span>Download Deck ({deck.filename})</span>
                      </>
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
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-slate-800 text-sky-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Full Markdown Transcripts</div>
              <div className="text-xs text-slate-400">All 28 slides with speaker notes & formulas (.md)</div>
            </div>
          </div>
          <button
            onClick={handleDownloadMarkdown}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-slate-800 text-emerald-400">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">Sample RF Preset JSON</div>
              <div className="text-xs text-slate-400">Metro-Core 14.2 km link & antenna config (.json)</div>
            </div>
          </div>
          <button
            onClick={handleDownloadJsonPreset}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>
    </div>
  );
};
