/* =========================================
   ESG BOOKMARK STUDIO – MAIN LOGIC
   ========================================= */

// ============================================================
// IMAGE PATHS
// ============================================================
const IMG_VERTICAL   = './img/vertical.png';
const IMG_HORIZONTAL = './img/horizontal.png';
const IMG_BADGE      = './img/cracha.png';

// ============================================================
// STATE
// ============================================================
const state = {
  // — Bookmark —
  template:    null,   // 'vertical' | 'horizontal'
  name:        '',
  fontSize:    32,
  fontFamily:  "'Cinzel', serif",
  color:       '#3B2507',
  posX:        50,
  posY:        40,
  bookmarkImg: null,

  // — Badge / Crachá —
  badge: {
    name:       '',
    fontSize:   28,
    fontFamily: "'Cinzel', serif",
    color:      '#3B2507',
    posX:       50,
    posY:       55,
  },
  badgeImg: null,
};

// DOM helper
const $ = id => document.getElementById(id);

// ============================================================
// THEME TOGGLE
// ============================================================
function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  $('themeIcon').textContent = t === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('esg-theme', t);
}
$('themeToggle').addEventListener('click', () => {
  setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});
const savedTheme = localStorage.getItem('esg-theme');
setTheme(savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

// ============================================================
// REMOVE BLACK BACKGROUND
// ============================================================
function removeBlackBackground(src, threshold = 40) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const off = document.createElement('canvas');
      off.width = img.naturalWidth;
      off.height = img.naturalHeight;
      const ctx = off.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, off.width, off.height);
      const d = data.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] < threshold && d[i+1] < threshold && d[i+2] < threshold) d[i+3] = 0;
      }
      ctx.putImageData(data, 0, 0);
      const clean = new Image();
      clean.onload = () => resolve(clean);
      clean.src = off.toDataURL('image/png');
    };
    img.onerror = () => {
      const fb = new Image();
      fb.onload = () => resolve(fb);
      fb.onerror = () => resolve(null);
      fb.src = src;
    };
    img.src = src;
  });
}

const cleanedImages = {};

// ============================================================
// LOAD PREVIEWS
// ============================================================
async function loadPreviews() {
  if (!cleanedImages.vertical) {
    [cleanedImages.vertical, cleanedImages.horizontal, cleanedImages.badge] = await Promise.all([
      removeBlackBackground(IMG_VERTICAL),
      removeBlackBackground(IMG_HORIZONTAL),
      removeBlackBackground(IMG_BADGE),
    ]);
  }
  if (cleanedImages.vertical)   $('prevImgV').src = cleanedImages.vertical.src;
  if (cleanedImages.horizontal) $('prevImgH').src = cleanedImages.horizontal.src;
}

// ============================================================
// STEP NAVIGATION — 4 steps
// ============================================================
let currentStep = 1;
const TOTAL_STEPS = 4;

function goToStep(n) {
  document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
  $(`step${n}`).classList.add('active');

  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const dot = $(`stepDot${i}`);
    dot.classList.remove('active', 'done');
    if (i < n)  dot.classList.add('done');
    if (i === n) dot.classList.add('active');
  }
  for (let i = 1; i <= TOTAL_STEPS - 1; i++) {
    const line = $(`stepLine${i}`);
    if (line) line.classList.toggle('done', i < n);
  }

  currentStep = n;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================================
// STEP 1 – TEMPLATE SELECTION
// ============================================================
document.querySelectorAll('.template-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.template-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    state.template = card.dataset.template;
    $('btn1Next').disabled = false;
  });
});

$('btn1Next').addEventListener('click', async () => {
  if (!state.template) return;
  await loadSelectedImage();
  goToStep(2);
  renderPreview();
});

// ============================================================
// STEP 2 – BOOKMARK CONFIG
// ============================================================
async function loadSelectedImage() {
  if (!cleanedImages.vertical) await loadPreviews();
  state.bookmarkImg = state.template === 'vertical' ? cleanedImages.vertical : cleanedImages.horizontal;
  state.badgeImg    = cleanedImages.badge;
}

function checkBookmarkReady() {
  $('btn2Next').disabled = !state.name.trim();
}

$('nameInput').addEventListener('input', e => {
  state.name = e.target.value;
  $('charCount').textContent = `${state.name.length}/40`;
  renderPreview();
  checkBookmarkReady();
});

$('fontSizeSlider').addEventListener('input', e => {
  state.fontSize = parseInt(e.target.value);
  $('fontSizeVal').textContent = `${state.fontSize}px`;
  renderPreview();
});

$('fontFamily').addEventListener('change', e => {
  state.fontFamily = e.target.value;
  renderPreview();
});

$('posYSlider').addEventListener('input', e => {
  state.posY = parseInt(e.target.value);
  $('posYVal').textContent = `${state.posY}%`;
  renderPreview();
});

$('posXSlider').addEventListener('input', e => {
  state.posX = parseInt(e.target.value);
  $('posXVal').textContent = `${state.posX}%`;
  renderPreview();
});

// Bookmark colors
document.querySelectorAll('#bmColorOptions .color-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.color === 'custom') { $('bmCustomColorInput').click(); return; }
    document.querySelectorAll('#bmColorOptions .color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.color = btn.dataset.color;
    renderPreview();
  });
});
$('bmCustomColorInput').addEventListener('input', e => {
  state.color = e.target.value;
  document.querySelectorAll('#bmColorOptions .color-btn').forEach(b => b.classList.remove('active'));
  $('bmCustomColorBtn').classList.add('active');
  renderPreview();
});

$('btn2Back').addEventListener('click', () => goToStep(1));
$('btn2Next').addEventListener('click', () => {
  goToStep(3);
  renderBadgePreview();
});

// ============================================================
// STEP 3 – BADGE CONFIG
// ============================================================
function checkBadgeReady() {
  $('btn3Next').disabled = !state.badge.name.trim();
}

$('badgeNameInput').addEventListener('input', e => {
  state.badge.name = e.target.value;
  $('badgeCharCount').textContent = `${state.badge.name.length}/40`;
  renderBadgePreview();
  checkBadgeReady();
});

$('badgeFontSizeSlider').addEventListener('input', e => {
  state.badge.fontSize = parseInt(e.target.value);
  $('badgeFontSizeVal').textContent = `${state.badge.fontSize}px`;
  renderBadgePreview();
});

$('badgeFontFamily').addEventListener('change', e => {
  state.badge.fontFamily = e.target.value;
  renderBadgePreview();
});

$('badgePosYSlider').addEventListener('input', e => {
  state.badge.posY = parseInt(e.target.value);
  $('badgePosYVal').textContent = `${state.badge.posY}%`;
  renderBadgePreview();
});

$('badgePosXSlider').addEventListener('input', e => {
  state.badge.posX = parseInt(e.target.value);
  $('badgePosXVal').textContent = `${state.badge.posX}%`;
  renderBadgePreview();
});

// Badge colors
document.querySelectorAll('#bdColorOptions .color-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.color === 'custom') { $('bdCustomColorInput').click(); return; }
    document.querySelectorAll('#bdColorOptions .color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.badge.color = btn.dataset.color;
    renderBadgePreview();
  });
});
$('bdCustomColorInput').addEventListener('input', e => {
  state.badge.color = e.target.value;
  document.querySelectorAll('#bdColorOptions .color-btn').forEach(b => b.classList.remove('active'));
  $('bdCustomColorBtn').classList.add('active');
  renderBadgePreview();
});

$('btn3Back').addEventListener('click', () => goToStep(2));
$('btn3Next').addEventListener('click', () => {
  goToStep(4);
  renderA4();
});

// ============================================================
// RENDER BOOKMARK PREVIEW CANVAS
// ============================================================
function renderPreview() {
  const canvas = $('previewCanvas');
  const ctx = canvas.getContext('2d');
  if (!state.bookmarkImg) return;

  const img = state.bookmarkImg;
  const isVertical = state.template === 'vertical';
  const maxW = isVertical ? 200 : 400;
  const maxH = isVertical ? 360 : 180;
  const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);

  canvas.width = w;
  canvas.height = h;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  drawText(ctx, w, h, state, state.template === 'vertical' ? 400 : 800);
}

// ============================================================
// RENDER BADGE PREVIEW CANVAS
// ============================================================
function renderBadgePreview() {
  const canvas = $('badgePreviewCanvas');
  const ctx = canvas.getContext('2d');
  if (!state.badgeImg) return;

  const img = state.badgeImg;
  const maxW = 200;
  const maxH = 320;
  const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);

  canvas.width = w;
  canvas.height = h;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  // Draw badge text using badge state
  const b = state.badge;
  if (!b.name) return;
  const fs = Math.max(10, Math.round(b.fontSize * (w / 400)));
  const x = (b.posX / 100) * w;
  const y = (b.posY / 100) * h;

  ctx.save();
  ctx.font = `${fs}px ${b.fontFamily}`;
  ctx.fillStyle = b.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = b.color === '#ffffff' ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.4)';
  ctx.shadowBlur = 3;
  const lines = wrapText(ctx, b.name, w * 0.65, fs);
  const lineH = fs * 1.3;
  const totalH = lines.length * lineH;
  lines.forEach((line, i) => ctx.fillText(line, x, y - totalH / 2 + i * lineH + lineH / 2));
  ctx.restore();
}

// ============================================================
// SHARED TEXT HELPERS
// ============================================================
function drawText(ctx, w, h, cfg, refWidth) {
  if (!cfg.name) return;
  const fs = Math.max(10, Math.round(cfg.fontSize * (w / refWidth)));
  const x = (cfg.posX / 100) * w;
  const y = (cfg.posY / 100) * h;

  ctx.save();
  ctx.font = `${fs}px ${cfg.fontFamily}`;
  ctx.fillStyle = cfg.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = cfg.color === '#ffffff' ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.4)';
  ctx.shadowBlur = 3;
  const lines = wrapText(ctx, cfg.name, w * 0.7, fs);
  const lineH = fs * 1.3;
  const totalH = lines.length * lineH;
  lines.forEach((line, i) => ctx.fillText(line, x, y - totalH / 2 + i * lineH + lineH / 2));
  ctx.restore();
}

function wrapText(ctx, text, maxWidth, fontSize) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [text];
}

// ============================================================
// DRAW TEXT ON A4 (full resolution, no scaling preview ratio)
// ============================================================
function drawTextA4(ctx, bx, by, bw, bh, cfg) {
  if (!cfg.name) return;
  const fs = cfg.fontSize;
  const x = bx + (cfg.posX / 100) * bw;
  const y = by + (cfg.posY / 100) * bh;

  ctx.save();
  ctx.font = `${fs}px ${cfg.fontFamily}`;
  ctx.fillStyle = cfg.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = cfg.color === '#ffffff' ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.4)';
  ctx.shadowBlur = 4;
  const lines = wrapText(ctx, cfg.name, bw * 0.65, fs);
  const lineH = fs * 1.3;
  const totalH = lines.length * lineH;
  lines.forEach((line, i) => ctx.fillText(line, x, y - totalH / 2 + i * lineH + lineH / 2));
  ctx.restore();
}

// ============================================================
// RENDER A4 — bookmark (left) + badge (right), side by side
// ============================================================
function renderA4() {
  const canvas = $('a4Canvas');
  const ctx = canvas.getContext('2d');
  if (!state.bookmarkImg || !state.badgeImg) return;

  const DPI    = 150;
  const MM2PX  = DPI / 25.4;            // ≈ 5.906 px/mm
  const A4W    = Math.round(210 * MM2PX);  // 1240 px
  const A4H    = Math.round(297 * MM2PX);  // 1754 px

  canvas.width  = A4W;
  canvas.height = A4H;

  // White page
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, A4W, A4H);

  // Subtle ESG watermark
  ctx.save();
  ctx.font = 'bold 18px Cinzel, serif';
  ctx.fillStyle = 'rgba(45,106,79,0.04)';
  ctx.textAlign = 'center';
  for (let row = 0; row < 26; row++)
    for (let col = 0; col < 7; col++)
      ctx.fillText('ESG', col * 200 + 100, row * 68 + 34);
  ctx.restore();

  // ── Safe printable area ───────────────────────────────────
  // Most inkjet/laser printers have a ~5mm non-printable zone.
  // We use 15mm on all sides to be safe across all printers.
  const SAFE_MM   = 15;
  const SAFE      = Math.round(SAFE_MM * MM2PX);   // px from each edge
  const GAP_MM    = 12;
  const GAP       = Math.round(GAP_MM * MM2PX);

  // Label + footer heights (px) — reserve space inside safe zone
  const LABEL_H   = Math.round(7 * MM2PX);   // ~41 px — label below each item
  const FOOTER_H  = Math.round(7 * MM2PX);   // ~41 px — footer row at bottom

  // Printable content area (within safe margins, above footer)
  const printX    = SAFE;
  const printY    = SAFE;
  const printW    = A4W - SAFE * 2;
  const printH    = A4H - SAFE * 2 - FOOTER_H;   // leave room for footer

  // Each column
  const colW      = Math.round((printW - GAP) / 2);
  // Max height an item can occupy (leave label space at bottom)
  const maxItemH  = printH - LABEL_H;

  // ── Size each item to fill its column, capped to maxItemH ─
  const bmImg    = state.bookmarkImg;
  const bmAspect = bmImg.naturalHeight / bmImg.naturalWidth;
  let bmW = colW;
  let bmH = Math.round(bmW * bmAspect);
  if (bmH > maxItemH) { bmH = maxItemH; bmW = Math.round(bmH / bmAspect); }

  const bdImg    = state.badgeImg;
  const bdAspect = bdImg.naturalHeight / bdImg.naturalWidth;
  let bdW = colW;
  let bdH = Math.round(bdW * bdAspect);
  if (bdH > maxItemH) { bdH = maxItemH; bdW = Math.round(bdH / bdAspect); }

  // ── Vertical position: center each item inside the content area ──
  const bmX = printX + Math.round((colW - bmW) / 2);
  const bmY = printY + Math.round((maxItemH - bmH) / 2);

  const bdX = printX + colW + GAP + Math.round((colW - bdW) / 2);
  const bdY = printY + Math.round((maxItemH - bdH) / 2);

  // ── Draw items ────────────────────────────────────────────
  ctx.drawImage(bmImg, bmX, bmY, bmW, bmH);
  drawTextA4(ctx, bmX, bmY, bmW, bmH, state);

  ctx.drawImage(bdImg, bdX, bdY, bdW, bdH);
  drawTextA4(ctx, bdX, bdY, bdW, bdH, state.badge);

  // ── Cut lines (dashed border around each item) ────────────
  const pad = 6;
  ctx.save();
  ctx.strokeStyle = 'rgba(140,140,140,0.55)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(bmX - pad, bmY - pad, bmW + pad * 2, bmH + pad * 2);
  ctx.strokeRect(bdX - pad, bdY - pad, bdW + pad * 2, bdH + pad * 2);
  ctx.restore();

  // ── Labels (inside safe area, below items) ────────────────
  const labelFS    = Math.round(11 * MM2PX / 5.906);  // ~13px
  const labelColor = 'rgba(80,110,80,0.60)';
  const labelY     = printY + maxItemH + pad + Math.round(LABEL_H * 0.65);

  ctx.save();
  ctx.font = `${labelFS}px "Crimson Text", serif`;
  ctx.fillStyle = labelColor;
  ctx.textAlign = 'center';
  ctx.fillText(
    `📏 Marcador · ${(bmW/MM2PX).toFixed(0)}×${(bmH/MM2PX).toFixed(0)} mm · recorte na linha pontilhada`,
    bmX + bmW / 2, labelY
  );
  ctx.fillText(
    `🏷️ Crachá · ${(bdW/MM2PX).toFixed(0)}×${(bdH/MM2PX).toFixed(0)} mm · recorte na linha pontilhada`,
    bdX + bdW / 2, labelY
  );
  ctx.restore();

  // ── Footer (inside safe area, bottom) ────────────────────
  const footerY = A4H - SAFE - Math.round(FOOTER_H * 0.25);
  ctx.save();
  ctx.font = `${Math.round(14 * MM2PX / 5.906)}px "Crimson Text", serif`;
  ctx.fillStyle = 'rgba(45,106,79,0.30)';
  ctx.textAlign = 'center';
  ctx.fillText('🌍 ESG Bookmark Studio — Imprima, recorte e inspire!', A4W / 2, footerY);
  ctx.restore();
}

// ============================================================
// STEP 4 – PRINT & DOWNLOAD
// ============================================================
$('btn4Back').addEventListener('click', () => goToStep(3));

$('btnPrint').addEventListener('click', () => {
  const dataURL = $('a4Canvas').toDataURL('image/png');
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html>
<html><head><title>ESG Bookmark Studio</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{background:#fff}
  img{width:210mm;height:297mm;display:block}
  @page{size:A4 portrait;margin:0}
  @media print{img{width:210mm;height:297mm}}
</style></head>
<body><img src="${dataURL}" />
<script>window.onload=function(){window.print();window.close()}<\/script>
</body></html>`);
  win.document.close();
});

$('btnDownload').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = `marcadores-esg-${Date.now()}.png`;
  link.href = $('a4Canvas').toDataURL('image/png');
  link.click();
});

// ============================================================
// RESET — volta ao estado inicial
// ============================================================
$('btnReset').addEventListener('click', () => {
  if (!confirm('Recomeçar do zero? Todas as configurações serão perdidas.')) return;

  // Reset state
  state.template    = null;
  state.name        = '';
  state.fontSize    = 32;
  state.fontFamily  = "'Cinzel', serif";
  state.color       = '#3B2507';
  state.posX        = 50;
  state.posY        = 40;
  state.bookmarkImg = null;
  state.badge = { name: '', fontSize: 28, fontFamily: "'Cinzel', serif", color: '#3B2507', posX: 50, posY: 55 };
  state.badgeImg = null;

  // Reset step 1 UI
  document.querySelectorAll('.template-card').forEach(c => c.classList.remove('selected'));
  $('btn1Next').disabled = true;

  // Reset step 2 UI
  $('nameInput').value = '';
  $('charCount').textContent = '0/40';
  $('fontSizeSlider').value = 32;
  $('fontSizeVal').textContent = '32px';
  $('fontFamily').value = "'Cinzel', serif";
  $('posYSlider').value = 40; $('posYVal').textContent = '40%';
  $('posXSlider').value = 50; $('posXVal').textContent = '50%';
  document.querySelectorAll('#bmColorOptions .color-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
  $('btn2Next').disabled = true;

  // Reset step 3 UI
  $('badgeNameInput').value = '';
  $('badgeCharCount').textContent = '0/40';
  $('badgeFontSizeSlider').value = 28;
  $('badgeFontSizeVal').textContent = '28px';
  $('badgeFontFamily').value = "'Cinzel', serif";
  $('badgePosYSlider').value = 55; $('badgePosYVal').textContent = '55%';
  $('badgePosXSlider').value = 50; $('badgePosXVal').textContent = '50%';
  document.querySelectorAll('#bdColorOptions .color-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
  $('btn3Next').disabled = true;

  // Clear canvases
  ['previewCanvas', 'badgePreviewCanvas', 'a4Canvas'].forEach(id => {
    const c = $(id); if (c) { const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height); }
  });

  goToStep(1);
});

// ============================================================
// INIT
// ============================================================
loadPreviews();