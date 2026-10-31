import JSZip from 'jszip';
import { DECKS } from '../data/decksData';
import { generatePptxDeck } from './pptxGenerator';
import { generateStandaloneHtml } from './standaloneHtmlGenerator';

export async function generateAllDecksZip(onProgress?: (msg: string) => void): Promise<Blob> {
  const zip = new JSZip();

  // 1. Generate PPTX decks
  for (let i = 0; i < DECKS.length; i++) {
    const deck = DECKS[i];
    if (onProgress) onProgress(`Generating ${deck.shortTitle} PowerPoint (.pptx)...`);
    const pptxBlob = await generatePptxDeck(deck);
    zip.file(deck.filename, pptxBlob);
  }

  // 2. Standalone HTML presentation
  if (onProgress) onProgress('Compiling Standalone Offline HTML Deck...');
  const htmlContent = generateStandaloneHtml();
  zip.file('RF_Lab_Interactive_Decks.html', htmlContent);

  // 3. Complete Markdown representation
  if (onProgress) onProgress('Generating Markdown slides & speaker notes...');
  let mdContent = `# RF Lab Presentation Decks & Engineering Documentation\n\n`;
  DECKS.forEach(deck => {
    mdContent += `\n---\n\n# ${deck.title}\n**Audience:** ${deck.audience}\n\n`;
    deck.slides.forEach(slide => {
      mdContent += `\n## Slide ${slide.slideNumber}: ${slide.title}\n`;
      if (slide.subtitle) mdContent += `*${slide.subtitle}*\n\n`;
      if (slide.stats) {
        mdContent += `### Key Metrics\n`;
        slide.stats.forEach(st => mdContent += `- **${st.label}:** ${st.value} (${st.subtext || ''})\n`);
        mdContent += `\n`;
      }
      if (slide.bulletPoints) {
        slide.bulletPoints.forEach(bp => mdContent += `- ${bp}\n`);
        mdContent += `\n`;
      }
      if (slide.cards) {
        slide.cards.forEach(c => {
          mdContent += `### ${c.title} [${c.badge || ''}]\n`;
          c.items.forEach(it => mdContent += `- ${it}\n`);
          mdContent += `\n`;
        });
      }
      if (slide.table) {
        mdContent += `| ${slide.table.headers.join(' | ')} |\n`;
        mdContent += `| ${slide.table.headers.map(() => '---').join(' | ')} |\n`;
        slide.table.rows.forEach(r => mdContent += `| ${r.join(' | ')} |\n`);
        mdContent += `\n`;
      }
      if (slide.callout) {
        mdContent += `> **Note:** ${slide.callout.text}\n\n`;
      }
      mdContent += `**Speaker Notes:**\n> "${slide.speakerNotes}"\n\n`;
    });
  });
  zip.file('RF_Lab_Decks_Markdown.md', mdContent);

  // 4. Sample Link Budget Preset JSON
  const samplePreset = {
    appName: "RF Lab",
    version: "1.0.0",
    designName: "Metro-Core 14.2km Backhaul Verification",
    linkParams: {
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
    antennaDesign: {
      type: "Yagi-Uda",
      freqMhz: 2400,
      elementCount: 5
    }
  };
  zip.file('sample_rf_lab_design_preset.json', JSON.stringify(samplePreset, null, 2));

  // 5. Readme Guide
  const readme = `# RF Lab Presentation Package
Created: October 2026
Author: RF Lab Systems Engineering Team

## Contents of this bundle:
1. RF_Lab_Stakeholder_Architecture_Deck.pptx (10 Slides - Business Case & 'Normal Stack' Architecture)
2. RF_Lab_Customer_Presales_Feasibility_Deck.pptx (8 Slides - 14.2km Link Feasibility Briefing)
3. RF_Lab_Training_Workshop_Deck.pptx (10 Slides - Waves, Phased Arrays, Fresnel & Antenna Studio)
4. RF_Lab_Interactive_Decks.html (Self-contained offline presentation runner with keyboard controls and live 60 FPS canvas simulation)
5. RF_Lab_Decks_Markdown.md (Full slide outlines, formulas, and speaker transcripts)
6. sample_rf_lab_design_preset.json (Importable design file for RF Lab)
7. Features Three.js 3D Antenna CAD models with PBR materials, orbit controls, and volumetric 3D radiation lobes.

## How to Present the Offline HTML Deck:
Double-click \`RF_Lab_Interactive_Decks.html\` in any browser (Chrome, Edge, Safari, Firefox).
- Press Space or Right Arrow for Next Slide
- Press Left Arrow for Previous Slide
- Press 'F' for Fullscreen Mode
- Toggle Speaker Notes on/off
`;
  zip.file('README.md', readme);

  if (onProgress) onProgress('Finalizing ZIP archive compression...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  return zipBlob;
}
