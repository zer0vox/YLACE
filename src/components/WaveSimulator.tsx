import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { Play, Pause, RotateCcw, Radio } from 'lucide-react';

// ---- Physics / rendering constants (named for auditability) --------------------
const PX_PER_WAVELENGTH = 32;   // pixels per wavelength on the 2D field
const TIME_STEP = 0.18;         // phase advance per 60fps-frame at 1× speed
const ATTENUATION = 0.12;       // 1/r falloff scaling
const COLOR_SCALE = 0.65;       // field → colormap compression
const COLOR_MAX = 240;          // peak channel value
const SOURCE_X = 65;            // x of the radiator column (px)
const SINGULARITY_EPS = 1e-4;   // sin(ψ/2) ≈ 0 guard

// Canvas colors mirror the design tokens (canvas cannot consume CSS vars directly).
const CANVAS = {
  wavefront: 'rgba(56, 189, 248, 0.25)',
  source: '#38bdf8',
  sourceLabel: '#94a3b8',
  grid: '#334155',
  pattern: '#38bdf8',
  patternFill: 'rgba(56, 189, 248, 0.15)',
  center: '#f8fafc',
  accent: '#fbbf24',
  muted: '#94a3b8',
  fontMono: '10px ui-monospace, "SF Mono", Consolas, monospace',
  fontLabel: '11px ui-sans-serif, system-ui, sans-serif',
};

const PRESETS: Record<string, { N: number; d: number; phase: number }> = {
  'Broadside 4-Element': { N: 4, d: 0.5, phase: 0 },
  'Steered Beam': { N: 4, d: 0.5, phase: -70 },
  'End-Fire Array': { N: 4, d: 0.25, phase: -90 },
  'Grating Lobe Danger (d=1.2λ)': { N: 5, d: 1.2, phase: 30 },
  '8-Element High Directivity': { N: 8, d: 0.5, phase: 0 },
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const WaveSimulator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const polarCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [numElements, setNumElements] = useState<number>(4);
  const [spacingLambda, setSpacingLambda] = useState<number>(0.5);
  const [phaseShiftDeg, setPhaseShiftDeg] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotion());
  const [presetName, setPresetName] = useState<string>('Broadside 4-Element');

  const animRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const imgDataRef = useRef<ImageData | null>(null);
  // Live geometry for the long-lived rAF loop (avoids tearing it down per slider drag).
  const paramsRef = useRef({ N: 4, d: 0.5, beta: 0, speed: 1 });

  useEffect(() => {
    paramsRef.current = { N: numElements, d: spacingLambda, beta: phaseShiftDeg, speed };
  }, [numElements, spacingLambda, phaseShiftDeg, speed]);

  // Physically-meaningful steering angle from broadside (NaN ⇒ endfire/grating).
  const steering = useMemo(() => {
    const kd = 2 * Math.PI * spacingLambda;
    const arg = kd === 0 ? 0 : -((phaseShiftDeg * Math.PI) / 180) / kd;
    return Math.abs(arg) <= 1 ? (Math.asin(arg) * 180) / Math.PI : NaN;
  }, [spacingLambda, phaseShiftDeg]);

  const steeringLabel = Number.isNaN(steering) ? 'end-fire / grating region' : `${steering.toFixed(0)}° from broadside`;
  const fieldSummary = `Phased-array wavefield: ${numElements} coherent elements, ${spacingLambda.toFixed(2)} λ spacing, ${phaseShiftDeg}° progressive phase, main beam ${steeringLabel}.`;

  const applyPreset = (name: string) => {
    const p = PRESETS[name];
    if (!p) return;
    setPresetName(name);
    setNumElements(p.N);
    setSpacingLambda(p.d);
    setPhaseShiftDeg(p.phase);
  };

  // ---- 2D wavefield renderer (reads refs; safe to call from the rAF loop) -------
  const renderField = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    const imgData = imgDataRef.current;
    if (!canvas || !ctx || !imgData) return;

    const W = canvas.width;
    const H = canvas.height;
    const data = imgData.data;
    const { N, d: dLambda, beta } = paramsRef.current;
    const lambda = PX_PER_WAVELENGTH;
    const k = (2 * Math.PI) / lambda;
    const d = dLambda * lambda;
    const deltaPhi = (beta * Math.PI) / 180;
    const t = timeRef.current;

    const totalSpan = (N - 1) * d;
    const startY = H / 2 - totalSpan / 2;
    const sources: Array<{ x: number; y: number; phase: number }> = [];
    for (let i = 0; i < N; i++) {
      sources.push({ x: SOURCE_X, y: startY + i * d, phase: i * deltaPhi });
    }

    for (let y = 0; y < H; y += 2) {
      for (let x = 0; x < W; x += 2) {
        let field = 0;
        for (let i = 0; i < N; i++) {
          const dx = x - sources[i].x;
          const dy = y - sources[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          field += Math.cos(k * dist - t + sources[i].phase) / Math.max(1, Math.sqrt(dist * ATTENUATION));
        }
        const val = Math.sin(field * COLOR_SCALE);
        const r = Math.max(0, Math.floor(val * COLOR_MAX));
        const b = Math.max(0, Math.floor(-val * COLOR_MAX));
        const g = Math.floor((r + b) * 0.2);
        for (let oy = 0; oy < 2 && y + oy < H; oy++) {
          for (let ox = 0; ox < 2 && x + ox < W; ox++) {
            const p = ((y + oy) * W + (x + ox)) * 4;
            data[p] = r; data[p + 1] = g; data[p + 2] = b; data[p + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);

    ctx.strokeStyle = CANVAS.wavefront;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(SOURCE_X, 0);
    ctx.lineTo(SOURCE_X, H);
    ctx.stroke();
    ctx.setLineDash([]);

    sources.forEach((s, idx) => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = CANVAS.source;
      ctx.shadowColor = CANVAS.source;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = CANVAS.sourceLabel;
      ctx.font = CANVAS.fontMono;
      ctx.fillText(`A${idx + 1}`, s.x - 22, s.y + 3);
    });
  }, []);

  // ---- Polar array-factor renderer (time-invariant → its own effect) -----------
  const renderPolar = useCallback(() => {
    const cvs = polarCanvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    if (!ctx) return;

    const W = cvs.width;
    const H = cvs.height;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2;
    const cy = H / 2;
    const maxRadius = Math.min(W, H) / 2 - 20;

    ctx.strokeStyle = CANVAS.grid;
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1.0].forEach((rFrac) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxRadius * rFrac, 0, Math.PI * 2);
      ctx.stroke();
    });
    for (let a = 0; a < 360; a += 45) {
      const rad = (a * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(rad) * maxRadius, cy + Math.sin(rad) * maxRadius);
      ctx.stroke();
    }

    const N = numElements;
    const kd = 2 * Math.PI * spacingLambda;
    const beta = (phaseShiftDeg * Math.PI) / 180;

    ctx.beginPath();
    ctx.strokeStyle = CANVAS.pattern;
    ctx.lineWidth = 2.5;
    for (let deg = 0; deg <= 360; deg += 1) {
      const theta = (deg * Math.PI) / 180;
      const psi = kd * Math.sin(theta) + beta;
      let af: number;
      if (Math.abs(Math.sin(psi / 2)) < SINGULARITY_EPS) {
        af = 1.0;
      } else {
        af = Math.abs(Math.sin((N * psi) / 2) / (N * Math.sin(psi / 2)));
      }
      const r = af * maxRadius;
      const px = cx + Math.cos(theta) * r;
      const py = cy + Math.sin(theta) * r;
      if (deg === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = CANVAS.patternFill;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = CANVAS.center;
    ctx.fill();

    ctx.fillStyle = CANVAS.accent;
    ctx.font = CANVAS.fontLabel;
    ctx.fillText(Number.isNaN(steering) ? 'Beam: end-fire/grating' : `Steering: ${steering.toFixed(0)}° (broadside)`, 10, 16);
    ctx.fillStyle = CANVAS.muted;
    ctx.fillText(`Max Directivity: ${(10 * Math.log10(N)).toFixed(1)} dBi`, 10, 32);
  }, [numElements, spacingLambda, phaseShiftDeg, steering]);

  // Init canvas context + ImageData once.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctxRef.current = ctx;
    imgDataRef.current = ctx.createImageData(canvas.width, canvas.height);
    renderField();
  }, [renderField]);

  // rAF loop: active only while playing (paused ⇒ one static frame, no CPU burn).
  useEffect(() => {
    if (!isPlaying) {
      renderField();
      return;
    }
    let last = performance.now();
    const loop = (ts: number) => {
      const frames = (ts - last) / (1000 / 60);
      last = ts;
      timeRef.current += TIME_STEP * paramsRef.current.speed * frames;
      renderField();
      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [isPlaying, renderField]);

  // Redraw the static field when geometry changes while paused.
  useEffect(() => {
    if (!isPlaying) renderField();
  }, [numElements, spacingLambda, phaseShiftDeg, isPlaying, renderField]);

  // Polar pattern redraws only when its inputs change.
  useEffect(() => { renderPolar(); }, [renderPolar]);

  // Honor a late switch to reduced-motion.
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = () => { if (mq.matches) setIsPlaying(false); };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const resetPhase = () => {
    timeRef.current = 0;
    setPhaseShiftDeg(0);
    setPresetName('Custom');
  };

  return (
    <div className="bg-surface border border-line rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-primary-soft" aria-hidden="true" />
            <h3 className="text-xl font-bold text-fg-strong">Phased Array Wave Interference Simulator</h3>
          </div>
          <p className="text-xs text-fg-subtle mt-1">
            Real-time 2D electromagnetic wavefield solving{' '}
            <span className="font-mono text-fg-muted">E(x,y,t) = Σ Aᵢ·cos(k·rᵢ − ωt + φᵢ)</span>.
          </p>
        </div>

        {/* Play / Reset Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsPlaying((p) => !p)}
            aria-pressed={isPlaying}
            className={`px-3 py-2 min-h-11 rounded-lg border flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-colors ${
              isPlaying
                ? 'bg-surface-2 border-line-strong text-primary-soft hover:bg-surface-3'
                : 'bg-success/15 border-success/60 text-success-soft hover:bg-success/25'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
            <span>{isPlaying ? 'Pause' : 'Resume'}</span>
          </button>

          <button
            onClick={resetPhase}
            aria-label="Reset phase and animation"
            title="Reset phase"
            className="p-2.5 min-h-11 min-w-11 rounded-lg bg-surface-2 border border-line-strong text-fg-subtle hover:text-fg-strong cursor-pointer transition-colors flex items-center justify-center"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-fg-subtle">Presets:</span>
        {Object.keys(PRESETS).map((p) => (
          <button
            key={p}
            onClick={() => applyPreset(p)}
            aria-pressed={presetName === p}
            className={`px-2.5 py-1.5 min-h-9 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
              presetName === p
                ? 'bg-primary/20 border-primary text-primary-soft'
                : 'bg-surface-2 border-line-strong text-fg-subtle hover:text-fg-strong hover:bg-surface-3'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Canvases: 2D Spatial Wavefield + Polar Pattern */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 2D Wavefield */}
        <div className="lg:col-span-2 bg-black rounded-xl border border-line p-2 flex flex-col items-center relative overflow-hidden">
          <canvas
            ref={canvasRef}
            width={480}
            height={320}
            role="img"
            aria-label={fieldSummary}
            className="w-full h-auto rounded-lg max-h-[360px] object-contain"
          />
          <div className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] text-fg-subtle border-t border-line mt-2">
            <span>Spatial Interference Grid (480 × 320 px)</span>
            <span className="text-primary-soft font-mono">{isPlaying ? 'Animating' : 'Paused'}</span>
          </div>
        </div>

        {/* Polar Pattern */}
        <div className="bg-base rounded-xl border border-line p-4 flex flex-col items-center justify-between">
          <div className="w-full text-center border-b border-line pb-2">
            <h4 className="text-xs font-bold text-fg-muted uppercase tracking-wider">Normalized Array Factor AF(θ)</h4>
            <span className="text-[10px] text-fg-subtle">Azimuth Plane Directivity</span>
          </div>

          <div className="my-auto py-2">
            <canvas
              ref={polarCanvasRef}
              width={220}
              height={220}
              role="img"
              aria-label={`Array factor polar plot. ${fieldSummary}`}
              className="rounded-full bg-surface/50 border border-line"
            />
          </div>

          <dl className="w-full text-[11px] text-fg-subtle bg-surface/80 p-2.5 rounded-lg border border-line space-y-1">
            <div className="flex justify-between">
              <dt>Elements:</dt>
              <dd className="text-fg-strong font-semibold font-mono">{numElements} radiators</dd>
            </div>
            <div className="flex justify-between">
              <dt>Spacing d/λ:</dt>
              <dd className="text-primary-soft font-semibold font-mono">{spacingLambda.toFixed(2)}λ</dd>
            </div>
            <div className="flex justify-between">
              <dt>Phase Shift:</dt>
              <dd className="text-success-soft font-semibold font-mono">{phaseShiftDeg}°</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Interactive Parameter Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-base/60 p-4 rounded-xl border border-line">
        <div>
          <label htmlFor="ws-elements" className="text-xs font-semibold text-fg-muted flex justify-between mb-1.5">
            <span>Antenna Elements (N)</span>
            <span className="text-primary-soft font-mono">{numElements}</span>
          </label>
          <input
            id="ws-elements"
            type="range"
            min={1} max={8} step={1}
            value={numElements}
            aria-valuetext={`${numElements} elements`}
            onChange={(e) => { setNumElements(parseInt(e.target.value)); setPresetName('Custom'); }}
            className="w-full cursor-pointer"
          />
          <div className="text-[10px] text-fg-faint mt-1">1 to 8 coherent linear sources</div>
        </div>

        <div>
          <label htmlFor="ws-spacing" className="text-xs font-semibold text-fg-muted flex justify-between mb-1.5">
            <span>Spacing (d / λ)</span>
            <span className="text-primary-soft font-mono">{spacingLambda.toFixed(2)}λ</span>
          </label>
          <input
            id="ws-spacing"
            type="range"
            min={0.1} max={1.5} step={0.05}
            value={spacingLambda}
            aria-valuetext={`${spacingLambda.toFixed(2)} lambda`}
            onChange={(e) => { setSpacingLambda(parseFloat(e.target.value)); setPresetName('Custom'); }}
            className="w-full cursor-pointer"
          />
          <div className="text-[10px] text-fg-faint mt-1">Grating lobes if d &gt; 1.0λ</div>
        </div>

        <div>
          <label htmlFor="ws-phase" className="text-xs font-semibold text-fg-muted flex justify-between mb-1.5">
            <span>Phase Steering (β)</span>
            <span className="text-primary-soft font-mono">{phaseShiftDeg}°</span>
          </label>
          <input
            id="ws-phase"
            type="range"
            min={-180} max={180} step={5}
            value={phaseShiftDeg}
            aria-valuetext={`${phaseShiftDeg} degrees`}
            onChange={(e) => { setPhaseShiftDeg(parseInt(e.target.value)); setPresetName('Custom'); }}
            className="w-full cursor-pointer"
          />
          <div className="text-[10px] text-fg-faint mt-1">Progressive element phase shift</div>
        </div>

        <div>
          <label htmlFor="ws-speed" className="text-xs font-semibold text-fg-muted flex justify-between mb-1.5">
            <span>Animation Speed</span>
            <span className="text-primary-soft font-mono">{speed.toFixed(1)}x</span>
          </label>
          <input
            id="ws-speed"
            type="range"
            min={0.2} max={3.0} step={0.2}
            value={speed}
            aria-valuetext={`${speed.toFixed(1)} times`}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full cursor-pointer"
          />
          <div className="text-[10px] text-fg-faint mt-1">Wave propagation frequency</div>
        </div>
      </div>
    </div>
  );
};
