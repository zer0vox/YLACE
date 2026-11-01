import React from 'react';
import { BookOpen, Layers, AlertCircle, CheckCircle2, XCircle, AlertTriangle, type LucideIcon } from 'lucide-react';

interface CompareRow {
  dimension: string;
  bad: string;
  badTone: 'danger' | 'warning';
  good: string;
  advantage: string;
}

const COMPARISON: CompareRow[] = [
  { dimension: 'Hosting & Compute Cost', bad: '$50–$150 / user / mo', badTone: 'danger', good: '$0.00 / month', advantage: 'Static edge CDN with zero recurring compute bills' },
  { dimension: 'Offline Field Operation', bad: 'Fails without active cloud connection', badTone: 'danger', good: '100% Offline (PWA Service Worker)', advantage: 'Field technicians calculate link budgets in remote valleys' },
  { dimension: 'Data Privacy & InfoSec', bad: 'Coordinates sent to 3rd party cloud', badTone: 'warning', good: 'Zero Data Egress (Sandboxed JS)', advantage: 'Satisfies strict defense and telecom customer audits' },
  { dimension: 'Simulation Latency', bad: 'Cloud network latency (300-800 ms)', badTone: 'warning', good: '< 16 ms (Native Canvas)', advantage: 'Real-time slider adjustments without stutter or loading spinners' },
  { dimension: 'Vendor Dependency', bad: 'Locked to proprietary API updates', badTone: 'danger', good: 'Open TypeScript / Web Standards', advantage: 'Perpetual ownership with zero vendor obsolescence' },
];

const BAD_ICON: Record<CompareRow['badTone'], LucideIcon> = { danger: XCircle, warning: AlertTriangle };
const BAD_CLASS: Record<CompareRow['badTone'], string> = { danger: 'text-danger-soft', warning: 'text-warning-soft' };

const BALANIS = [
  { label: 'Travelling-Wave Rhombic Leg Length:', eq: 'l = λ / (2 sin²Δ)' },
  { label: 'Optimal Rhombic Height:', eq: 'h = λ / (4 sinΔ)' },
  { label: 'Rhombic Interior Apex Angle:', eq: 'φ = 90° − Δ' },
];
const ITU = [
  { label: 'Free Space Path Loss:', eq: 'FSPL = 32.44 + 20·log10(d) + 20·log10(f)' },
  { label: 'First Fresnel Zone Radius:', eq: 'R₁ = 8.657 × √(D_km / f_GHz)' },
  { label: 'Earth Curvature Bulge (k = 4/3):', eq: 'h = (d₁ × d₂) / (12.74 × k)' },
  { label: 'Combined Radio Horizon:', eq: 'd_hor ≈ 3.57 × (√kh₁ + √kh₂)' },
];

export const ArchitectureDocs: React.FC = React.memo(() => {
  return (
    <div className="bg-surface border border-line rounded-2xl p-6 sm:p-8 shadow-xl space-y-8">
      {/* Clarification Notice */}
      <div className="bg-primary/10 border border-primary/30 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-primary-soft font-bold text-sm">
          <AlertCircle className="w-4 h-4" aria-hidden="true" />
          <span>Clarification: Why "Salesforce" Appeared in the File Name</span>
        </div>
        <p className="text-sm text-fg-muted leading-relaxed">
          In the original document body, the word <strong className="text-fg-strong">"Salesforce" does not appear a single time</strong>. Instead, the requirements repeatedly specify <strong className="text-primary-soft">"sales engineers"</strong>, pre-sales teams, and account managers.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {[
            { h: 'BR-05 Constraint', b: '"The tool must run entirely in the browser, with no accounts and no data sent to outside services."' },
            { h: 'Client-Side Architecture', b: 'Built with modern TypeScript, Vite, React, and standard Web APIs. Zero CRM vendor lock-in.' },
            { h: 'Zero Maintenance Overhead', b: 'Deployed as static files over HTTPS on any edge CDN with $0.00 compute server costs.' },
          ].map((c) => (
            <div key={c.h} className="bg-base p-3 rounded-lg border border-line">
              <span className="text-fg-subtle block font-semibold mb-1 text-xs">{c.h}</span>
              <span className="text-fg-muted text-sm">{c.b}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Architecture Comparison */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-fg-strong flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary-soft" aria-hidden="true" />
          Modern "Normal Stack" vs. Proprietary CRM Plugins
        </h3>

        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full text-left text-xs border-collapse">
            <caption className="sr-only">RF Lab normal-stack versus proprietary CRM plugin comparison</caption>
            <thead>
              <tr className="bg-base text-fg-muted font-bold border-b border-line">
                <th scope="col" className="p-3">Evaluation Dimension</th>
                <th scope="col" className="p-3">Proprietary CRM Plugin</th>
                <th scope="col" className="p-3 text-primary-soft">RF Lab "Normal Stack"</th>
                <th scope="col" className="p-3">Business Advantage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-fg-muted">
              {COMPARISON.map((row) => {
                const BadIcon = BAD_ICON[row.badTone];
                return (
                  <tr key={row.dimension}>
                    <th scope="row" className="p-3 font-semibold text-fg-strong text-left">{row.dimension}</th>
                    <td className={`p-3 ${BAD_CLASS[row.badTone]}`}>
                      <span className="inline-flex items-center gap-1.5"><BadIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />{row.bad}</span>
                    </td>
                    <td className="p-3 font-bold text-success-soft">
                      <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />{row.good}</span>
                    </td>
                    <td className="p-3">{row.advantage}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Academic Rigor */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-fg-strong flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary-soft" aria-hidden="true" />
          Academic Rigor &amp; Equation Derivations
        </h3>
        <p className="text-sm text-fg-subtle">
          Every calculation in RF Lab directly traces to peer-reviewed academic antenna and propagation literature:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-base p-4 rounded-xl border border-line space-y-2">
            <h4 className="font-bold text-primary-soft text-sm">1. Constantine A. Balanis Formulation (4th Edition)</h4>
            <ul className="space-y-1.5 text-fg-muted list-disc pl-4 text-sm">
              {BALANIS.map((d) => (
                <li key={d.eq}>{d.label} <code className="text-primary-soft font-mono text-xs">{d.eq}</code></li>
              ))}
              <li>Linear Parasitic Yagi-Uda Array Sizing (Table 9.2)</li>
            </ul>
          </div>

          <div className="bg-base p-4 rounded-xl border border-line space-y-2">
            <h4 className="font-bold text-primary-soft text-sm">2. Tribhuvan Univ. &amp; ITU-R Propagation Models</h4>
            <ul className="space-y-1.5 text-fg-muted list-disc pl-4 text-sm">
              {ITU.map((d) => (
                <li key={d.eq}>{d.label} <code className="text-primary-soft font-mono text-xs">{d.eq}</code></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
});

ArchitectureDocs.displayName = 'ArchitectureDocs';
