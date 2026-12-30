import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const assetsOutDir = path.join(__dirname, 'assets');
const tempHtmlDir = path.join(repoRoot, 'scratch', 'store-render-html');

fs.mkdirSync(assetsOutDir, { recursive: true });
fs.mkdirSync(tempHtmlDir, { recursive: true });

function findBrowser() {
  const candidates = [
    process.env.STORE_RENDER_BROWSER,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('Could not find Microsoft Edge or Google Chrome for offline headless rendering.');
}

function readDataUri(relPath, mime = 'image/png') {
  const full = path.join(repoRoot, relPath);
  const buf = fs.readFileSync(full);
  return `data:${mime};base64,${buf.toString('base64')}`;
}

const iconTransparentUri = readDataUri('assets/brand/format-relay-mark-transparent.png');
const iconSquareUri = readDataUri('assets/brand/format-relay-app-icon-1024.png');

const PALETTE = {
  canvas: '#F4EEE0',
  surface: '#FAF8EC',
  card: '#FFFFFF',
  border: '#E5DDCF',
  ink: '#1A1915',
  muted: '#7C7267',
  accent: '#EA4122',
  accentStrong: '#D43516',
  accentSoft: 'rgba(234, 65, 34, 0.14)',
  accentFaint: 'rgba(234, 65, 34, 0.08)',
  success: '#0F7A5A',
  successSoft: 'rgba(15, 122, 90, 0.12)',
};

const sharedCss = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%;
    height: 100%;
    overflow: hidden;
    font-family: "Segoe UI", "Noto Sans", system-ui, -apple-system, sans-serif;
    background: ${PALETTE.canvas};
    color: ${PALETTE.ink};
    -webkit-font-smoothing: antialiased;
  }
  .slide-root {
    position: relative;
    width: 1920px;
    height: 1080px;
    background:
      radial-gradient(960px 640px at 82% 24%, rgba(234, 65, 34, 0.08), transparent 72%),
      radial-gradient(840px 580px at 14% 12%, rgba(255, 255, 255, 0.65), transparent 70%),
      linear-gradient(180deg, ${PALETTE.canvas} 0%, #EFE6D3 100%);
    overflow: hidden;
  }
  /* Strictly keep all critical titles, callouts, and UI frames inside top two-thirds (y <= 720px). */
  .safe-stage {
    position: absolute;
    top: 48px;
    left: 72px;
    right: 72px;
    height: 672px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .bottom-band {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 336px;
    background: linear-gradient(180deg, rgba(244, 238, 224, 0) 0%, rgba(235, 225, 205, 0.55) 100%);
    border-top: 1px solid rgba(229, 221, 207, 0.45);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 72px;
  }
  .brand-lockup {
    display: inline-flex;
    align-items: center;
    gap: 12px;
  }
  .brand-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    border-radius: 999px;
    background: ${PALETTE.surface};
    border: 1.5px solid ${PALETTE.border};
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: ${PALETTE.accent};
    text-transform: uppercase;
  }
  .slide-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24px;
  }
  .slide-title {
    font-size: 46px;
    font-weight: 800;
    line-height: 1.08;
    letter-spacing: -0.02em;
    color: ${PALETTE.ink};
  }
  .slide-sub {
    margin-top: 8px;
    font-size: 20px;
    font-weight: 500;
    line-height: 1.35;
    color: ${PALETTE.muted};
  }
  .app-shell {
    flex: 1;
    min-height: 0;
    background: ${PALETTE.canvas};
    border: 1.5px solid ${PALETTE.border};
    border-radius: 22px;
    box-shadow: 0 24px 60px rgba(26, 25, 21, 0.11), 0 4px 16px rgba(26, 25, 21, 0.06);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .app-topbar {
    background: ${PALETTE.surface};
    border-bottom: 1px solid ${PALETTE.border};
    padding: 12px 22px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .app-id {
    display: flex;
    align-items: center;
    gap: 11px;
    flex-shrink: 0;
  }
  .app-id img {
    width: 30px;
    height: 30px;
    border-radius: 6px;
  }
  .app-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    font-weight: 800;
    color: ${PALETTE.ink};
  }
  .ver-pill {
    font-size: 11px;
    font-weight: 800;
    background: ${PALETTE.accent};
    color: #FFFFFF;
    padding: 2px 7px;
    border-radius: 5px;
  }
  .studio-sub {
    font-size: 11px;
    font-weight: 700;
    color: ${PALETTE.accent};
  }
  .nav-pills {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: nowrap;
  }
  .nav-pill {
    padding: 6px 11px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 600;
    color: ${PALETTE.muted};
    white-space: nowrap;
  }
  .nav-pill.active {
    background: ${PALETTE.accentSoft};
    color: ${PALETTE.accentStrong};
    font-weight: 700;
  }
  .studio-btn {
    border: 1.5px solid ${PALETTE.accent};
    background: ${PALETTE.surface};
    color: ${PALETTE.accent};
    font-size: 12px;
    font-weight: 700;
    padding: 6px 12px;
    border-radius: 8px;
    white-space: nowrap;
  }
  .app-body {
    flex: 1;
    min-height: 0;
    padding: 22px 28px;
    overflow: hidden;
  }
  .card {
    background: ${PALETTE.card};
    border: 1.5px solid ${PALETTE.border};
    border-radius: 16px;
    box-shadow: 0 2px 8px rgba(26, 25, 21, 0.04);
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
  }
  .pill.accent {
    background: ${PALETTE.accent};
    color: #FFFFFF;
  }
  .pill.soft {
    background: ${PALETTE.accentSoft};
    color: ${PALETTE.accentStrong};
  }
  .pill.surface {
    background: ${PALETTE.surface};
    border: 1px solid ${PALETTE.border};
    color: ${PALETTE.ink};
  }
  .pill.success {
    background: ${PALETTE.successSoft};
    color: ${PALETTE.success};
  }
  .muted { color: ${PALETTE.muted}; }
`;

function renderWheelSvg({
  size = 330,
  slices = ['PNG', 'JPG 85%', 'WEBP', 'PDF', 'Half size', 'Crop', 'Pixelate', 'AVIF'],
  activeIndex = 3,
  centerTitle = '3 x Photo.jpg',
  centerSub = 'Drop -> PDF',
}) {
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size * 0.46;
  const rInner = size * 0.21;
  const n = slices.length;
  const gapRad = 0.045;
  const paths = [];

  for (let i = 0; i < n; i++) {
    const start = (i * 2 * Math.PI) / n - Math.PI / 2 + gapRad / 2;
    const end = ((i + 1) * 2 * Math.PI) / n - Math.PI / 2 - gapRad / 2;
    const mid = (start + end) / 2;
    const x1 = cx + rOuter * Math.cos(start);
    const y1 = cy + rOuter * Math.sin(start);
    const x2 = cx + rOuter * Math.cos(end);
    const y2 = cy + rOuter * Math.sin(end);
    const x3 = cx + rInner * Math.cos(end);
    const y3 = cy + rInner * Math.sin(end);
    const x4 = cx + rInner * Math.cos(start);
    const y4 = cy + rInner * Math.sin(start);
    const active = i === activeIndex;
    const fill = active ? PALETTE.accent : PALETTE.card;
    const stroke = active ? PALETTE.accentStrong : PALETTE.border;
    const textColor = active ? '#FFFFFF' : PALETTE.ink;
    const lx = cx + ((rOuter + rInner) / 2) * Math.cos(mid);
    const ly = cy + ((rOuter + rInner) / 2) * Math.sin(mid);

    paths.push(`
      <path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 0 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z"
            fill="${fill}" stroke="${stroke}" stroke-width="2" />
      <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle"
            font-family="Segoe UI, sans-serif" font-size="13" font-weight="700" fill="${textColor}">${slices[i]}</text>
    `);
  }

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="filter: drop-shadow(0 18px 34px rgba(26,25,21,0.18));">
      ${paths.join('\n')}
      <circle cx="${cx}" cy="${cy}" r="${rInner - 4}" fill="${PALETTE.surface}" stroke="${PALETTE.border}" stroke-width="2" />
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="13.5" font-weight="800" fill="${PALETTE.ink}">${centerTitle}</text>
      <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11.5" font-weight="700" fill="${PALETTE.accent}">${centerSub}</text>
    </svg>
  `;
}

function appTopBar(activeTab = 'Home') {
  const tabs = ['Home', 'Format Wheel', 'Presets', 'Watch Folders', 'Shortcuts', 'Fields', 'Engines', 'General', 'Ergonomics', 'About'];
  return `
    <div class="app-topbar">
      <div class="app-id">
        <img src="${iconSquareUri}" alt="Format Relay" />
        <div>
          <div class="app-title-row">
            <span>Format Relay</span>
            <span class="ver-pill">v2.0.0</span>
          </div>
          <div class="studio-sub">CODE &amp; CHAOS &middot; Every file. Ready for what's next.</div>
        </div>
      </div>
      <div class="nav-pills">
        ${tabs.map((t) => `<span class="nav-pill ${t === activeTab ? 'active' : ''}">${t}</span>`).join('')}
      </div>
      <div class="studio-btn">CODE &amp; CHAOS</div>
    </div>
  `;
}

function wrapStorySlide({ title, subtitle, eyebrow, bodyHtml, footerNote = 'CODE & CHAOS | Warm Cream & Flame | 100% Offline Desktop Suite' }) {
  return `<!DOCTYPE html>
  <html lang="en">
  <head><meta charset="utf-8" /><style>${sharedCss}</style></head>
  <body>
    <div class="slide-root">
      <div class="safe-stage">
        <div class="slide-header">
          <div>
            <div class="brand-badge">${eyebrow}</div>
            <h1 class="slide-title" style="margin-top: 10px;">${title}</h1>
            <p class="slide-sub">${subtitle}</p>
          </div>
          <div class="brand-lockup" style="padding: 10px 16px; background: ${PALETTE.surface}; border: 1.5px solid ${PALETTE.border}; border-radius: 14px;">
            <img src="${iconTransparentUri}" style="width: 38px; height: 38px;" />
            <div>
              <div style="font-size: 16px; font-weight: 800; color: ${PALETTE.ink};">Format Relay</div>
              <div style="font-size: 12px; font-weight: 700; color: ${PALETTE.accent};">Windows 10 &amp; 11 (x64)</div>
            </div>
          </div>
        </div>
        ${bodyHtml}
      </div>
      <div class="bottom-band">
        <div style="display:flex; align-items:center; gap: 14px;">
          <span style="width: 10px; height: 10px; border-radius: 99px; background: ${PALETTE.accent}; display:inline-block;"></span>
          <span style="font-size: 15px; font-weight: 700; color: ${PALETTE.muted};">${footerNote}</span>
        </div>
        <span style="font-size: 14px; font-weight: 700; color: ${PALETTE.muted};">https://codeandchaos.dpdns.org/</span>
      </div>
    </div>
  </body>
  </html>`;
}

// 1. Store Logo 300x300
function htmlStoreLogo() {
  return `<!DOCTYPE html>
  <html><head><meta charset="utf-8" /><style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      width: 300px; height: 300px; overflow: hidden;
      background: ${PALETTE.canvas};
      display: flex; align-items: center; justify-content: center;
      position: relative;
    }
    .accent-bar {
      position: absolute; bottom: 0; left: 0; right: 0; height: 8px;
      background: ${PALETTE.accent};
    }
  </style></head>
  <body>
    <img src="${iconTransparentUri}" style="width: 224px; height: 224px; object-fit: contain;" />
    <div class="accent-bar"></div>
  </body></html>`;
}

// 2. Hero Banner 1920x1080 (title-free so it complies with Microsoft Store 16:9 Super Hero Art rules)
function htmlHeroBanner() {
  return `<!DOCTYPE html>
  <html><head><meta charset="utf-8" /><style>${sharedCss}</style></head>
  <body>
    <div class="slide-root">
      <div class="safe-stage" style="top: 64px; height: 640px;">
        <div style="display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 40px; align-items: center; height: 100%;">
          <div style="display: flex; flex-direction: column; gap: 20px;">
            <div style="display: flex; align-items: center; gap: 14px;">
              <img src="${iconSquareUri}" style="width: 68px; height: 68px; border-radius: 16px; border: 1.5px solid ${PALETTE.border};" />
              <div>
                <div class="brand-badge">CODE &amp; CHAOS &middot; Version 2.0</div>
                <div style="font-size: 15px; font-weight: 700; color: ${PALETTE.muted}; margin-top: 6px;">Every file. Ready for what's next.</div>
              </div>
            </div>
            <h1 style="font-size: 54px; font-weight: 800; line-height: 1.06; letter-spacing: -0.025em; color: ${PALETTE.ink};">
              Instant Local-First File Conversion
            </h1>
            <p style="font-size: 22px; line-height: 1.42; color: ${PALETTE.muted}; max-width: 780px;">
              Convert directly at your cursor. Hold Shift and drag on the radial Format Wheel for images, PDFs, Office docs, audio, video, 3D, and CAD.
            </p>
            <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px;">
              <span class="pill accent">Cursor Format Wheel</span>
              <span class="pill surface">Watch Folders</span>
              <span class="pill surface">Built-In Crop &amp; PDF Editors</span>
              <span class="pill success">100% Offline &amp; Free Forever</span>
            </div>
          </div>
          <div class="card" style="padding: 26px; background: ${PALETTE.surface}; display: flex; flex-direction: column; align-items: center; gap: 14px;">
            <div style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 14px; font-weight: 800; color: ${PALETTE.ink};">Shift + Drag in Explorer</span>
              <span class="pill soft" style="font-size: 12px;">Tab to Flip Face</span>
            </div>
            ${renderWheelSvg({ size: 355 })}
            <div style="display: flex; gap: 8px; width: 100%; justify-content: center;">
              <span class="pill surface" style="font-size: 12px;">Images &amp; RAW</span>
              <span class="pill surface" style="font-size: 12px;">PDF &amp; OCR</span>
              <span class="pill surface" style="font-size: 12px;">Video &amp; Audio</span>
              <span class="pill surface" style="font-size: 12px;">CAD &amp; 3D</span>
            </div>
          </div>
        </div>
      </div>
      <div class="bottom-band">
        <span style="font-size: 16px; font-weight: 700; color: ${PALETTE.muted};">Windows 10 &amp; 11 (x64) &middot; Zero Telemetry &middot; Zero Cloud Uploads</span>
        <span style="font-size: 15px; font-weight: 700; color: ${PALETTE.accent};">we build stuff. | codeandchaos.dpdns.org</span>
      </div>
    </div>
  </body></html>`;
}

// Slide 01: Hero Reveal
function htmlSlide01() {
  return wrapStorySlide({
    eyebrow: '01 / Instant Cursor Workflow',
    title: 'Convert Any File Where You Work',
    subtitle: 'Hold Shift and drag from File Explorer, your desktop, or a browser directly onto the radial Format Wheel.',
    bodyHtml: `
      <div class="app-shell">
        ${appTopBar('Home')}
        <div class="app-body" style="display: grid; grid-template-columns: 1.18fr 0.82fr; gap: 22px; align-items: stretch;">
          <div style="display: flex; flex-direction: column; gap: 14px;">
            <div style="border: 2px dashed rgba(234, 65, 34, 0.35); background: ${PALETTE.accentFaint}; border-radius: 18px; padding: 26px 20px; text-align: center;">
              <div style="width: 48px; height: 48px; border-radius: 99px; background: ${PALETTE.accentSoft}; margin: 0 auto 10px; display: flex; align-items: center; justify-content: center; color: ${PALETTE.accentStrong}; font-size: 22px; font-weight: 800;">+</div>
              <div style="font-size: 18px; font-weight: 800; color: ${PALETTE.ink};">Drop files here</div>
              <div style="font-size: 13.5px; color: ${PALETTE.muted}; margin-top: 4px;">Or hold Shift while dragging files in Explorer. The Format Wheel opens at your cursor.</div>
            </div>
            <div style="font-size: 15px; font-weight: 800; color: ${PALETTE.ink};">Recent conversions</div>
            <div class="card" style="padding: 12px 16px; display: flex; align-items: center; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <span class="pill soft" style="border-radius: 10px; padding: 8px 10px; font-size: 12px;">PDF</span>
                <div>
                  <div style="font-size: 14px; font-weight: 700;">Quarter_Report.docx &rarr; Quarter_Report.pdf</div>
                  <div style="font-size: 12px; color: ${PALETTE.muted};">Saved beside original &middot; Just now</div>
                </div>
              </div>
              <div style="display: flex; gap: 8px;">
                <span class="pill surface" style="font-size: 12px;">Open file</span>
                <span class="pill surface" style="font-size: 12px;">Open folder</span>
                <span class="pill surface" style="font-size: 12px;">Undo</span>
              </div>
            </div>
            <div class="card" style="padding: 12px 16px; display: flex; align-items: center; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 12px;">
                <span class="pill soft" style="border-radius: 10px; padding: 8px 10px; font-size: 12px;">WEBP</span>
                <div>
                  <div style="font-size: 14px; font-weight: 700;">Hero_Shots (4 files) &rarr; WEBP 85%</div>
                  <div style="font-size: 12px; color: ${PALETTE.muted};">4 of 4 completed offline &middot; 2m ago</div>
                </div>
              </div>
              <span class="pill success" style="font-size: 12px;">Verified Done</span>
            </div>
          </div>
          <div class="card" style="background: ${PALETTE.surface}; padding: 18px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
            <div style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 14px; font-weight: 800;">Live Format Wheel HUD</span>
              <span class="pill accent" style="font-size: 11.5px;">&lt; 0.2s Trigger</span>
            </div>
            ${renderWheelSvg({ size: 280 })}
            <div style="font-size: 12.5px; color: ${PALETTE.muted}; text-align: center;">
              Flick onto any slice and release to convert immediately. Drop in center to cancel.
            </div>
          </div>
        </div>
      </div>
    `,
  });
}

// Slide 02: Signature Feature (Format Wheel Editor + Format Fields)
function htmlSlide02() {
  return wrapStorySlide({
    eyebrow: '02 / Format Wheel & Format Fields',
    title: 'Customize Front & Back Wheel Faces and Specialist Fields',
    subtitle: 'Arrange formats or preset groups on every profile, press Tab to flip faces, and toggle specialist categories on or off.',
    bodyHtml: `
      <div class="app-shell">
        ${appTopBar('Format Wheel')}
        <div class="app-body" style="display: grid; grid-template-columns: 220px 1fr 310px; gap: 18px; align-items: stretch;">
          <div class="card" style="padding: 14px; display: flex; flex-direction: column; gap: 8px;">
            <div style="font-size: 12px; font-weight: 700; color: ${PALETTE.muted}; text-transform: uppercase;">Profiles</div>
            ${['Images', 'PDF', 'Documents', 'Spreadsheets', 'Video', 'Audio', 'Mixed files'].map((p, idx) => `
              <div style="padding: 8px 12px; border-radius: 10px; font-size: 13px; font-weight: 700; display: flex; justify-content: space-between; ${idx === 0 ? `background:${PALETTE.accentSoft}; color:${PALETTE.accentStrong};` : `background:${PALETTE.surface}; color:${PALETTE.ink};`}">
                <span>${p}</span><span style="opacity:0.7;">${idx === 0 ? '8' : idx === 1 ? '6' : '5'}</span>
              </div>
            `).join('')}
          </div>
          <div class="card" style="padding: 16px; display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
            <div style="display: inline-flex; padding: 3px; border-radius: 999px; background: ${PALETTE.surface}; border: 1px solid ${PALETTE.border}; gap: 4px;">
              <span class="pill accent" style="font-size: 12px; padding: 5px 14px;">Front (8)</span>
              <span style="padding: 5px 14px; font-size: 12px; font-weight: 700; color: ${PALETTE.muted};">Back (6) &middot; Tab</span>
            </div>
            ${renderWheelSvg({ size: 256, slices: ['PNG', 'WEBP', 'AVIF', 'ICO', 'Crop', 'Pixelate', 'PDF', 'Half size'], activeIndex: 2, centerTitle: 'Images', centerSub: 'Drag to reorder' })}
            <div style="width: 100%; display: flex; gap: 8px; justify-content: center; flex-wrap: wrap;">
              <span class="pill surface" style="font-size: 12px;">PNG</span>
              <span class="pill surface" style="font-size: 12px;">JPG</span>
              <span class="pill surface" style="font-size: 12px;">HEIC</span>
              <span class="pill surface" style="font-size: 12px;">RAW</span>
              <span class="pill soft" style="font-size: 12px;">+ New Preset</span>
            </div>
          </div>
          <div class="card" style="padding: 16px; display: flex; flex-direction: column; justify-content: space-between; background: ${PALETTE.surface};">
            <div>
              <div style="font-size: 14px; font-weight: 800;">Available Presets &amp; Fields</div>
              <div style="font-size: 12px; color: ${PALETTE.muted}; margin-top: 3px;">Keep menus focused by hiding specialist formats until needed.</div>
              <div style="display: flex; flex-wrap: wrap; gap: 7px; margin-top: 12px;">
                ${['Compress image', 'Trace to SVG', 'Live Photo', 'Long image', 'Instagram 1080px', 'Discord < 10 MB', 'Group: Social'].map((c) => `
                  <span class="pill surface" style="font-size: 12px;">${c}</span>
                `).join('')}
              </div>
            </div>
            <div style="border-top: 1px solid ${PALETTE.border}; padding-top: 12px;">
              <div style="font-size: 12px; font-weight: 800; color: ${PALETTE.ink}; margin-bottom: 8px;">Format Fields Active</div>
              <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                <span class="pill success" style="font-size: 11.5px;">Design &amp; print: ON</span>
                <span class="pill success" style="font-size: 11.5px;">Developer: ON</span>
                <span class="pill soft" style="font-size: 11.5px;">CAD / 3D: Optional</span>
                <span class="pill soft" style="font-size: 11.5px;">Maps &amp; Fonts: Optional</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `,
  });
}

// Slide 03: Workflow Controls (Watch Folders + Built-In Editors)
function htmlSlide03() {
  return wrapStorySlide({
    eyebrow: '03 / Automation & Built-In Workspaces',
    title: 'Watch Folders, Rename Rules & Built-In Editors',
    subtitle: 'Convert files dropped into watched folders automatically, plus crop, redact, merge PDFs, and trim video clips locally.',
    bodyHtml: `
      <div class="app-shell">
        ${appTopBar('Watch Folders')}
        <div class="app-body" style="display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 20px; align-items: stretch;">
          <div class="card" style="padding: 20px; display: flex; flex-direction: column; gap: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <span class="pill success" style="font-size: 12px;">Watching Active</span>
                <span style="font-size: 15px; font-weight: 800;">D:\\Work\\Inbox_Scans</span>
              </div>
              <span class="pill soft" style="font-size: 12px;">Subfolders Included</span>
            </div>
            <div style="font-size: 13px; color: ${PALETTE.muted}; line-height: 1.45;">
              Any new scan, photo, or document saved into this folder converts automatically in the background while waiting for writes to finish.
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
              <div style="background: ${PALETTE.surface}; border: 1px solid ${PALETTE.border}; border-radius: 10px; padding: 12px 14px;">
                <div style="font-size: 11px; font-weight: 700; color: ${PALETTE.muted};">CONVERT WITH</div>
                <div style="font-size: 14px; font-weight: 700; margin-top: 4px;">Searchable PDF (OCR)</div>
              </div>
              <div style="background: ${PALETTE.surface}; border: 1px solid ${PALETTE.border}; border-radius: 10px; padding: 12px 14px;">
                <div style="font-size: 11px; font-weight: 700; color: ${PALETTE.muted};">AFTER CONVERTING</div>
                <div style="font-size: 14px; font-weight: 700; margin-top: 4px;">Move original to "originals"</div>
              </div>
            </div>
            <div style="background: ${PALETTE.surface}; border: 1px solid ${PALETTE.border}; border-radius: 12px; padding: 14px 16px; margin-top: auto;">
              <div style="font-size: 11.5px; font-weight: 800; color: ${PALETTE.muted};">BATCH RENAME RULES PREVIEW</div>
              <div style="font-size: 14.5px; font-weight: 800; margin-top: 5px; color: ${PALETTE.ink};">
                IMG_0412.png &rarr; Photo_0412_clean.pdf
              </div>
              <div style="font-size: 12.5px; color: ${PALETTE.success}; font-weight: 700; margin-top: 5px;">
                14 files converted, none failed
              </div>
            </div>
          </div>
          <div style="display: grid; grid-template-rows: 1fr 1fr; gap: 14px;">
            <div class="card" style="padding: 18px; display: flex; flex-direction: column; gap: 12px; background: ${PALETTE.surface};">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 15.5px; font-weight: 800;">Image &amp; PDF Editors</span>
                <span class="pill accent" style="font-size: 11.5px;">Built-In</span>
              </div>
              <div style="font-size: 12.5px; color: ${PALETTE.muted};">Straighten skewed pages, hide private text, and arrange PDF sheets offline.</div>
              <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto;">
                <span class="pill surface" style="font-size: 12px;">Crop &amp; Perspective</span>
                <span class="pill surface" style="font-size: 12px;">Pixelate / Blur</span>
                <span class="pill surface" style="font-size: 12px;">Reorder / Split PDF</span>
                <span class="pill surface" style="font-size: 12px;">Spreadsheet Print Studio</span>
              </div>
            </div>
            <div class="card" style="padding: 16px; display: flex; flex-direction: column; justify-content: space-between;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 15px; font-weight: 800;">Video Clip Timeline Editor</span>
                <span class="pill soft" style="font-size: 11.5px;">Fast Lossless or Re-Encode</span>
              </div>
              <div style="background: ${PALETTE.surface}; border: 1px solid ${PALETTE.border}; border-radius: 10px; padding: 10px 12px;">
                <div style="height: 22px; display: flex; gap: 6px; align-items: center;">
                  <div style="flex: 2; height: 100%; border-radius: 6px; background: ${PALETTE.accent};"></div>
                  <div style="width: 34px; height: 100%; border-radius: 6px; border: 1.5px dashed ${PALETTE.muted};"></div>
                  <div style="flex: 3; height: 100%; border-radius: 6px; background: ${PALETTE.ink};"></div>
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 8px; font-size: 12px; font-weight: 700; color: ${PALETTE.muted};">
                  <span>Multi-Cut &amp; Speed</span>
                  <span>Remove Silence</span>
                  <span>A2 Music Track &amp; Fades</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `,
  });
}

// Slide 04: Customization & Ergonomics + Languages
function htmlSlide04() {
  return wrapStorySlide({
    eyebrow: '04 / Ergonomics & Global Languages',
    title: 'Comfortable Controls in Warm Cream & Flame',
    subtitle: 'Adjust window zoom, button roundness, Format Wheel opacity, and reduced motion across 18+ built-in languages.',
    bodyHtml: `
      <div class="app-shell">
        ${appTopBar('Ergonomics')}
        <div class="app-body" style="display: grid; grid-template-columns: 1.12fr 0.88fr; gap: 20px; align-items: stretch;">
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div class="card" style="padding: 14px 16px; background: ${PALETTE.surface}; border-color: ${PALETTE.accent}; display: flex; align-items: center; justify-content: space-between;">
              <div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="background:${PALETTE.ink}; color:${PALETTE.surface}; font-size:10px; font-weight:800; padding:2px 6px; border-radius:4px;">BRAND LOCKED</span>
                  <span style="font-size: 14px; font-weight: 800;">Warm Cream &amp; Flame Aesthetic</span>
                </div>
                <div style="font-size: 12px; color: ${PALETTE.muted}; margin-top: 4px;">Signature high-contrast light surface for zero eye strain.</div>
              </div>
              <div style="display: flex; gap: 6px;">
                ${['#F4EEE0', '#FAF8EC', '#FFFFFF', '#1A1915', '#EA4122'].map((hex) => `
                  <span style="width: 22px; height: 22px; border-radius: 99px; background: ${hex}; border: 1.5px solid ${PALETTE.border}; display:inline-block;"></span>
                `).join('')}
              </div>
            </div>
            <div class="card" style="padding: 14px 16px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
              <div>
                <div style="display:flex; justify-content:space-between; font-size:13px; font-weight:700;"><span>Softness (Corner Radius)</span><span>16 px</span></div>
                <div style="height: 8px; border-radius: 99px; background: ${PALETTE.border}; margin-top: 10px; position: relative;">
                  <div style="width: 58%; height: 100%; border-radius: 99px; background: ${PALETTE.accent};"></div>
                </div>
              </div>
              <div>
                <div style="display:flex; justify-content:space-between; font-size:13px; font-weight:700;"><span>Format Wheel Opacity</span><span>95%</span></div>
                <div style="height: 8px; border-radius: 99px; background: ${PALETTE.border}; margin-top: 10px; position: relative;">
                  <div style="width: 92%; height: 100%; border-radius: 99px; background: ${PALETTE.accent};"></div>
                </div>
              </div>
            </div>
            <div class="card" style="padding: 14px 16px; display: flex; align-items: center; justify-content: space-between;">
              <div>
                <div style="font-size: 13.5px; font-weight: 800;">Window Zoom &amp; Motion</div>
                <div style="font-size: 12px; color: ${PALETTE.muted}; margin-top: 2px;">Scale UI cleanly with Ctrl + Wheel or reduce animations on older PCs.</div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="pill surface" style="font-size: 12.5px;">- &nbsp; 100% &nbsp; +</span>
                <span class="pill soft" style="font-size: 12px;">Reset</span>
              </div>
            </div>
          </div>
          <div class="card" style="padding: 18px; display: flex; flex-direction: column; gap: 14px; background: ${PALETTE.surface};">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 15.5px; font-weight: 800;">18+ Interface Languages</span>
              <span class="pill accent" style="font-size: 11.5px;">RTL Supported</span>
            </div>
            <div style="font-size: 12.5px; color: ${PALETTE.muted}; line-height: 1.4;">
              Switch UI language anytime or follow your Windows display setting automatically.
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              ${['English', 'Espanol', 'Portugues (BR)', 'Hindi', 'Japanese', 'Korean', 'Chinese (SC/TW)', 'Arabic (RTL)', 'French', 'German', 'Russian', 'Polish', 'Turkish', 'Thai', 'Italian'].map((lang, i) => `
                <span class="pill ${i === 0 || i === 7 ? 'soft' : 'surface'}" style="font-size: 12px;">${lang}</span>
              `).join('')}
            </div>
            <div style="border-top: 1px solid ${PALETTE.border}; padding-top: 12px; margin-top: auto; font-size: 12.5px; color: ${PALETTE.muted}; line-height: 1.45;">
              Embedded Noto fonts render Latin, CJK, Devanagari, Thai, and Arabic scripts crisply out of the box with automatic layout mirroring.
            </div>
          </div>
        </div>
      </div>
    `,
  });
}

// Slide 05: Local-First Specs & Engines
function htmlSlide05() {
  return wrapStorySlide({
    eyebrow: '05 / Built-In & On-Demand Engines',
    title: '100% Offline Conversions. Zero Cloud Dependencies.',
    subtitle: 'Run native .NET 10 pipelines locally on Windows 10 & 11 with Store-managed updates and optional downloadable tools.',
    bodyHtml: `
      <div class="app-shell">
        ${appTopBar('Engines')}
        <div class="app-body" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; align-content: start;">
          ${[
            { name: 'Images & Camera RAW', status: 'Built-In Ready', desc: 'PNG, JPG, WEBP, AVIF, HEIC, TIFF, PSD, SVG, ICO, JPEG XR.' },
            { name: 'PDF & Spreadsheets', status: 'Built-In Ready', desc: 'Merge, split, compress, PDF tables to XLSX, Print Studio.' },
            { name: 'Documents & HWPX', status: 'Built-In + rhwp', desc: 'DOCX, Markdown, HTML, HWP, HWPX, EPUB, CBZ e-books.' },
            { name: 'Archives (7-Zip)', status: 'Bundled Ready', desc: 'Unpack ZIP, 7Z, RAR, TAR, ISO and pack ZIP, 7Z, TAR.GZ.' },
            { name: 'CAD & 3D Models', status: 'Built-In Ready', desc: 'DWG, DXF to PDF/SVG; GLB, glTF, STL, OBJ, 3MF, PLY, FBX.' },
            { name: 'Geospatial & Fonts', status: 'Built-In Ready', desc: 'GeoJSON, KML, KMZ, GPX, Shapefile; TTF, OTF, WOFF2, FON.' },
            { name: 'FFmpeg & Whisper OCR', status: 'Optional Install', desc: 'MP4, MOV, MKV, MP3, FLAC, SRT speech captions, Tesseract OCR.' },
            { name: 'LibreOffice & Pandoc', status: 'Optional Install', desc: 'Legacy DOC, PPT, ODP, LaTeX, Typst, RTF, or use your copy.' },
          ].map((e, i) => `
            <div class="card" style="padding: 14px; display: flex; flex-direction: column; justify-content: space-between; min-height: 158px;">
              <div>
                <div style="font-size: 14px; font-weight: 800; color: ${PALETTE.ink};">${e.name}</div>
                <div style="font-size: 12px; color: ${PALETTE.muted}; margin-top: 6px; line-height: 1.4;">${e.desc}</div>
              </div>
              <span class="pill ${i < 6 ? 'success' : 'soft'}" style="font-size: 11px; align-self: flex-start; margin-top: 8px;">${e.status}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `,
  });
}

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const sig = buf.subarray(0, 8).toString('hex');
  if (sig !== '89504e470d0a1a0a') {
    throw new Error(`Invalid PNG signature in ${filePath}`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height, bytes: buf.length };
}

function renderAsset(browserExe, name, html, width, height) {
  const htmlPath = path.join(tempHtmlDir, `${name}.html`);
  const outPath = path.join(assetsOutDir, name);
  fs.writeFileSync(htmlPath, html, 'utf8');
  if (fs.existsSync(outPath)) fs.unlinkSync(outPath);

  const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
  execFileSync(
    browserExe,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--window-size=${width},${height}`,
      `--screenshot=${outPath}`,
      fileUrl,
    ],
    { stdio: 'pipe', timeout: 30000 }
  );

  const stats = readPngDimensions(outPath);
  if (stats.width !== width || stats.height !== height) {
    throw new Error(`${name}: expected ${width}x${height}, got ${stats.width}x${stats.height}`);
  }
  return stats;
}

const browserExe = findBrowser();
console.log(`Rendering Microsoft Store assets with: ${browserExe}`);

const specs = [
  { name: 'store-logo-300x300.png', width: 300, height: 300, html: htmlStoreLogo() },
  { name: 'hero-banner-1920x1080.png', width: 1920, height: 1080, html: htmlHeroBanner() },
  { name: '01-hero-reveal-1920x1080.png', width: 1920, height: 1080, html: htmlSlide01() },
  { name: '02-signature-feature-1920x1080.png', width: 1920, height: 1080, html: htmlSlide02() },
  { name: '03-workflow-controls-1920x1080.png', width: 1920, height: 1080, html: htmlSlide03() },
  { name: '04-customization-themes-1920x1080.png', width: 1920, height: 1080, html: htmlSlide04() },
  { name: '05-local-first-specs-1920x1080.png', width: 1920, height: 1080, html: htmlSlide05() },
];

const results = [];
for (const spec of specs) {
  const info = renderAsset(browserExe, spec.name, spec.html, spec.width, spec.height);
  results.push({ file: spec.name, ...info });
  console.log(` -> ${spec.name} (${info.width}x${info.height}, ${info.bytes.toLocaleString()} bytes)`);
}

console.log(`\nRendered ${results.length} Store PNG assets into ${assetsOutDir}`);
