import React from 'react';
import { ShieldCheck, BookOpen, Layers, CheckCircle2, AlertCircle, FileCode } from 'lucide-react';

export const ArchitectureDocs: React.FC = () => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-8">
      {/* Clarification Notice */}
      <div className="bg-sky-950/40 border border-sky-500/30 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>Clarification: Why "Salesforce" Appeared in the File Name</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          In the original document body, the word <strong className="text-white">"Salesforce" does not appear a single time</strong>. Instead, the requirements repeatedly specify <strong className="text-sky-300">"sales engineers"</strong>, pre-sales teams, and account managers.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2">
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <span className="text-slate-400 block font-semibold mb-1">BR-05 Constraint</span>
            <span className="text-slate-200">"The tool must run entirely in the browser, with no accounts and no data sent to outside services."</span>
          </div>
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <span className="text-slate-400 block font-semibold mb-1">Client-Side Architecture</span>
            <span className="text-slate-200">Built with modern TypeScript, Vite, React, and standard Web APIs. Zero CRM vendor lock-in.</span>
          </div>
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
            <span className="text-slate-400 block font-semibold mb-1">Zero Maintenance Overhead</span>
            <span className="text-slate-200">Deployed as static files over HTTPS on any edge CDN with $0.00 compute server costs.</span>
          </div>
        </div>
      </div>

      {/* Modern 'Normal Stack' Architecture Breakdown */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-sky-400" />
          Modern "Normal Stack" vs. Proprietary CRM Plugins
        </h3>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-300 font-bold border-b border-slate-800">
                <th className="p-3">Evaluation Dimension</th>
                <th className="p-3">Proprietary CRM Plugin</th>
                <th className="p-3 text-sky-400">RF Lab "Normal Stack"</th>
                <th className="p-3">Business Advantage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              <tr>
                <td className="p-3 font-semibold text-white">Hosting & Compute Cost</td>
                <td className="p-3 text-rose-400">$50–$150 / user / mo</td>
                <td className="p-3 font-bold text-emerald-400">$0.00 / month</td>
                <td className="p-3">Static edge CDN with zero recurring compute bills</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-white">Offline Field Operation</td>
                <td className="p-3 text-rose-400">Fails without active cloud connection</td>
                <td className="p-3 font-bold text-emerald-400">100% Offline (PWA Service Worker)</td>
                <td className="p-3">Field technicians calculate link budgets in remote valleys</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-white">Data Privacy & InfoSec</td>
                <td className="p-3 text-amber-400">Coordinates sent to 3rd party cloud</td>
                <td className="p-3 font-bold text-emerald-400">Zero Data Egress (Sandboxed JS)</td>
                <td className="p-3">Satisfies strict defense and telecom customer audits</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-white">Simulation Latency</td>
                <td className="p-3 text-amber-400">Cloud network latency (300-800 ms)</td>
                <td className="p-3 font-bold text-emerald-400">&lt; 16 ms (60 FPS Native Canvas)</td>
                <td className="p-3">Real-time slider adjustments without stutter or loading spinners</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-white">Vendor Dependency</td>
                <td className="p-3 text-rose-400">Locked to proprietary API updates</td>
                <td className="p-3 font-bold text-emerald-400">Open TypeScript / Web Standards</td>
                <td className="p-3">Perpetual ownership with zero vendor obsolescence</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Academic Mathematical Integrity */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-sky-400" />
          Academic Rigor & Equation Derivations
        </h3>
        <p className="text-xs text-slate-400">
          Every calculation in RF Lab directly traces to peer-reviewed academic antenna and propagation literature:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <h4 className="font-bold text-sky-300">1. Constantine A. Balanis Formulation (4th Edition)</h4>
            <ul className="space-y-1.5 text-slate-300 list-disc pl-4">
              <li>Travelling-Wave Rhombic Leg Length: <code className="text-sky-400">l = λ / (2 sin²Δ)</code></li>
              <li>Optimal Rhombic Height: <code className="text-sky-400">h = λ / (4 sinΔ)</code></li>
              <li>Rhombic Interior Apex Angle: <code className="text-sky-400">φ = 90° - Δ</code></li>
              <li>Linear Parasitic Yagi-Uda Array Sizing (Table 9.2)</li>
            </ul>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <h4 className="font-bold text-sky-300">2. Tribhuvan Univ. & ITU-R Propagation Models</h4>
            <ul className="space-y-1.5 text-slate-300 list-disc pl-4">
              <li>Free Space Path Loss: <code className="text-sky-400">FSPL = 32.44 + 20 log10(d) + 20 log10(f)</code></li>
              <li>First Fresnel Zone Radius: <code className="text-sky-400">R₁ = 8.657 × √(D_km / f_GHz)</code></li>
              <li>Earth Curvature Bulge (k = 4/3): <code className="text-sky-400">h = (d₁ × d₂) / (12.74 × k)</code></li>
              <li>Combined Radio Horizon: <code className="text-sky-400">d_hor ≈ 3.57 × (√kh₁ + √kh₂)</code></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
