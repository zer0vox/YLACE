import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Radio, Sliders, Info } from 'lucide-react';

export const WaveSimulator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const polarCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [numElements, setNumElements] = useState<number>(4);
  const [spacingLambda, setSpacingLambda] = useState<number>(0.50); // d / lambda
  const [phaseShiftDeg, setPhaseShiftDeg] = useState<number>(0);   // Progressive phase shift
  const [speed, setSpeed] = useState<number>(1.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [presetName, setPresetName] = useState<string>('Broadside 4-Element');

  // Animation frame reference
  const animRef = useRef<number | null>(null);
  const timeRef = useRef<number>(0);

  // Apply quick presets
  const applyPreset = (preset: string) => {
    setPresetName(preset);
    if (preset === 'Broadside 4-Element') {
      setNumElements(4);
      setSpacingLambda(0.5);
      setPhaseShiftDeg(0);
    } else if (preset === 'Steered +45° Beam') {
      setNumElements(4);
      setSpacingLambda(0.5);
      setPhaseShiftDeg(-70);
    } else if (preset === 'End-Fire Array (90°)') {
      setNumElements(4);
      setSpacingLambda(0.25);
      setPhaseShiftDeg(-90);
    } else if (preset === 'Grating Lobe Danger (d=1.2λ)') {
      setNumElements(5);
      setSpacingLambda(1.2);
      setPhaseShiftDeg(30);
    } else if (preset === '8-Element High Directivity') {
      setNumElements(8);
      setSpacingLambda(0.5);
      setPhaseShiftDeg(0);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const imgData = ctx.createImageData(W, H);
    const data = imgData.data;

    const lambda = 32; // pixels per wavelength
    const k = (2 * Math.PI) / lambda;

    const render = () => {
      if (isPlaying) {
        timeRef.current += 0.18 * speed;
      }
      const t = timeRef.current;

      const N = numElements;
      const d = spacingLambda * lambda;
      const deltaPhi = (phaseShiftDeg * Math.PI) / 180;

      // Position array along vertical line at x = 70
      const sources: Array<{ x: number; y: number; phase: number }> = [];
      const totalSpan = (N - 1) * d;
      const startY = H / 2 - totalSpan / 2;
      const startX = 65;

      for (let i = 0; i < N; i++) {
        sources.push({
          x: startX,
          y: startY + i * d,
          phase: i * deltaPhi
        });
      }

      // Fast 2x2 grid calculation
      for (let y = 0; y < H; y += 2) {
        for (let x = 0; x < W; x += 2) {
          let field = 0;
          for (let i = 0; i < N; i++) {
            const dx = x - sources[i].x;
            const dy = y - sources[i].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            field += Math.cos(k * dist - t + sources[i].phase) / Math.max(1, Math.sqrt(dist * 0.12));
          }

          // Cool-to-Warm colormap mapping
          const val = Math.sin(field * 0.65);
          const r = Math.max(0, Math.floor(val * 240));
          const b = Math.max(0, Math.floor(-val * 240));
          const g = Math.floor((r + b) * 0.2);

          for (let dy = 0; dy < 2 && y + dy < H; dy++) {
            for (let dx = 0; dx < 2 && x + dx < W; dx++) {
              const p = ((y + dy) * W + (x + dx)) * 4;
              data[p] = r;
              data[p + 1] = g;
              data[p + 2] = b;
              data[p + 3] = 255;
            }
          }
        }
      }
      ctx.putImageData(imgData, 0, 0);

      // Draw wavefront guide lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX, H);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw radiating antenna dots
      sources.forEach((s, idx) => {
        ctx.beginPath();
        ctx.arc(s.x, s.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Label element
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(`A${idx + 1}`, s.x - 22, s.y + 3);
      });

      // Draw Polar Radiation Pattern on the right canvas
      renderPolarPattern();

      animRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [numElements, spacingLambda, phaseShiftDeg, speed, isPlaying]);

  // Polar Pattern Calculation: AF(theta)
  const renderPolarPattern = () => {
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

    // Draw polar grid circles
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1.0].forEach(rFrac => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxRadius * rFrac, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Draw radial angle lines
    for (let a = 0; a < 360; a += 45) {
      const rad = (a * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(rad) * maxRadius, cy + Math.sin(rad) * maxRadius);
      ctx.stroke();
    }

    // Compute Array Factor: AF(theta) = | (1/N) * sin(N * psi / 2) / sin(psi / 2) |
    // where psi = k*d*sin(theta) + beta
    const N = numElements;
    const kd = 2 * Math.PI * spacingLambda;
    const beta = (phaseShiftDeg * Math.PI) / 180;

    ctx.beginPath();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;

    let maxAF = 0;
    let mainLobeAngleDeg = 0;

    for (let deg = 0; deg <= 360; deg += 1) {
      const theta = (deg * Math.PI) / 180;
      // Radiation angle relative to broadside (x-axis in canvas is theta=0)
      const psi = kd * Math.sin(theta) + beta;

      let af = 0;
      if (Math.abs(Math.sin(psi / 2)) < 1e-4) {
        af = 1.0;
      } else {
        af = Math.abs(Math.sin((N * psi) / 2) / (N * Math.sin(psi / 2)));
      }

      if (af > maxAF) {
        maxAF = af;
        mainLobeAngleDeg = deg;
      }

      // Convert to polar point
      const r = af * maxRadius;
      const px = cx + Math.cos(theta) * r;
      const py = cy + Math.sin(theta) * r;

      if (deg === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }

    ctx.closePath();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
    ctx.fill();
    ctx.stroke();

    // Draw center dot
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();

    // Main beam angle readout
    ctx.fillStyle = '#38bdf8';
    ctx.font = '11px system-ui';
    ctx.fillText(`Main Beam: ~${mainLobeAngleDeg}°`, 10, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`Max Directivity: ${(10 * Math.log10(N)).toFixed(1)} dBi`, 10, 32);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-sky-400" />
            <h3 className="text-xl font-bold text-white">Phased Array Wave Interference Simulator</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time 60 FPS 2D electromagnetic wavefield simulation solving $E(x,y,t) = \sum A_i \cos(kr_i - \omega t + \phi_i)$.
          </p>
        </div>

        {/* Play / Speed Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`p-2 rounded-lg border flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-colors ${
              isPlaying
                ? 'bg-slate-800 border-slate-700 text-sky-400 hover:bg-slate-700'
                : 'bg-emerald-950 border-emerald-600 text-emerald-300 hover:bg-emerald-900'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause' : 'Resume'}</span>
          </button>

          <button
            onClick={() => {
              timeRef.current = 0;
              setPhaseShiftDeg(0);
            }}
            title="Reset Phase"
            className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-400">Presets:</span>
        {[
          'Broadside 4-Element',
          'Steered +45° Beam',
          'End-Fire Array (90°)',
          'Grating Lobe Danger (d=1.2λ)',
          '8-Element High Directivity'
        ].map(p => (
          <button
            key={p}
            onClick={() => applyPreset(p)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
              presetName === p
                ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Canvases: 2D Spatial Wavefield + Polar Pattern */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 2D Wavefield */}
        <div className="lg:col-span-2 bg-black rounded-xl border border-slate-800 p-2 flex flex-col items-center relative overflow-hidden">
          <canvas
            ref={canvasRef}
            width={480}
            height={320}
            className="w-full h-auto rounded-lg max-h-[360px] object-contain"
          />
          <div className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] text-slate-400 border-t border-slate-800 mt-2">
            <span>Spatial Interference Grid (480 × 320 px)</span>
            <span className="text-sky-400 font-mono">60 FPS Native Canvas</span>
          </div>
        </div>

        {/* Polar Pattern */}
        <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col items-center justify-between">
          <div className="w-full text-center border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Normalized Array Factor AF(θ)</h4>
            <span className="text-[10px] text-slate-500">Azimuth Plane Directivity</span>
          </div>

          <div className="my-auto py-2">
            <canvas
              ref={polarCanvasRef}
              width={220}
              height={220}
              className="rounded-full bg-slate-900/50 border border-slate-800"
            />
          </div>

          <div className="w-full text-[11px] text-slate-400 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 space-y-1">
            <div className="flex justify-between">
              <span>Elements:</span>
              <strong className="text-white">{numElements} radiators</strong>
            </div>
            <div className="flex justify-between">
              <span>Spacing d/λ:</span>
              <strong className="text-sky-300">{spacingLambda.toFixed(2)}λ</strong>
            </div>
            <div className="flex justify-between">
              <span>Phase Shift:</span>
              <strong className="text-emerald-300">{phaseShiftDeg}°</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Parameter Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
        <div>
          <label className="text-xs font-semibold text-slate-300 flex justify-between mb-1.5">
            <span>Antenna Elements (N)</span>
            <span className="text-sky-400 font-mono">{numElements}</span>
          </label>
          <input
            type="range"
            min={1}
            max={8}
            step={1}
            value={numElements}
            onChange={(e) => {
              setNumElements(parseInt(e.target.value));
              setPresetName('Custom');
            }}
            className="w-full accent-sky-400 cursor-pointer"
          />
          <div className="text-[10px] text-slate-500 mt-1">1 to 8 coherent linear sources</div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 flex justify-between mb-1.5">
            <span>Spacing (d / λ)</span>
            <span className="text-sky-400 font-mono">{spacingLambda.toFixed(2)}λ</span>
          </label>
          <input
            type="range"
            min={0.10}
            max={1.50}
            step={0.05}
            value={spacingLambda}
            onChange={(e) => {
              setSpacingLambda(parseFloat(e.target.value));
              setPresetName('Custom');
            }}
            className="w-full accent-sky-400 cursor-pointer"
          />
          <div className="text-[10px] text-slate-500 mt-1">Grating lobes if d &gt; 1.0λ</div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 flex justify-between mb-1.5">
            <span>Phase Steering (β)</span>
            <span className="text-sky-400 font-mono">{phaseShiftDeg}°</span>
          </label>
          <input
            type="range"
            min={-180}
            max={180}
            step={5}
            value={phaseShiftDeg}
            onChange={(e) => {
              setPhaseShiftDeg(parseInt(e.target.value));
              setPresetName('Custom');
            }}
            className="w-full accent-sky-400 cursor-pointer"
          />
          <div className="text-[10px] text-slate-500 mt-1">Progressive element phase shift</div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-300 flex justify-between mb-1.5">
            <span>Animation Speed</span>
            <span className="text-sky-400 font-mono">{speed.toFixed(1)}x</span>
          </label>
          <input
            type="range"
            min={0.2}
            max={3.0}
            step={0.2}
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full accent-sky-400 cursor-pointer"
          />
          <div className="text-[10px] text-slate-500 mt-1">Wave propagation frequency</div>
        </div>
      </div>
    </div>
  );
};
