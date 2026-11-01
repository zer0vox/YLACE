import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Signal, CheckCircle2, AlertTriangle, XCircle, Copy } from 'lucide-react';
import { LinkParams, evaluateLink, generatePathProfile } from '../core/rfEngine';

const PRESETS: Record<'metro' | 'licensed' | 'campus' | 'obstructed', { label: string; tone: string; params: LinkParams }> = {
  metro: {
    label: 'Metro-Core 14.2 km (5.8 GHz)', tone: 'text-primary-soft border-primary/40',
    params: { freqMhz: 5800, distanceKm: 14.2, txPowerDbm: 24, txGainDbi: 23, rxGainDbi: 23, cableLossDb: 2, rxSensitivityDbm: -82, bandwidthMhz: 20, noiseFigureDb: 5, hTxMeters: 35, hRxMeters: 18, kFactor: 1.333 },
  },
  licensed: {
    label: 'Carrier Backhaul 28.5 km (11 GHz)', tone: 'text-fg-muted border-line-strong',
    params: { freqMhz: 11000, distanceKm: 28.5, txPowerDbm: 26, txGainDbi: 34, rxGainDbi: 34, cableLossDb: 3, rxSensitivityDbm: -84, bandwidthMhz: 40, noiseFigureDb: 4.5, hTxMeters: 60, hRxMeters: 45, kFactor: 1.333 },
  },
  campus: {
    label: 'Short Campus 3.5 km (2.4 GHz)', tone: 'text-fg-muted border-line-strong',
    params: { freqMhz: 2400, distanceKm: 3.5, txPowerDbm: 20, txGainDbi: 14, rxGainDbi: 14, cableLossDb: 1.5, rxSensitivityDbm: -85, bandwidthMhz: 20, noiseFigureDb: 6, hTxMeters: 20, hRxMeters: 15, kFactor: 1.333 },
  },
  obstructed: {
    label: 'Obstructed Earth Bulge (Failing)', tone: 'text-danger-soft border-danger/40',
    params: { freqMhz: 5800, distanceKm: 24, txPowerDbm: 20, txGainDbi: 18, rxGainDbi: 18, cableLossDb: 3, rxSensitivityDbm: -78, bandwidthMhz: 40, noiseFigureDb: 6, hTxMeters: 12, hRxMeters: 10, kFactor: 1.333 },
  },
};

interface SliderDef {
  id: string;
  field: keyof LinkParams;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  mirrorRx?: boolean;
  hint?: string;
}

const SLIDERS: SliderDef[] = [
  { id: 'lb-freq', field: 'freqMhz', label: 'Frequency', min: 100, max: 24000, step: 100, unit: 'MHz' },
  { id: 'lb-dist', field: 'distanceKm', label: 'Distance', min: 0.5, max: 60, step: 0.5, unit: 'km' },
  { id: 'lb-txp', field: 'txPowerDbm', label: 'Tx Power', min: 0, max: 36, step: 1, unit: 'dBm' },
  { id: 'lb-gain', field: 'txGainDbi', label: 'Tx/Rx Antenna Gain', min: 0, max: 40, step: 1, unit: 'dBi', mirrorRx: true, hint: 'Drives both Tx and Rx gain' },
  { id: 'lb-htx', field: 'hTxMeters', label: 'Tx Tower Height', min: 2, max: 120, step: 1, unit: 'm' },
  { id: 'lb-hrx', field: 'hRxMeters', label: 'Rx Tower Height', min: 2, max: 120, step: 1, unit: 'm' },
  { id: 'lb-sens', field: 'rxSensitivityDbm', label: 'Rx Sensitivity', min: -100, max: -60, step: 1, unit: 'dBm' },
  { id: 'lb-bw', field: 'bandwidthMhz', label: 'Bandwidth', min: 5, max: 160, step: 5, unit: 'MHz' },
];

const RangeControl: React.FC<{ def: SliderDef; value: number; onChange: (v: number) => void }> = ({ def, value, onChange }) => (
  <div>
    <label htmlFor={def.id} className="text-xs font-semibold text-fg-muted flex justify-between mb-1">
      <span>{def.label} ({def.unit})</span>
      <span className="text-primary-soft font-mono">{value} {def.unit}</span>
    </label>
    <input
      id={def.id}
      type="range"
      min={def.min}
      max={def.max}
      step={def.step}
      value={value}
      aria-valuetext={`${value} ${def.unit}`}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full cursor-pointer"
    />
    {def.hint && <div className="text-[10px] text-fg-faint mt-1">{def.hint}</div>}
  </div>
);

const ReadoutCard: React.FC<{ label: string; value: string; valueClass: string }> = ({ label, value, valueClass }) => (
  <div className="bg-base p-3.5 rounded-xl border border-line">
    <span className="text-[11px] text-fg-subtle block">{label}</span>
    <span className={`text-base font-bold font-mono ${valueClass}`}>{value}</span>
  </div>
);

export const LinkBudgetStudio: React.FC = () => {
  const [params, setParams] = useState<LinkParams>(PRESETS.metro.params);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  const evaluation = useMemo(() => evaluateLink(params), [params]);
  const profilePoints = useMemo(() => generatePathProfile(params, 40), [params]);

  const setField = (field: keyof LinkParams, value: number, mirrorRx?: boolean) =>
    setParams((prev) => ({ ...prev, [field]: value, ...(mirrorRx ? { rxGainDbi: value } : {}) }));

  // SVG geometry
  const svgW = 760, svgH = 260, padX = 55, padY = 30;
  const plotW = svgW - padX * 2, plotH = svgH - padY * 2;

  // Vertical scale derived from the data actually drawn (keeps the ellipsoid in frame).
  const maxMeters = useMemo(() => {
    const dataMax = Math.max(
      ...profilePoints.map((p) => p.fresnelUpperM),
      params.hTxMeters,
      params.hRxMeters,
      evaluation.earthBulgeMidpointM + evaluation.maxFresnelRadiusM,
      60,
    );
    return dataMax * 1.1; // 10% headroom
  }, [profilePoints, params.hTxMeters, params.hRxMeters, evaluation.earthBulgeMidpointM, evaluation.maxFresnelRadiusM]);

  const scaleX = (distKm: number) => padX + (distKm / params.distanceKm) * plotW;
  const scaleY = (heightM: number) => svgH - padY - (heightM / maxMeters) * plotH;

  const { losPoints, fresnelPolygon, fresnel60Points, bulgeArea } = useMemo(() => {
    const los = profilePoints.map((p) => `${scaleX(p.distKm)},${scaleY(p.losRayM)}`).join(' ');
    const upper = profilePoints.map((p) => `${scaleX(p.distKm)},${scaleY(p.fresnelUpperM)}`).join(' ');
    const lower = profilePoints.slice().reverse().map((p) => `${scaleX(p.distKm)},${scaleY(p.fresnelLowerM)}`).join(' ');
    const f60 = profilePoints.map((p) => `${scaleX(p.distKm)},${scaleY(p.fresnel60LowerM)}`).join(' ');
    const bulge = profilePoints.map((p) => `${scaleX(p.distKm)},${scaleY(p.bulgeM)}`).join(' ');
    return {
      losPoints: los,
      fresnelPolygon: `${upper} ${lower}`,
      fresnel60Points: f60,
      bulgeArea: `M ${scaleX(0)} ${scaleY(0)} ${bulge} L ${scaleX(params.distanceKm)} ${scaleY(0)} Z`,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profilePoints, maxMeters, params.distanceKm]);

  const copyProposalCard = async () => {
    const text = `
========================================
RF LAB LINK FEASIBILITY SUMMARY
========================================
Status: ${evaluation.status} (Fade Margin: ${evaluation.fadeMarginDb} dB)
Operating Frequency: ${params.freqMhz} MHz
Path Distance: ${params.distanceKm} km
----------------------------------------
Transmitter EIRP: ${evaluation.eirpDbm} dBm
Free Space Path Loss (FSPL): ${evaluation.fsplDb} dB
Expected Received Signal (Prx): ${evaluation.rxPowerDbm} dBm
Thermal Noise Floor: ${evaluation.thermalNoiseDbm} dBm
Signal-to-Noise Ratio (SNR): ${evaluation.snrDb} dB
----------------------------------------
1st Fresnel Midpoint Radius: ${evaluation.maxFresnelRadiusM} m
60% Fresnel Clearance Boundary: ${evaluation.fresnel60PercentM} m
Earth Bulge at Midpoint: ${evaluation.earthBulgeMidpointM} m
Combined Radio Horizon: ${evaluation.radioHorizonKm} km
========================================
Audited via Constantine A. Balanis & ITU-R P.530 Formulations
Generated by RF Lab
`;
    if (copyTimer.current) clearTimeout(copyTimer.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(text);
      setCopyState('copied');
    } catch (err) {
      console.error(err);
      setCopyState('error');
    }
    copyTimer.current = setTimeout(() => setCopyState('idle'), 3000);
  };

  const readouts = [
    { label: 'Path Loss (FSPL)', value: `${evaluation.fsplDb} dB`, valueClass: 'text-fg-strong' },
    { label: 'Received Power (Prx)', value: `${evaluation.rxPowerDbm} dBm`, valueClass: 'text-primary-soft' },
    { label: 'Noise Floor (N)', value: `${evaluation.thermalNoiseDbm} dBm`, valueClass: 'text-fg-muted' },
    { label: 'SNR', value: `${evaluation.snrDb} dB`, valueClass: 'text-success-soft' },
    { label: 'Fade Margin', value: `${evaluation.fadeMarginDb} dB`, valueClass: 'text-warning-soft' },
    { label: 'Fresnel R₁ (Midpoint)', value: `${evaluation.maxFresnelRadiusM} m`, valueClass: 'text-primary-soft' },
  ];

  const verdictStyle =
    evaluation.status === 'PASS' ? 'bg-success/15 border-success/50 text-success-soft'
    : evaluation.status === 'MARGINAL' ? 'bg-warning/15 border-warning/50 text-warning-soft'
    : 'bg-danger/15 border-danger/50 text-danger-soft';

  return (
    <div className="bg-surface border border-line rounded-2xl p-6 shadow-xl space-y-6">
      {/* Title & Verdict Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Signal className="w-5 h-5 text-primary-soft" aria-hidden="true" />
            <h3 className="text-xl font-bold text-fg-strong">Link Budget &amp; 60% Fresnel Zone Studio</h3>
          </div>
          <p className="text-xs text-fg-subtle mt-1">
            Free Space Path Loss, thermal noise, 4/3 earth bulge, and clearance boundary audit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 font-bold text-sm tracking-wide shadow-lg ${verdictStyle}`}>
            {evaluation.status === 'PASS' ? <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              : evaluation.status === 'MARGINAL' ? <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              : <XCircle className="w-5 h-5" aria-hidden="true" />}
            <span>LINK VERDICT: {evaluation.status}</span>
            <span className="text-xs font-mono text-fg-muted">({evaluation.fadeMarginDb > 0 ? `+${evaluation.fadeMarginDb}` : evaluation.fadeMarginDb} dB)</span>
          </div>

          <button
            onClick={copyProposalCard}
            className="px-3 py-2.5 min-h-11 rounded-xl bg-surface-2 hover:bg-surface-3 text-fg-muted hover:text-fg-strong border border-line-strong text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Copy className="w-4 h-4 text-primary-soft" aria-hidden="true" />
            <span>{copyState === 'copied' ? 'Copied!' : copyState === 'error' ? 'Copy failed' : 'Copy Summary'}</span>
          </button>
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-fg-subtle">Scenarios:</span>
        {(Object.keys(PRESETS) as Array<keyof typeof PRESETS>).map((key) => (
          <button
            key={key}
            onClick={() => setParams(PRESETS[key].params)}
            className={`px-2.5 py-1.5 min-h-9 rounded-md text-xs font-medium border bg-surface-2 hover:bg-surface-3 cursor-pointer transition-colors ${PRESETS[key].tone}`}
          >
            {PRESETS[key].label}
          </button>
        ))}
      </div>

      {/* Primary SVG Path Profile Chart */}
      <div className="bg-base rounded-xl border border-line p-4 overflow-x-auto">
        <div className="flex items-center justify-between mb-2 text-xs text-fg-subtle gap-4 flex-wrap">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-primary-soft inline-block" />LOS Ray Line</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-2 bg-primary/20 border border-primary/60 inline-block rounded-xs" />1st Fresnel Ellipsoid</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-warning border-b border-dashed inline-block" />60% Clearance Boundary</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-2 bg-success/15 border border-success/40 inline-block rounded-xs" />4/3 Earth Bulge ({evaluation.earthBulgeMidpointM}m)</span>
          </div>
          <span className="text-[11px] font-mono text-fg-subtle">Distance: {params.distanceKm} km</span>
        </div>

        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full h-auto min-w-[560px]"
          role="img"
          aria-label={`Path profile: ${evaluation.status} link over ${params.distanceKm} km. Fade margin ${evaluation.fadeMarginDb} dB, required 60% Fresnel clearance ${evaluation.fresnel60PercentM} m.`}
        >
          {/* Axes */}
          <line x1={padX} y1={svgH - padY} x2={svgW - padX} y2={svgH - padY} stroke="var(--color-surface-3)" strokeWidth="1" />
          <line x1={padX} y1={padY} x2={padX} y2={svgH - padY} stroke="var(--color-surface-3)" strokeWidth="1" />

          {/* Earth Bulge */}
          <path d={bulgeArea} fill="color-mix(in srgb, var(--color-success) 10%, transparent)" stroke="var(--color-success)" strokeWidth="1.5" />

          {/* Fresnel Ellipsoid */}
          <polygon points={fresnelPolygon} fill="color-mix(in srgb, var(--color-primary-soft) 12%, transparent)" stroke="color-mix(in srgb, var(--color-primary-soft) 50%, transparent)" strokeWidth="1" />

          {/* 60% Clearance */}
          <polyline points={fresnel60Points} fill="none" stroke="var(--color-warning)" strokeWidth="1.5" strokeDasharray="4,4" />

          {/* LOS Ray */}
          <polyline points={losPoints} fill="none" stroke="var(--color-primary-soft)" strokeWidth="2" />

          {/* Site A Tower */}
          <line x1={scaleX(0)} y1={scaleY(0)} x2={scaleX(0)} y2={scaleY(params.hTxMeters)} stroke="var(--color-fg-muted)" strokeWidth="3" />
          <circle cx={scaleX(0)} cy={scaleY(params.hTxMeters)} r="4" fill="var(--color-primary-soft)" />
          <text x={scaleX(0)} y={scaleY(params.hTxMeters) - 8} fill="var(--color-fg-strong)" fontSize="11" textAnchor="middle" fontWeight="bold">Site A: {params.hTxMeters}m</text>

          {/* Site B Tower */}
          <line x1={scaleX(params.distanceKm)} y1={scaleY(0)} x2={scaleX(params.distanceKm)} y2={scaleY(params.hRxMeters)} stroke="var(--color-fg-muted)" strokeWidth="3" />
          <circle cx={scaleX(params.distanceKm)} cy={scaleY(params.hRxMeters)} r="4" fill="var(--color-primary-soft)" />
          <text x={scaleX(params.distanceKm)} y={scaleY(params.hRxMeters) - 8} fill="var(--color-fg-strong)" fontSize="11" textAnchor="middle" fontWeight="bold">Site B: {params.hRxMeters}m</text>

          {/* Midpoint Clearance Dimension */}
          <line x1={scaleX(params.distanceKm / 2)} y1={scaleY(evaluation.earthBulgeMidpointM)} x2={scaleX(params.distanceKm / 2)} y2={scaleY((params.hTxMeters + params.hRxMeters) / 2)} stroke="var(--color-fg-subtle)" strokeWidth="1" strokeDasharray="2,2" />
          <text x={scaleX(params.distanceKm / 2) + 6} y={scaleY(evaluation.earthBulgeMidpointM + 5)} fill="var(--color-primary-soft)" fontSize="10">
            Clearance: {((params.hTxMeters + params.hRxMeters) / 2 - evaluation.earthBulgeMidpointM).toFixed(1)}m (Req: {evaluation.fresnel60PercentM}m)
          </text>
        </svg>
      </div>

      {/* Key Calculated Readout Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {readouts.map((r) => <ReadoutCard key={r.label} {...r} />)}
      </div>

      {/* Parameter Control Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-base/60 p-4 rounded-xl border border-line">
        {SLIDERS.map((def) => (
          <RangeControl
            key={def.id}
            def={def}
            value={params[def.field]}
            onChange={(v) => setField(def.field, v, def.mirrorRx)}
          />
        ))}
      </div>
    </div>
  );
};
