import React, { useState } from 'react';
import { Compass, BookOpen, Layers, Ruler, Box, Radio } from 'lucide-react';
import { designYagiUda, designRhombic, designVee, designLPDA } from '../core/antennaEngine';
import { Antenna3DStudioFullBleed } from './Antenna3DStudioFullBleed';

export const AntennaStudio: React.FC = () => {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [activeTab2D, setActiveTab2D] = useState<'yagi' | 'rhombic' | 'vee' | 'lpda'>('yagi');

  // Parameters for 2D Blueprint
  const [yagiFreq, setYagiFreq] = useState<number>(2400);
  const [yagiElements, setYagiElements] = useState<number>(5);
  const [rhombicFreq, setRhombicFreq] = useState<number>(14.0);
  const [rhombicElevation, setRhombicElevation] = useState<number>(18.0);
  const [veeFreq, setVeeFreq] = useState<number>(28.0);
  const [veeLegs, setVeeLegs] = useState<number>(3.0);
  const [lpdaMinFreq, setLpdaMinFreq] = useState<number>(100);
  const [lpdaMaxFreq, setLpdaMaxFreq] = useState<number>(500);

  const yagi = designYagiUda(yagiFreq, yagiElements);
  const rhombic = designRhombic(rhombicFreq, rhombicElevation);
  const vee = designVee(veeFreq, veeLegs);
  const lpda = designLPDA(lpdaMinFreq, lpdaMaxFreq);

  return (
    <div className="space-y-6">
      {/* Mode Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-sky-400" />
            <h2 className="text-xl font-extrabold text-white">Antenna Studio</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 border border-sky-400/30 text-sky-400 text-[10px] font-bold uppercase tracking-wider">
              Three.js 3D Powered
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Interactive Three.js 3D CAD modeling, Balanis equations, PBR material finishes, exploded views, and volumetric 3D radiation lobes.
          </p>
        </div>

        {/* View Switcher: 3D CAD vs 2D Schematics */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <button
            onClick={() => setViewMode('3d')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === '3d'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>3D Interactive Studio</span>
          </button>
          <button
            onClick={() => setViewMode('2d')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              viewMode === '2d'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Ruler className="w-4 h-4" />
            <span>2D Dimension Blueprint</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: THREE.JS FULL-BLEED 3D CAD STUDIO */}
      {viewMode === '3d' && <Antenna3DStudioFullBleed />}

      {/* VIEW 2: 2D BLUEPRINTS */}
      {viewMode === '2d' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Ruler className="w-4 h-4 text-sky-400" />
              <span>2D Cutting Blueprints & Fabrication Schematics</span>
            </h3>

            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setActiveTab2D('yagi')}
                className={`px-2.5 py-1 rounded cursor-pointer ${activeTab2D === 'yagi' ? 'bg-slate-800 text-sky-400' : 'text-slate-400'}`}
              >
                Yagi
              </button>
              <button
                onClick={() => setActiveTab2D('rhombic')}
                className={`px-2.5 py-1 rounded cursor-pointer ${activeTab2D === 'rhombic' ? 'bg-slate-800 text-sky-400' : 'text-slate-400'}`}
              >
                Rhombic
              </button>
              <button
                onClick={() => setActiveTab2D('vee')}
                className={`px-2.5 py-1 rounded cursor-pointer ${activeTab2D === 'vee' ? 'bg-slate-800 text-sky-400' : 'text-slate-400'}`}
              >
                Vee
              </button>
              <button
                onClick={() => setActiveTab2D('lpda')}
                className={`px-2.5 py-1 rounded cursor-pointer ${activeTab2D === 'lpda' ? 'bg-slate-800 text-sky-400' : 'text-slate-400'}`}
              >
                LPDA
              </button>
            </div>
          </div>

          {activeTab2D === 'yagi' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Parameters</h4>
                <div>
                  <label className="text-xs text-slate-400 flex justify-between mb-1">
                    <span>Frequency: {yagiFreq} MHz</span>
                    <span className="text-sky-400">λ = {(yagi.wavelengthMeters * 100).toFixed(1)} cm</span>
                  </label>
                  <input
                    type="range"
                    min={100}
                    max={6000}
                    step={50}
                    value={yagiFreq}
                    onChange={(e) => setYagiFreq(parseInt(e.target.value))}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 flex justify-between mb-1">
                    <span>Elements: {yagiElements}</span>
                    <span className="text-emerald-400">Gain: +{yagi.estimatedGainDbi} dBi</span>
                  </label>
                  <input
                    type="range"
                    min={3}
                    max={8}
                    step={1}
                    value={yagiElements}
                    onChange={(e) => setYagiElements(parseInt(e.target.value))}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                </div>
              </div>

              <div className="md:col-span-2 bg-slate-950 rounded-xl border border-slate-800 p-4">
                <svg viewBox="0 0 500 160" className="w-full h-auto">
                  <line x1="30" y1="80" x2="470" y2="80" stroke="#64748b" strokeWidth="4" />
                  <line x1="60" y1="20" x2="60" y2="140" stroke="#f43f5e" strokeWidth="3" />
                  <text x="60" y="15" fill="#f43f5e" fontSize="10" textAnchor="middle" fontWeight="bold">Reflector: {(yagi.reflectorLengthM * 100).toFixed(1)}cm</text>
                  <line x1="140" y1="25" x2="140" y2="135" stroke="#38bdf8" strokeWidth="3.5" />
                  <text x="140" y="15" fill="#38bdf8" fontSize="10" textAnchor="middle" fontWeight="bold">Driven: {(yagi.drivenElementLengthM * 100).toFixed(1)}cm</text>
                  {yagi.directors.map((d, idx) => (
                    <g key={d.directorNumber}>
                      <line x1={210 + idx * 70} y1={30} x2={210 + idx * 70} y2={130} stroke="#10b981" strokeWidth="2.5" />
                      <text x={210 + idx * 70} y="15" fill="#10b981" fontSize="9" textAnchor="middle">Dir {d.directorNumber}</text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          )}

          {activeTab2D === 'rhombic' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Rhombic Balanis Sizing</h4>
                <div className="text-xs text-slate-300 space-y-1.5">
                  <div>Leg Length: <strong className="text-sky-300">{rhombic.legLengthM} m</strong></div>
                  <div>Optimal Height: <strong className="text-white">{rhombic.heightAboveGroundM} m</strong></div>
                  <div>Takeoff Angle: <strong className="text-emerald-400">{rhombic.designElevationAngleDeg}°</strong></div>
                  <div>Directivity: <strong className="text-amber-300">+{rhombic.estimatedDirectivityDb} dBi</strong></div>
                </div>
              </div>
              <div className="md:col-span-2 bg-slate-950 rounded-xl border border-slate-800 p-4 flex justify-center">
                <svg viewBox="0 0 440 180" className="w-full max-w-[420px] h-auto">
                  <polygon points="40,90 220,30 400,90 220,150" fill="rgba(56, 189, 248, 0.08)" stroke="#38bdf8" strokeWidth="2.5" />
                  <text x="35" y="115" fill="#38bdf8" fontSize="10" textAnchor="middle">Feed (600Ω)</text>
                  <text x="405" y="115" fill="#ef4444" fontSize="10" textAnchor="middle">800Ω Load</text>
                  <text x="220" y="95" fill="#10b981" fontSize="11" textAnchor="middle" fontWeight="bold">Main Beam ▶</text>
                </svg>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
