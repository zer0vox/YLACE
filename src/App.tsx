import React, { useState } from 'react';
import {
  Download,
  Presentation,
  Radio,
  Signal,
  Compass,
  FileCode,
  Sparkles,
  Package,
  Layers,
  ChevronRight,
  Monitor
} from 'lucide-react';
import { DownloadsCenter } from './components/DownloadsCenter';
import { DeckViewer } from './components/DeckViewer';
import { WaveSimulator } from './components/WaveSimulator';
import { LinkBudgetStudio } from './components/LinkBudgetStudio';
import { AntennaStudio } from './components/AntennaStudio';
import { ArchitectureDocs } from './components/ArchitectureDocs';
import { generateAllDecksZip } from './services/zipGenerator';
import { downloadBlob } from './services/pptxGenerator';

type ActiveTab = 'downloads' | 'decks' | 'waves' | 'link-budget' | 'antenna' | 'architecture';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('downloads');
  const [isQuickDownloading, setIsQuickDownloading] = useState(false);

  const handleQuickDownloadAll = async () => {
    try {
      setIsQuickDownloading(true);
      const blob = await generateAllDecksZip();
      downloadBlob(blob, 'RF_Lab_All_Decks_and_Materials.zip');
    } catch (err) {
      console.error(err);
      alert('Error downloading ZIP: ' + String(err));
    } finally {
      setIsQuickDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500/30 selection:text-sky-200">
      {/* Top Application Header */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo & Tag */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-blue-500 flex items-center justify-center shadow-lg shadow-sky-600/20 text-white font-extrabold text-lg">
            RF
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-white">RF Lab</span>
              <span className="px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-400/30 text-sky-400 text-[10px] font-bold uppercase tracking-wider">
                Normal Stack
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">Decks, Demonstrations & RF Engineering Studio</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 max-w-full overflow-x-auto">
          <button
            onClick={() => setActiveTab('downloads')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'downloads'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Downloads Hub</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </button>

          <button
            onClick={() => setActiveTab('decks')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'decks'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Presentation className="w-3.5 h-3.5" />
            <span>Slide Decks</span>
          </button>

          <button
            onClick={() => setActiveTab('waves')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'waves'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Wave Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab('link-budget')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'link-budget'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Signal className="w-3.5 h-3.5" />
            <span>Link Budget</span>
          </button>

          <button
            onClick={() => setActiveTab('antenna')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'antenna'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Antenna Studio</span>
          </button>

          <button
            onClick={() => setActiveTab('architecture')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'architecture'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Architecture & BRD</span>
          </button>
        </nav>

        {/* Quick Download Header Action */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={handleQuickDownloadAll}
            disabled={isQuickDownloading}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Package className="w-3.5 h-3.5 text-sky-400" />
            <span>{isQuickDownloading ? 'Packaging...' : 'Download All (.ZIP)'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {activeTab === 'downloads' && <DownloadsCenter />}
        {activeTab === 'decks' && <DeckViewer />}
        {activeTab === 'waves' && <WaveSimulator />}
        {activeTab === 'link-budget' && <LinkBudgetStudio />}
        {activeTab === 'antenna' && <AntennaStudio />}
        {activeTab === 'architecture' && <ArchitectureDocs />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>
          <span>RF Lab: 100% Client-Side Web Application • No External Data Egress • Balanis & ITU-R Models</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-400">
          <span className="hover:text-white cursor-pointer" onClick={() => setActiveTab('downloads')}>
            Download PPTX & HTML Decks
          </span>
          <span>•</span>
          <span className="hover:text-white cursor-pointer" onClick={() => setActiveTab('architecture')}>
            Vendor-Agnostic Architecture
          </span>
        </div>
      </footer>
    </div>
  );
}
