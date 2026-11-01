import { DECKS } from '../data/decksData';

export function generateStandaloneHtml(): string {
  // Escape "<" so no slide string (e.g. "</script>" or "<!--") can break out of
  // the inline <script> block. "<" parses back to "<" via JSON.parse.
  const serializedDecks = JSON.stringify(DECKS).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>RF Lab: Interactive Decks & Demonstrations (Offline Edition)</title>
  <style>
    :root {
      --bg: #0b1120;
      --card-bg: #1e293b;
      --card-border: #334155;
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --accent: #38bdf8;
      --accent-hover: #0284c7;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text-main);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
    }
    /* Top Header Bar */
    header {
      background: #0f172a;
      border-bottom: 1px solid #1e293b;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      z-index: 10;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 1.15rem;
      color: var(--accent);
    }
    .brand-badge {
      font-size: 0.7rem;
      background: rgba(56, 189, 248, 0.15);
      border: 1px solid var(--accent);
      color: var(--accent);
      padding: 2px 8px;
      border-radius: 9999px;
    }
    .deck-tabs {
      display: flex;
      gap: 8px;
      background: #090e1a;
      padding: 4px;
      border-radius: 8px;
      border: 1px solid #1e293b;
    }
    .deck-tab {
      background: transparent;
      border: none;
      color: var(--text-muted);
      padding: 6px 14px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.85rem;
      font-weight: 500;
      transition: all 0.2s;
    }
    .deck-tab.active {
      background: var(--card-bg);
      color: var(--text-main);
      box-shadow: 0 1px 3px rgba(0,0,0,0.3);
    }
    .header-actions {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    button.btn-ctrl {
      background: #1e293b;
      color: var(--text-main);
      border: 1px solid #334155;
      padding: 6px 12px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.82rem;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    button.btn-ctrl:hover {
      background: #334155;
    }
    /* Accessibility: visible keyboard focus + 44px touch targets. */
    .deck-tab, button.btn-ctrl { min-height: 44px; }
    .deck-tab:focus-visible, button.btn-ctrl:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }

    /* Main Presentation Viewport */
    main {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .slide-viewport {
      width: 100%;
      max-width: 1100px;
      aspect-ratio: 16 / 9;
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 12px;
      box-shadow: 0 20px 40px -15px rgba(0,0,0,0.6);
      display: flex;
      flex-direction: column;
      padding: 32px 40px;
      position: relative;
      overflow: hidden;
    }

    /* Slide Header */
    .slide-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
    }
    .slide-category {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--accent);
      background: rgba(56, 189, 248, 0.1);
      border: 1px solid rgba(56, 189, 248, 0.3);
      padding: 3px 10px;
      border-radius: 6px;
      display: inline-block;
      margin-bottom: 6px;
    }
    .slide-number {
      font-size: 0.8rem;
      color: var(--text-muted);
      font-weight: 600;
    }
    .slide-title {
      font-size: 1.55rem;
      font-weight: 700;
      color: #fff;
      line-height: 1.25;
    }
    .slide-subtitle {
      font-size: 0.95rem;
      color: var(--text-muted);
      margin-top: 4px;
    }

    /* Slide Body Content */
    .slide-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 18px;
    }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 14px;
    }
    .stat-card {
      background: var(--card-bg);
      border: 1px solid var(--accent);
      border-radius: 8px;
      padding: 14px 18px;
    }
    .stat-val {
      font-size: 1.6rem;
      font-weight: 800;
      color: var(--accent);
    }
    .stat-lbl {
      font-size: 0.85rem;
      font-weight: 600;
      color: #fff;
      margin-top: 2px;
    }
    .stat-sub {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: 2px;
    }

    /* Cards Grid */
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 14px;
    }
    .content-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 8px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .content-card h4 {
      font-size: 0.95rem;
      font-weight: 700;
      color: #fff;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .card-badge {
      font-size: 0.7rem;
      background: #0f172a;
      border: 1px solid var(--accent);
      color: var(--accent);
      padding: 2px 6px;
      border-radius: 4px;
    }
    .content-card ul {
      list-style-type: disc;
      padding-left: 18px;
      font-size: 0.82rem;
      color: var(--text-muted);
      line-height: 1.45;
    }

    /* Table */
    .slide-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.82rem;
      border: 1px solid var(--card-border);
      border-radius: 6px;
      overflow: hidden;
    }
    .slide-table th {
      background: #0284c7;
      color: #fff;
      padding: 8px 12px;
      text-align: left;
    }
    .slide-table td {
      padding: 8px 12px;
      border-bottom: 1px solid var(--card-border);
      color: #e2e8f0;
    }
    .slide-table tr:nth-child(even) td {
      background: rgba(255,255,255,0.02);
    }

    /* Callout */
    .callout-box {
      background: rgba(56, 189, 248, 0.08);
      border-left: 3px solid var(--accent);
      padding: 10px 16px;
      font-size: 0.85rem;
      font-style: italic;
      color: #bae6fd;
      border-radius: 0 6px 6px 0;
    }

    /* Bottom Nav Bar */
    .controls-bar {
      margin-top: 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      max-width: 1100px;
    }
    .nav-buttons {
      display: flex;
      gap: 10px;
    }
    .notes-box {
      width: 100%;
      max-width: 1100px;
      margin-top: 12px;
      background: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 8px;
      padding: 12px 18px;
      font-size: 0.85rem;
      color: #cbd5e1;
      line-height: 1.5;
    }
    .notes-title {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--accent);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 4px;
    }

    /* Phased Array Simulator Widget on Slide */
    .widget-container {
      display: flex;
      gap: 16px;
      align-items: center;
      background: #090e1a;
      padding: 12px;
      border-radius: 8px;
      border: 1px solid #1e293b;
    }
    canvas#widgetCanvas {
      background: #000;
      border-radius: 6px;
      border: 1px solid #334155;
    }
  </style>
</head>
<body>

  <header>
    <div class="brand">
      <span>📡 RF Lab</span>
      <span class="brand-badge">OFFLINE EDITION</span>
    </div>

    <div class="deck-tabs" id="deckTabs">
      <!-- Injected via JS -->
    </div>

    <div class="header-actions">
      <button class="btn-ctrl" onclick="toggleSpeakerNotes()">🎙️ Notes</button>
      <button class="btn-ctrl" onclick="toggleFullScreen()">⛶ Fullscreen (F)</button>
    </div>
  </header>

  <main>
    <div class="slide-viewport" id="slideViewport">
      <!-- Injected via renderSlide() -->
    </div>

    <div class="controls-bar">
      <div style="font-size: 0.85rem; color: var(--text-muted);">
        Use <kbd style="background:#1e293b; padding:2px 6px; border-radius:4px;">←</kbd>
        <kbd style="background:#1e293b; padding:2px 6px; border-radius:4px;">→</kbd> or
        <kbd style="background:#1e293b; padding:2px 6px; border-radius:4px;">Space</kbd> to navigate
      </div>

      <div class="nav-buttons">
        <button class="btn-ctrl" onclick="prevSlide()">◀ Previous</button>
        <button class="btn-ctrl" onclick="nextSlide()" style="background:#0284c7; border-color:#38bdf8;">Next ▶</button>
      </div>
    </div>

    <div class="notes-box" id="notesBox">
      <div class="notes-title">Speaker Script & Presenter Talking Points:</div>
      <div id="notesText"></div>
    </div>
  </main>

  <script>
    const DECKS = ${serializedDecks};
    let currentDeckIndex = 0;
    let currentSlideIndex = 0;
    let animId = null;

    function init() {
      renderTabs();
      loadSlide(0, 0);
      setupKeyboard();
    }

    function renderTabs() {
      const container = document.getElementById('deckTabs');
      container.innerHTML = DECKS.map((d, idx) => \`
        <button class="deck-tab \${idx === currentDeckIndex ? 'active' : ''}" onclick="switchDeck(\${idx})">
          \${d.shortTitle}
        </button>
      \`).join('');
    }

    function switchDeck(idx) {
      currentDeckIndex = idx;
      currentSlideIndex = 0;
      renderTabs();
      loadSlide(currentDeckIndex, 0);
    }

    function prevSlide() {
      if (currentSlideIndex > 0) {
        loadSlide(currentDeckIndex, currentSlideIndex - 1);
      }
    }

    function nextSlide() {
      const deck = DECKS[currentDeckIndex];
      if (currentSlideIndex < deck.slides.length - 1) {
        loadSlide(currentDeckIndex, currentSlideIndex + 1);
      }
    }

    function loadSlide(deckIdx, slideIdx) {
      if (animId) cancelAnimationFrame(animId);
      currentSlideIndex = slideIdx;
      const deck = DECKS[deckIdx];
      const slide = deck.slides[slideIdx];
      const viewport = document.getElementById('slideViewport');

      let statsHtml = '';
      if (slide.stats && slide.stats.length) {
        statsHtml = \`
          <div class="stats-grid">
            \${slide.stats.map(st => \`
              <div class="stat-card">
                <div class="stat-val">\${st.value}</div>
                <div class="stat-lbl">\${st.label}</div>
                \${st.subtext ? \`<div class="stat-sub">\${st.subtext}</div>\` : ''}
              </div>
            \`).join('')}
          </div>
        \`;
      }

      let cardsHtml = '';
      if (slide.cards && slide.cards.length) {
        cardsHtml = \`
          <div class="cards-grid">
            \${slide.cards.map(c => \`
              <div class="content-card">
                <h4>
                  <span>\${c.title}</span>
                  \${c.badge ? \`<span class="card-badge">\${c.badge}</span>\` : ''}
                </h4>
                <ul>
                  \${c.items.map(it => \`<li>\${it}</li>\`).join('')}
                </ul>
              </div>
            \`).join('')}
          </div>
        \`;
      }

      let tableHtml = '';
      if (slide.table) {
        tableHtml = \`
          <table class="slide-table">
            <thead>
              <tr>\${slide.table.headers.map(h => \`<th>\${h}</th>\`).join('')}</tr>
            </thead>
            <tbody>
              \${slide.table.rows.map(r => \`
                <tr>\${r.map(cell => \`<td>\${cell}</td>\`).join('')}</tr>
              \`).join('')}
            </tbody>
          </table>
        \`;
      }

      let bulletsHtml = '';
      if (slide.bulletPoints && !slide.cards) {
        bulletsHtml = \`
          <ul style="padding-left: 24px; color: #cbd5e1; font-size: 0.95rem; line-height: 1.7;">
            \${slide.bulletPoints.map(bp => \`<li>\${bp}</li>\`).join('')}
          </ul>
        \`;
      }

      let calloutHtml = '';
      if (slide.callout) {
        calloutHtml = \`<div class="callout-box">\${slide.callout.text}</div>\`;
      }

      let widgetHtml = '';
      if (slide.interactiveWidget === 'phased-array') {
        widgetHtml = \`
          <div class="widget-container">
            <canvas id="widgetCanvas" width="280" height="200"></canvas>
            <div style="font-size: 0.8rem; color: #94a3b8; display:flex; flex-direction:column; gap:6px;">
              <strong style="color:var(--accent);">Live Beam Steering (4 Elements)</strong>
              <span>Spacing: 0.50λ | Phase Shift: Sweeping ±60°</span>
              <span>Notice constructive wavefront rotation in real time.</span>
            </div>
          </div>
        \`;
      }

      viewport.innerHTML = \`
        <div class="slide-header">
          <div>
            <span class="slide-category">\${slide.category}</span>
            <h2 class="slide-title">\${slide.title}</h2>
            \${slide.subtitle ? \`<p class="slide-subtitle">\${slide.subtitle}</p>\` : ''}
          </div>
          <div class="slide-number">\${slide.slideNumber} / \${deck.slideCount}</div>
        </div>

        <div class="slide-body">
          \${statsHtml}
          \${cardsHtml}
          \${tableHtml}
          \${bulletsHtml}
          \${widgetHtml}
          \${calloutHtml}
        </div>
      \`;

      document.getElementById('notesText').innerText = slide.speakerNotes || 'No specific notes for this slide.';

      if (slide.interactiveWidget === 'phased-array') {
        startPhasedArraySimulation();
      }
    }

    function startPhasedArraySimulation() {
      const cvs = document.getElementById('widgetCanvas');
      if (!cvs) return;
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const ctx = cvs.getContext('2d');
      const W = cvs.width, H = cvs.height;
      const imgData = ctx.createImageData(W, H);
      let t = 0;
      const lambda = 25;
      const k = (2 * Math.PI) / lambda;
      const N = 4;
      const d = 0.5 * lambda;

      function render() {
        t += 0.2;
        const steer = Math.sin(t * 0.2) * 0.7; // sweeping phase
        const sources = [];
        const startY = H / 2 - ((N - 1) * d) / 2;
        for (let i = 0; i < N; i++) {
          sources.push({ x: 35, y: startY + i * d, phase: i * steer });
        }

        const data = imgData.data;
        for (let y = 0; y < H; y += 2) {
          for (let x = 0; x < W; x += 2) {
            let field = 0;
            for (let i = 0; i < N; i++) {
              const dx = x - sources[i].x;
              const dy = y - sources[i].y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              field += Math.cos(k * dist - t + sources[i].phase) / Math.max(1, Math.sqrt(dist * 0.08));
            }
            const val = Math.sin(field * 0.7);
            const r = Math.max(0, Math.floor(val * 240));
            const b = Math.max(0, Math.floor(-val * 240));
            for (let dy = 0; dy < 2 && y + dy < H; dy++) {
              for (let dx = 0; dx < 2 && x + dx < W; dx++) {
                const p = ((y + dy) * W + (x + dx)) * 4;
                data[p] = r;
                data[p + 1] = Math.floor((r + b) * 0.15);
                data[p + 2] = b;
                data[p + 3] = 255;
              }
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);

        ctx.fillStyle = '#38bdf8';
        sources.forEach(s => {
          ctx.beginPath();
          ctx.arc(s.x, s.y, 3, 0, Math.PI * 2);
          ctx.fill();
        });

        // Honor reduced-motion: draw a single static frame instead of animating.
        if (!reduceMotion) animId = requestAnimationFrame(render);
      }
      render();
    }

    function setupKeyboard() {
      window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
          e.preventDefault();
          nextSlide();
        } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
          e.preventDefault();
          prevSlide();
        } else if (e.key.toLowerCase() === 'f') {
          toggleFullScreen();
        }
      });
    }

    function toggleFullScreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }

    function toggleSpeakerNotes() {
      const box = document.getElementById('notesBox');
      box.style.display = box.style.display === 'none' ? 'block' : 'none';
    }

    window.onload = init;
  </script>
</body>
</html>`;
}
