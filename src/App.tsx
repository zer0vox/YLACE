import React, { useState, useRef, lazy, Suspense } from 'react';
import {
  Download,
  Presentation,
  Radio,
  Signal,
  Compass,
  FileCode,
  Package,
  Loader2,
  type LucideIcon,
} from 'lucide-react';
import { downloadBlob } from './services/download';

// Code-splitting: each feature module (incl. Three.js, pptxgenjs, jszip) is
// loaded on demand so the initial bundle stays small.
const DownloadsCenter = lazy(() =>
  import('./components/DownloadsCenter').then((m) => ({ default: m.DownloadsCenter })),
);
const DeckViewer = lazy(() =>
  import('./components/DeckViewer').then((m) => ({ default: m.DeckViewer })),
);
const WaveSimulator = lazy(() =>
  import('./components/WaveSimulator').then((m) => ({ default: m.WaveSimulator })),
);
const LinkBudgetStudio = lazy(() =>
  import('./components/LinkBudgetStudio').then((m) => ({ default: m.LinkBudgetStudio })),
);
const AntennaStudio = lazy(() =>
  import('./components/AntennaStudio').then((m) => ({ default: m.AntennaStudio })),
);
const ArchitectureDocs = lazy(() =>
  import('./components/ArchitectureDocs').then((m) => ({ default: m.ArchitectureDocs })),
);

type TabId = 'downloads' | 'decks' | 'waves' | 'link-budget' | 'antenna' | 'architecture';

interface TabDef {
  id: TabId;
  label: string;
  icon: LucideIcon;
  live?: boolean;
}

const TABS: TabDef[] = [
  { id: 'downloads', label: 'Downloads Hub', icon: Download, live: true },
  { id: 'decks', label: 'Slide Decks', icon: Presentation },
  { id: 'waves', label: 'Wave Simulator', icon: Radio },
  { id: 'link-budget', label: 'Link Budget', icon: Signal },
  { id: 'antenna', label: 'Antenna Studio', icon: Compass },
  { id: 'architecture', label: 'Architecture & BRD', icon: FileCode },
];

const ModuleFallback: React.FC = () => (
  <div className="flex items-center justify-center gap-3 py-24 text-fg-subtle">
    <Loader2 className="w-5 h-5 animate-spin text-primary-soft" />
    <span className="text-sm font-medium">Loading module…</span>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('downloads');
  const [isQuickDownloading, setIsQuickDownloading] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleQuickDownloadAll = async () => {
    try {
      setIsQuickDownloading(true);
      // Heavy jszip/pptxgenjs pipeline is loaded on demand, not in the shell bundle.
      const { generateAllDecksZip } = await import('./services/zipGenerator');
      const blob = await generateAllDecksZip();
      downloadBlob(blob, 'RF_Lab_All_Decks_and_Materials.zip');
    } catch (err) {
      console.error(err);
      alert('Error downloading ZIP: ' + String(err));
    } finally {
      setIsQuickDownloading(false);
    }
  };

  // Roving-focus keyboard navigation for the WAI-ARIA tablist.
  const handleTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    let next = index;
    if (e.key === 'ArrowRight') next = (index + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    else return;
    e.preventDefault();
    setActiveTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="min-h-screen bg-base text-fg flex flex-col">
      {/* Top Application Header */}
      <header className="sticky top-0 z-40 bg-base/90 backdrop-blur-md border-b border-line px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Logo & Tag */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-strong to-primary-soft flex items-center justify-center shadow-lg shadow-primary/20 text-white font-extrabold text-lg">
            RF
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-fg-strong">RF Lab</span>
              <span className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/30 text-primary-soft text-[10px] font-bold uppercase tracking-wider">
                Normal Stack
              </span>
            </div>
            <p className="text-[11px] text-fg-subtle hidden sm:block">Decks, Demonstrations &amp; RF Engineering Studio</p>
          </div>
        </div>

        {/* Navigation Tabs (WAI-ARIA tablist) */}
        <nav
          role="tablist"
          aria-label="RF Lab modules"
          className="flex items-center gap-1 bg-surface/90 p-1 rounded-xl border border-line max-w-full overflow-x-auto"
        >
          {TABS.map((tab, index) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => { tabRefs.current[index] = el; }}
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  selected
                    ? 'bg-primary text-primary-fg shadow-sm'
                    : 'text-fg-muted hover:text-fg-strong hover:bg-surface-2'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.live && <span className="w-2 h-2 rounded-full bg-success animate-pulse" aria-hidden="true" />}
              </button>
            );
          })}
        </nav>

        {/* Quick Download Header Action */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={handleQuickDownloadAll}
            disabled={isQuickDownloading}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-3 border border-line-strong text-xs font-semibold text-fg-muted transition-colors cursor-pointer disabled:opacity-50"
          >
            {isQuickDownloading
              ? <Loader2 className="w-3.5 h-3.5 text-primary-soft animate-spin" aria-hidden="true" />
              : <Package className="w-3.5 h-3.5 text-primary-soft" aria-hidden="true" />}
            <span>{isQuickDownloading ? 'Packaging…' : 'Download All (.ZIP)'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {TABS.map((tab) => (
          <div
            key={tab.id}
            role="tabpanel"
            id={`panel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            hidden={activeTab !== tab.id}
          >
            {activeTab === tab.id && (
              <Suspense fallback={<ModuleFallback />}>
                {tab.id === 'downloads' && <DownloadsCenter />}
                {tab.id === 'decks' && <DeckViewer />}
                {tab.id === 'waves' && <WaveSimulator />}
                {tab.id === 'link-budget' && <LinkBudgetStudio />}
                {tab.id === 'antenna' && <AntennaStudio />}
                {tab.id === 'architecture' && <ArchitectureDocs />}
              </Suspense>
            )}
          </div>
        ))}
      </main>

      {/* Footer */}
      <footer className="border-t border-line/80 bg-base py-4 px-6 text-center text-xs text-fg-faint flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>
          <span>RF Lab: 100% Client-Side Web Application • No External Data Egress • Balanis &amp; ITU-R Models</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-fg-subtle">
          <button
            type="button"
            className="hover:text-fg-strong cursor-pointer transition-colors"
            onClick={() => setActiveTab('downloads')}
          >
            Download PPTX &amp; HTML Decks
          </button>
          <span aria-hidden="true">•</span>
          <button
            type="button"
            className="hover:text-fg-strong cursor-pointer transition-colors"
            onClick={() => setActiveTab('architecture')}
          >
            Vendor-Agnostic Architecture
          </button>
        </div>
      </footer>
    </div>
  );
}
