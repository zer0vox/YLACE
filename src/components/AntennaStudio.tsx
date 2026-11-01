import React, { useState, useMemo } from 'react';
import { Compass, Ruler, Box } from 'lucide-react';
import { designYagiUda, designRhombic, designVee, designLPDA } from '../core/antennaEngine';
import { Antenna3DStudioFullBleed } from './Antenna3DStudioFullBleed';

type Tab2D = 'yagi' | 'rhombic' | 'vee' | 'lpda';
const TABS_2D: Array<{ id: Tab2D; label: string }> = [
  { id: 'yagi', label: 'Yagi' },
  { id: 'rhombic', label: 'Rhombic' },
  { id: 'vee', label: 'Vee' },
  { id: 'lpda', label: 'LPDA' },
];

const Slider: React.FC<{
  id: string; label: string; value: number; display: string;
  min: number; max: number; step: number; onChange: (v: number) => void;
}> = ({ id, label, value, display, min, max, step, onChange }) => (
  <div>
    <label htmlFor={id} className="text-xs text-fg-subtle flex justify-between mb-1">
      <span>{label}</span>
      <span className="text-primary-soft font-mono">{display}</span>
    </label>
    <input
      id={id} type="range" min={min} max={max} step={step} value={value}
      aria-valuetext={display}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full cursor-pointer"
    />
  </div>
);

const PanelShell: React.FC<{ title: string; children: React.ReactNode; svg: React.ReactNode }> = ({ title, children, svg }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
    <div className="bg-base p-4 rounded-xl border border-line space-y-3">
      <h4 className="text-xs font-bold text-fg-muted uppercase tracking-wider">{title}</h4>
      {children}
    </div>
    <div className="md:col-span-2 bg-base rounded-xl border border-line p-4 flex justify-center items-center">
      {svg}
    </div>
  </div>
);

export const AntennaStudio: React.FC = () => {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [activeTab2D, setActiveTab2D] = useState<Tab2D>('yagi');

  const [yagiFreq, setYagiFreq] = useState(2400);
  const [yagiElements, setYagiElements] = useState(5);
  const [rhombicFreq, setRhombicFreq] = useState(14.0);
  const [rhombicElevation, setRhombicElevation] = useState(18.0);
  const [veeFreq, setVeeFreq] = useState(28.0);
  const [veeLegs, setVeeLegs] = useState(3.0);
  const [lpdaMinFreq, setLpdaMinFreq] = useState(100);
  const [lpdaMaxFreq, setLpdaMaxFreq] = useState(500);

  const yagi = useMemo(() => designYagiUda(yagiFreq, yagiElements), [yagiFreq, yagiElements]);
  const rhombic = useMemo(() => designRhombic(rhombicFreq, rhombicElevation), [rhombicFreq, rhombicElevation]);
  const vee = useMemo(() => designVee(veeFreq, veeLegs), [veeFreq, veeLegs]);
  const lpda = useMemo(() => designLPDA(lpdaMinFreq, Math.max(lpdaMinFreq + 10, lpdaMaxFreq)), [lpdaMinFreq, lpdaMaxFreq]);

  return (
    <div className="space-y-6">
      {/* Mode Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface border border-line rounded-2xl p-4 sm:p-5 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-primary-soft" aria-hidden="true" />
            <h2 className="text-xl font-extrabold text-fg-strong">Antenna Studio</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/30 text-primary-soft text-[10px] font-bold uppercase tracking-wider">
              Three.js 3D Powered
            </span>
          </div>
          <p className="text-xs text-fg-subtle mt-1">
            Interactive Three.js 3D CAD modeling, Balanis equations, PBR material finishes, exploded views, and volumetric 3D radiation lobes.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex bg-base p-1 rounded-xl border border-line self-start sm:self-auto" role="tablist" aria-label="Antenna view mode">
          {([['3d', '3D Interactive Studio', Box], ['2d', '2D Dimension Blueprint', Ruler]] as const).map(([mode, label, Icon]) => (
            <button
              key={mode}
              role="tab"
              aria-selected={viewMode === mode}
              onClick={() => setViewMode(mode)}
              className={`px-3.5 py-2 min-h-11 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                viewMode === mode ? 'bg-primary text-primary-fg shadow-md shadow-primary/30' : 'text-fg-subtle hover:text-fg-strong'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: 3D CAD STUDIO */}
      {viewMode === '3d' && <Antenna3DStudioFullBleed />}

      {/* VIEW 2: 2D BLUEPRINTS */}
      {viewMode === '2d' && (
        <div className="bg-surface border border-line rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <h3 className="text-base font-bold text-fg-strong flex items-center gap-2">
              <Ruler className="w-4 h-4 text-primary-soft" aria-hidden="true" />
              <span>2D Cutting Blueprints &amp; Fabrication Schematics</span>
            </h3>

            <div className="flex bg-base p-1 rounded-lg border border-line text-xs" role="tablist" aria-label="Antenna type">
              {TABS_2D.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={activeTab2D === t.id}
                  onClick={() => setActiveTab2D(t.id)}
                  className={`px-3 py-1.5 min-h-9 rounded cursor-pointer font-semibold transition-colors ${
                    activeTab2D === t.id ? 'bg-surface-2 text-primary-soft' : 'text-fg-subtle hover:text-fg-strong'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* YAGI */}
          {activeTab2D === 'yagi' && (
            <PanelShell
              title="Parameters"
              svg={
                <svg viewBox="0 0 500 160" className="w-full h-auto" role="img" aria-label={`Yagi-Uda layout: ${yagi.directors.length + 2} elements, boom ${yagi.totalBoomLengthM} m, gain ${yagi.estimatedGainDbi} dBi`}>
                  <line x1="30" y1="80" x2="470" y2="80" stroke="var(--color-fg-faint)" strokeWidth="4" />
                  <line x1="60" y1="20" x2="60" y2="140" stroke="var(--color-danger)" strokeWidth="3" />
                  <text x="60" y="15" fill="var(--color-danger-soft)" fontSize="10" textAnchor="middle" fontWeight="bold">Reflector: {(yagi.reflectorLengthM * 100).toFixed(1)}cm</text>
                  <line x1="140" y1="25" x2="140" y2="135" stroke="var(--color-primary-soft)" strokeWidth="3.5" />
                  <text x="140" y="15" fill="var(--color-primary-soft)" fontSize="10" textAnchor="middle" fontWeight="bold">Driven: {(yagi.drivenElementLengthM * 100).toFixed(1)}cm</text>
                  {yagi.directors.map((d, idx) => (
                    <g key={d.directorNumber}>
                      <line x1={210 + idx * 55} y1={30} x2={210 + idx * 55} y2={130} stroke="var(--color-success)" strokeWidth="2.5" />
                      <text x={210 + idx * 55} y="15" fill="var(--color-success-soft)" fontSize="9" textAnchor="middle">Dir {d.directorNumber}</text>
                    </g>
                  ))}
                </svg>
              }
            >
              <Slider id="yagi-freq" label={`Frequency: ${yagiFreq} MHz`} display={`λ = ${(yagi.wavelengthMeters * 100).toFixed(1)} cm`} value={yagiFreq} min={100} max={6000} step={50} onChange={setYagiFreq} />
              <Slider id="yagi-el" label={`Elements: ${yagiElements}`} display={`+${yagi.estimatedGainDbi} dBi`} value={yagiElements} min={3} max={8} step={1} onChange={setYagiElements} />
            </PanelShell>
          )}

          {/* RHOMBIC */}
          {activeTab2D === 'rhombic' && (
            <PanelShell
              title="Rhombic Balanis Sizing"
              svg={
                <svg viewBox="0 0 440 180" className="w-full max-w-[420px] h-auto" role="img" aria-label={`Rhombic antenna: leg ${rhombic.legLengthM} m, height ${rhombic.heightAboveGroundM} m, directivity ${rhombic.estimatedDirectivityDb} dBi`}>
                  <polygon points="40,90 220,30 400,90 220,150" fill="color-mix(in srgb, var(--color-primary-soft) 8%, transparent)" stroke="var(--color-primary-soft)" strokeWidth="2.5" />
                  <text x="35" y="115" fill="var(--color-primary-soft)" fontSize="10" textAnchor="middle">Feed (600Ω)</text>
                  <text x="405" y="115" fill="var(--color-danger-soft)" fontSize="10" textAnchor="middle">800Ω Load</text>
                  <text x="220" y="100" fill="var(--color-success-soft)" fontSize="11" textAnchor="middle" fontWeight="bold">Main Beam ▶</text>
                </svg>
              }
            >
              <div className="text-xs text-fg-muted space-y-1.5">
                <div>Leg Length: <strong className="text-primary-soft font-mono">{rhombic.legLengthM} m</strong></div>
                <div>Optimal Height: <strong className="text-fg-strong font-mono">{rhombic.heightAboveGroundM} m</strong></div>
                <div>Directivity: <strong className="text-warning-soft font-mono">+{rhombic.estimatedDirectivityDb} dBi</strong></div>
              </div>
              <Slider id="rh-freq" label={`Frequency: ${rhombicFreq.toFixed(1)} MHz`} display={`${rhombic.legLengthInWavelengths}λ legs`} value={rhombicFreq} min={3} max={30} step={0.5} onChange={setRhombicFreq} />
              <Slider id="rh-elev" label="Takeoff Angle (Δ)" display={`${rhombicElevation.toFixed(0)}°`} value={rhombicElevation} min={5} max={45} step={1} onChange={setRhombicElevation} />
            </PanelShell>
          )}

          {/* VEE */}
          {activeTab2D === 'vee' && (
            <PanelShell
              title="Travelling-Wave Vee"
              svg={(() => {
                const half = (vee.includedAngleDeg / 2) * (Math.PI / 180);
                const L = 180;
                const apexX = 70, apexY = 90;
                const x1 = apexX + Math.cos(-half) * L, y1 = apexY + Math.sin(-half) * L;
                const x2 = apexX + Math.cos(half) * L, y2 = apexY + Math.sin(half) * L;
                return (
                  <svg viewBox="0 0 320 180" className="w-full max-w-[380px] h-auto" role="img" aria-label={`Vee antenna: ${vee.legLengthWavelengths}λ legs, included angle ${vee.includedAngleDeg}°, gain ${vee.estimatedGainDbi} dBi`}>
                    <line x1={apexX} y1={apexY} x2={x1} y2={y1} stroke="var(--color-primary-soft)" strokeWidth="3" />
                    <line x1={apexX} y1={apexY} x2={x2} y2={y2} stroke="var(--color-primary-soft)" strokeWidth="3" />
                    <circle cx={apexX} cy={apexY} r="4" fill="var(--color-warning)" />
                    <text x={apexX - 6} y={apexY + 4} fill="var(--color-fg-subtle)" fontSize="10" textAnchor="end">Feed</text>
                    <text x={apexX + 130} y={apexY + 4} fill="var(--color-success-soft)" fontSize="11" fontWeight="bold">Beam ▶</text>
                    <text x={apexX + 30} y={apexY - 30} fill="var(--color-fg-subtle)" fontSize="10">{vee.includedAngleDeg}°</text>
                  </svg>
                );
              })()}
            >
              <div className="text-xs text-fg-muted space-y-1.5">
                <div>Leg Length: <strong className="text-primary-soft font-mono">{vee.legLengthM} m</strong></div>
                <div>Included Angle: <strong className="text-fg-strong font-mono">{vee.includedAngleDeg}°</strong></div>
                <div>Est. Gain: <strong className="text-success-soft font-mono">+{vee.estimatedGainDbi} dBi</strong></div>
              </div>
              <Slider id="vee-freq" label={`Frequency: ${veeFreq.toFixed(1)} MHz`} display={`λ = ${(vee.wavelengthMeters).toFixed(2)} m`} value={veeFreq} min={10} max={60} step={1} onChange={setVeeFreq} />
              <Slider id="vee-legs" label="Leg Length (λ)" display={`${veeLegs.toFixed(1)}λ`} value={veeLegs} min={1} max={6} step={0.5} onChange={setVeeLegs} />
            </PanelShell>
          )}

          {/* LPDA */}
          {activeTab2D === 'lpda' && (
            <PanelShell
              title="Log-Periodic Dipole Array"
              svg={(() => {
                const maxLen = Math.max(...lpda.elements.map((e) => e.lengthM), 0.01);
                const maxPos = Math.max(...lpda.elements.map((e) => e.positionM), 0.01);
                return (
                  <svg viewBox="0 0 460 170" className="w-full h-auto" role="img" aria-label={`Log-periodic dipole array: ${lpda.totalElements} elements, boom ${lpda.boomLengthM} m, apex half-angle ${lpda.halfApexAngleDeg}°`}>
                    <line x1="20" y1="85" x2="440" y2="85" stroke="var(--color-fg-faint)" strokeWidth="2" />
                    {lpda.elements.map((e) => {
                      const x = 30 + (e.positionM / maxPos) * 400;
                      const h = (e.lengthM / maxLen) * 60;
                      return <line key={e.index} x1={x} y1={85 - h} x2={x} y2={85 + h} stroke="var(--color-primary-soft)" strokeWidth="2" />;
                    })}
                    <text x="30" y="160" fill="var(--color-success-soft)" fontSize="10">Longest (f_min)</text>
                    <text x="360" y="160" fill="var(--color-fg-subtle)" fontSize="10">Shortest (f_max)</text>
                  </svg>
                );
              })()}
            >
              <div className="text-xs text-fg-muted space-y-1.5">
                <div>Total Elements: <strong className="text-primary-soft font-mono">{lpda.totalElements}</strong></div>
                <div>Boom Length: <strong className="text-fg-strong font-mono">{lpda.boomLengthM} m</strong></div>
                <div>Apex Half-Angle: <strong className="text-warning-soft font-mono">{lpda.halfApexAngleDeg}°</strong></div>
              </div>
              <Slider id="lpda-min" label="Min Frequency (f_min)" display={`${lpdaMinFreq} MHz`} value={lpdaMinFreq} min={50} max={400} step={10} onChange={setLpdaMinFreq} />
              <Slider id="lpda-max" label="Max Frequency (f_max)" display={`${Math.max(lpdaMinFreq + 10, lpdaMaxFreq)} MHz`} value={lpdaMaxFreq} min={200} max={1000} step={10} onChange={setLpdaMaxFreq} />
            </PanelShell>
          )}
        </div>
      )}
    </div>
  );
};
