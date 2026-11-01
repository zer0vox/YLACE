import pptxgen from 'pptxgenjs';
import { DeckData, SlideData } from '../types/decks';

export async function generatePptxDeck(deck: DeckData): Promise<Blob> {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_16x9'; // 13.33 x 7.5 inches
  pres.title = deck.title;
  pres.subject = deck.description;
  pres.author = 'RF Lab Engineering Team';
  pres.company = 'RF Lab';

  // Common color palette
  const BG_COLOR = '0F172A'; // Slate 900
  const CARD_BG = '1E293B';  // Slate 800
  const TEXT_PRIMARY = 'F8FAFC'; // Slate 50
  const TEXT_SECONDARY = '94A3B8'; // Slate 400
  const ACCENT = (deck.themeColor || '#38bdf8').replace('#', '');
  const ACCENT_LIGHT = '38BDF8'; // Sky 400

  deck.slides.forEach((slideData: SlideData) => {
    const slide = pres.addSlide();
    slide.background = { color: BG_COLOR };

    // 1. Top Ribbon / Category Badge & Title
    slide.addShape(pres.ShapeType.rect, {
      x: 0.8,
      y: 0.5,
      w: 2.2,
      h: 0.32,
      fill: { color: CARD_BG },
      line: { color: ACCENT, width: 1 }
    });

    slide.addText(slideData.category.toUpperCase(), {
      x: 0.85,
      y: 0.52,
      w: 2.1,
      h: 0.28,
      fontSize: 10,
      bold: true,
      color: ACCENT_LIGHT,
      align: 'center',
      valign: 'middle'
    });

    // Slide Number in top right
    slide.addText(`SLIDE ${slideData.slideNumber} OF ${deck.slideCount}`, {
      x: 10.5,
      y: 0.52,
      w: 2.0,
      h: 0.28,
      fontSize: 10,
      color: TEXT_SECONDARY,
      align: 'right'
    });

    // Main Slide Title
    slide.addText(slideData.title, {
      x: 0.8,
      y: 0.95,
      w: 11.7,
      h: 0.7,
      fontSize: 22,
      bold: true,
      color: TEXT_PRIMARY,
      valign: 'top'
    });

    // Subtitle
    if (slideData.subtitle) {
      slide.addText(slideData.subtitle, {
        x: 0.8,
        y: 1.6,
        w: 11.7,
        h: 0.35,
        fontSize: 12,
        color: TEXT_SECONDARY,
        valign: 'top'
      });
    }

    let contentStartY = slideData.subtitle ? 2.1 : 1.8;

    // 2. Render Stat Boxes if present
    if (slideData.stats && slideData.stats.length > 0) {
      const statCount = slideData.stats.length;
      const statW = Math.min(3.6, (11.7 - (statCount - 1) * 0.3) / statCount);

      slideData.stats.forEach((st, idx) => {
        const statX = 0.8 + idx * (statW + 0.3);

        slide.addShape(pres.ShapeType.roundRect, {
          x: statX,
          y: contentStartY,
          w: statW,
          h: 1.15,
          fill: { color: CARD_BG },
          line: { color: ACCENT, width: 1.5 },
          rectRadius: 0.08
        });

        slide.addText(st.value, {
          x: statX + 0.15,
          y: contentStartY + 0.1,
          w: statW - 0.3,
          h: 0.45,
          fontSize: 20,
          bold: true,
          color: ACCENT_LIGHT,
          align: 'left'
        });

        slide.addText(st.label, {
          x: statX + 0.15,
          y: contentStartY + 0.55,
          w: statW - 0.3,
          h: 0.25,
          fontSize: 11,
          bold: true,
          color: TEXT_PRIMARY,
          align: 'left'
        });

        if (st.subtext) {
          slide.addText(st.subtext, {
            x: statX + 0.15,
            y: contentStartY + 0.8,
            w: statW - 0.3,
            h: 0.25,
            fontSize: 9,
            color: TEXT_SECONDARY,
            align: 'left'
          });
        }
      });

      contentStartY += 1.35;
    }

    // 3. Render Cards Grid if present
    if (slideData.cards && slideData.cards.length > 0) {
      const cardCount = slideData.cards.length;
      // 2, 3, or 4 columns
      const cols = cardCount <= 2 ? 2 : cardCount <= 3 ? 3 : 4;
      const cardW = (11.7 - (cols - 1) * 0.25) / cols;
      const cardH = 3.6;

      slideData.cards.forEach((card, idx) => {
        const colIdx = idx % cols;
        const rowIdx = Math.floor(idx / cols);
        const cardX = 0.8 + colIdx * (cardW + 0.25);
        const cardY = contentStartY + rowIdx * (cardH + 0.25);

        slide.addShape(pres.ShapeType.roundRect, {
          x: cardX,
          y: cardY,
          w: cardW,
          h: cardH,
          fill: { color: CARD_BG },
          line: { color: '334155', width: 1 },
          rectRadius: 0.08
        });

        // Card header
        slide.addText(card.title, {
          x: cardX + 0.2,
          y: cardY + 0.18,
          w: cardW - 0.4,
          h: 0.35,
          fontSize: 13,
          bold: true,
          color: TEXT_PRIMARY
        });

        if (card.badge) {
          slide.addShape(pres.ShapeType.roundRect, {
            x: cardX + cardW - 1.3,
            y: cardY + 0.15,
            w: 1.1,
            h: 0.25,
            fill: { color: '0F172A' },
            line: { color: ACCENT, width: 1 },
            rectRadius: 0.05
          });

          slide.addText(card.badge, {
            x: cardX + cardW - 1.3,
            y: cardY + 0.15,
            w: 1.1,
            h: 0.25,
            fontSize: 8,
            bold: true,
            color: ACCENT_LIGHT,
            align: 'center',
            valign: 'middle'
          });
        }

        // Card list items
        const bulletText = card.items.map(item => ({
          text: item + '\n',
          options: { fontSize: 10, color: TEXT_SECONDARY, bullet: true, breakLine: true }
        }));

        slide.addText(bulletText, {
          x: cardX + 0.2,
          y: cardY + 0.55,
          w: cardW - 0.4,
          h: cardH - 0.7,
          valign: 'top'
        });
      });

      // Advance below the rendered card rows so later sections never overlap.
      contentStartY += Math.ceil(cardCount / cols) * (cardH + 0.25);
    }

    // 4. Render Table if present
    if (slideData.table) {
      const rows = [
        slideData.table.headers.map(h => ({
          text: h,
          options: { bold: true, color: 'FFFFFF', fill: { color: ACCENT }, fontSize: 10, align: 'center' as const }
        })),
        ...slideData.table.rows.map((row, rIdx) =>
          row.map(cell => ({
            text: cell,
            options: {
              color: TEXT_PRIMARY,
              fill: { color: rIdx % 2 === 0 ? '1E293B' : '0F172A' },
              fontSize: 9.5,
              align: 'left' as const
            }
          }))
        )
      ];

      slide.addTable(rows, {
        x: 0.8,
        y: contentStartY,
        w: 11.7,
        rowH: 0.35,
        border: { type: 'solid', color: '334155', pt: 1 }
      });

      // Advance below the table (header + rows) so bullets never overlap it.
      contentStartY += (slideData.table.rows.length + 1) * 0.35 + 0.3;
    }

    // 5. Render Bullet Points if present
    if (slideData.bulletPoints && !slideData.cards) {
      const bulletItems = slideData.bulletPoints.map(bp => ({
        text: bp + '\n',
        options: { fontSize: 12, color: TEXT_PRIMARY, bullet: true, breakLine: true }
      }));

      slide.addText(bulletItems, {
        x: 0.8,
        y: contentStartY,
        w: 11.7,
        h: 2.8,
        valign: 'top'
      });
    }

    // 6. Render Callout if present
    if (slideData.callout) {
      slide.addShape(pres.ShapeType.roundRect, {
        x: 0.8,
        y: 6.3,
        w: 11.7,
        h: 0.65,
        fill: { color: '1E293B' },
        line: { color: ACCENT_LIGHT, width: 1.5 },
        rectRadius: 0.05
      });

      slide.addText(slideData.callout.text, {
        x: 1.0,
        y: 6.35,
        w: 11.3,
        h: 0.55,
        fontSize: 10.5,
        italic: true,
        color: ACCENT_LIGHT,
        valign: 'middle'
      });
    }

    // 7. Add Speaker Notes to Slide
    if (slideData.speakerNotes) {
      slide.addNotes(slideData.speakerNotes);
    }
  });

  // Generate blob for client download
  const blob = await pres.write({ outputType: 'blob' }) as Blob;
  return blob;
}

// `downloadBlob` now lives in ./download (dependency-free) so importing it does
// not drag pptxgenjs into a consumer's bundle. Re-exported here for callers that
// already pull in this module's PPTX generator.
export { downloadBlob } from './download';
