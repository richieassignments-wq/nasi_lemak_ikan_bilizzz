/* IKGK 6 Animation Engine — Enhanced Motion Studio & Interactive Immediate-Mode UI */
(function () {
'use strict';

const W = 1280, H = 720;
const C = {
  bg: '#070B14', bg2: '#0F172A', panel: '#162034', panel2: '#0E1525', border: '#2A3B58',
  text: '#F8FAFC', sub: '#94A3B8', dim: '#64748B',
  maroon: '#881337', maroon2: '#E11D48', rose: '#FDA4AF',
  ok: '#34D399', warn: '#FBBF24', bad: '#F87171', cyan: '#38BDF8'
};
const FONT = '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const STAGE = { x: 20, y: 68, w: 1240, h: 478 };
const CAP = { x: 20, y: 554, w: 1240, h: 96 };
const BAR = { x: 20, y: 658, w: 1240, h: 50 };

const MODULE_ORDER = [
  'sk7a','sk7b','sk7c','sk7d','sk7e','sk7f','sk7g',
  'sk8a','sk8b','sk8c','sk8d','sk8e','sk8f','sk8g','sk8h',
  'sk9a','sk9b','sk9c','sk9d','sk9e','sk9f',
  'sk10a','sk10b','sk10c','sk10d','sk10e','sk10f',
  'sk11a','sk11b','sk11c','sk11d','sk11e','sk11f',
  'sk12a','sk12b','sk12c','sk12d','sk12e','sk12f','sk12g'
];

/* ---------- storage (progress persistence) ---------- */
const STORE_KEY = 'ikgk6_progress_v1';
function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; }
  catch (_) { return {}; }
}
function saveStore(data) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (_) {}
}
function currentSlug() {
  const m = (location.pathname || '').match(/(sk\d+[a-z])\.html/i);
  if (m) return m[1].toLowerCase();
  if (MOD && MOD.code) return MOD.code.toLowerCase().replace('-', '');
  return '';
}
function markProgress(patch) {
  const slug = currentSlug(); if (!slug) return;
  const st = loadStore();
  const prev = st[slug] || { visited: [], bestScore: null, totalQ: 0 };
  const visited = Array.from(new Set([...(prev.visited || []), ...(patch.visited || [])]));
  const bestScore = patch.score != null
    ? (prev.bestScore == null ? patch.score : Math.max(prev.bestScore, patch.score))
    : prev.bestScore;
  st[slug] = {
    visited,
    scenesTotal: MOD ? MOD.scenes.length - 1 : prev.scenesTotal,
    bestScore,
    totalQ: patch.totalQ || prev.totalQ || (MOD && MOD.quiz ? MOD.quiz.length : 0),
    lastAt: Date.now(),
    code: MOD ? MOD.code : prev.code,
    title: MOD ? MOD.title : prev.title
  };
  st._last = slug;
  saveStore(st);
}

/* ---------- canvas setup ---------- */
let xf = null;
const canvas = document.createElement('canvas');
document.body.style.cssText = 'margin:0;background:#070B14;overflow:hidden;user-select:none;-webkit-user-select:none;';
document.body.appendChild(canvas);
const ctx = canvas.getContext('2d');
let dpr = 1, scale = 1, ox = 0, oy = 0;

function resize() {
  dpr = Math.min(2.5, window.devicePixelRatio || 1);
  const cw = window.innerWidth, ch = window.innerHeight;
  canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  scale = Math.min(cw / W, ch / H); ox = (cw - W * scale) / 2; oy = (ch - H * scale) / 2;
  xf = null;
}
window.addEventListener('resize', resize); resize();

/* ---------- math ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const seg = (p, a, b) => ease(clamp((p - a) / (b - a), 0, 1));
const lin = (p, a, b) => clamp((p - a) / (b - a), 0, 1);

/* ---------- mouse / touch ---------- */
const M = { x: -1, y: -1, down: false, pressed: false, released: false, wheel: 0 };
function toLogical(cx, cy) { return [(cx - ox) / scale, (cy - oy) / scale]; }
canvas.addEventListener('mousemove', e => { [M.x, M.y] = toLogical(e.clientX, e.clientY); });
canvas.addEventListener('mousedown', e => { [M.x, M.y] = toLogical(e.clientX, e.clientY); M.down = true; M.pressed = true; });
window.addEventListener('mouseup', () => { if (M.down) M.released = true; M.down = false; });
canvas.addEventListener('touchstart', e => { const t = e.touches[0]; [M.x, M.y] = toLogical(t.clientX, t.clientY); M.down = true; M.pressed = true; e.preventDefault(); }, { passive: false });
canvas.addEventListener('touchmove', e => { const t = e.touches[0]; [M.x, M.y] = toLogical(t.clientX, t.clientY); e.preventDefault(); }, { passive: false });
canvas.addEventListener('touchend', e => { M.down = false; M.released = true; e.preventDefault(); }, { passive: false });
const hit = (x, y, w, h) => M.x >= x && M.x <= x + w && M.y >= y && M.y <= y + h;
const hitC = (x, y, r) => (M.x - x) ** 2 + (M.y - y) ** 2 <= r * r;

/* ---------- color helpers ---------- */
function parseHex(h) {
  if (!h || typeof h !== 'string') return [30, 41, 59];
  if (h.startsWith('#')) {
    let s = h.slice(1);
    if (s.length === 3) s = s.split('').map(c => c + c).join('');
    const n = parseInt(s.slice(0, 6), 16);
    if (!Number.isNaN(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = h.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (m) return [+m[1], +m[2], +m[3]];
  return [30, 41, 59];
}
function hex2rgb(h) { return parseHex(h); }
function mix(a, b, t) {
  const A = parseHex(a), B = parseHex(b);
  return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t, 0, 1)))).join(',') + ')';
}
function rgba(h, a) { const A = parseHex(h); return 'rgba(' + A.join(',') + ',' + clamp(a, 0, 1) + ')'; }

/* ---------- drawing helpers ---------- */
function font(size, weight) { return (weight || 400) + ' ' + size + 'px ' + FONT; }
function text(s, x, y, o) {
  o = o || {};
  ctx.font = font(o.size || 16, o.weight);
  ctx.fillStyle = o.color || C.text;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.base || 'alphabetic';
  if (o.alpha != null) { ctx.save(); ctx.globalAlpha *= clamp(o.alpha, 0, 1); ctx.fillText(s, x, y); ctx.restore(); }
  else ctx.fillText(s, x, y);
}
function measure(s, size, weight) { ctx.font = font(size, weight); return ctx.measureText(s).width; }
function wrapLines(s, maxW, size, weight) {
  ctx.font = font(size, weight);
  const out = [];
  String(s).split('\n').forEach(par => {
    const words = par.split(' '); let line = '';
    words.forEach(w => {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
    });
    out.push(line);
  });
  return out;
}
function wrap(s, x, y, maxW, o) {
  o = o || {}; const size = o.size || 16, lh = o.lh || size * 1.4;
  const lines = wrapLines(s, maxW, size, o.weight);
  lines.forEach((l, i) => {
    let lx = x;
    if (o.align === 'center') lx = x + (maxW - measure(l, size, o.weight)) / 2;
    else if (o.align === 'right') lx = x + maxW - measure(l, size, o.weight);
    text(l, lx, y + i * lh, { size, color: o.color, weight: o.weight, alpha: o.alpha, base: 'top' });
  });
  return lines.length * lh;
}
function rr(x, y, w, h, r) {
  w = Math.max(0, w); h = Math.max(0, h);
  r = Math.max(0, Math.min(r || 0, w / 2, h / 2));
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function panel(x, y, w, h, o) {
  o = o || {};
  const rad = o.r == null ? 14 : o.r;
  const fill = o.fill || C.panel;
  const stroke = o.stroke || C.border;
  const isHighlight = fill === '#2A1A24' || fill === '#2A1218' || (o.stroke && o.stroke !== C.border && o.stroke !== '#475569');
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
  if (o.shadow !== false) {
    ctx.shadowColor = isHighlight ? rgba(stroke === C.border ? C.maroon2 : stroke, 0.22) : 'rgba(2, 6, 23, 0.45)';
    ctx.shadowBlur = isHighlight ? 22 : 16;
    ctx.shadowOffsetY = 6;
  }
  rr(x, y, w, h, rad);
  if (typeof fill === 'string' && fill.startsWith('#') && h > 16) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, mix(fill, '#FFFFFF', 0.045));
    g.addColorStop(1, mix(fill, '#020617', 0.14));
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = fill;
  }
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = o.lw || 1;
  ctx.strokeStyle = stroke;
  ctx.stroke();

  // subtle top inner specular sheen
  if (w > 24 && h > 20 && rad > 4) {
    ctx.save();
    rr(x + 1, y + 1, w - 2, Math.min(h - 2, 24), Math.max(2, rad - 1));
    ctx.clip();
    const sheen = ctx.createLinearGradient(x, y, x, y + 18);
    sheen.addColorStop(0, isHighlight ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.06)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, 18);
    ctx.restore();
  }
  ctx.restore();
}

function pill(s, x, y, o) {
  o = o || {}; const size = o.size || 13; const pw = measure(s, size, 600) + 24; const ph = size + 13;
  const px = o.align === 'right' ? x - pw : o.align === 'center' ? x - pw / 2 : x;
  const baseFill = o.fill || C.maroon;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
  rr(px, y, pw, ph, ph / 2);
  if (typeof baseFill === 'string' && baseFill.startsWith('#')) {
    const g = ctx.createLinearGradient(px, y, px, y + ph);
    g.addColorStop(0, mix(baseFill, '#FFFFFF', 0.09));
    g.addColorStop(1, mix(baseFill, '#000000', 0.16));
    ctx.fillStyle = g;
  } else ctx.fillStyle = baseFill;
  ctx.fill();
  ctx.strokeStyle = o.stroke || 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
  text(s, px + pw / 2, y + ph / 2 + 0.5, { size, weight: 600, color: o.color || C.text, align: 'center', base: 'middle', alpha: o.alpha });
  return pw;
}

function circle(x, y, r, fill, stroke, lw) {
  ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw || 1.5; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function ellipse(x, y, rx, ry, rot, fill, stroke, lw) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw || 1.5; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function line(x1, y1, x2, y2, color, lw, dash) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color || C.border; ctx.lineWidth = lw || 1.5; if (dash) ctx.setLineDash(dash);
  ctx.stroke(); ctx.restore();
}

const REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

function arrow(x1, y1, x2, y2, o) {
  o = o || {}; const p = o.p == null ? 1 : clamp(o.p, 0, 1); if (p <= 0) return;
  const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p);
  const col = o.color || C.sub;
  const lw = o.lw || 2;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
  // subtle glow under shaft
  ctx.lineCap = 'round';
  line(x1, y1, ex, ey, rgba(col, 0.22), lw + 3, null);
  line(x1, y1, ex, ey, col, lw, o.dash);
  // traveling signal pulse when arrow is drawn and long enough
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (!REDUCE && p > 0.96 && len > 28) {
    const phase = ((performance.now() / 1100) + (x1 * 0.013 + y1 * 0.007)) % 1;
    const px = lerp(x1, x2, phase), py = lerp(y1, y2, phase);
    const edgeFade = Math.sin(phase * Math.PI);
    circle(px, py, Math.max(2.2, lw * 1.15), rgba('#FFFFFF', 0.65 * edgeFade));
  }
  const a = Math.atan2(y2 - y1, x2 - x1), s = o.head || 9;
  ctx.beginPath(); ctx.moveTo(ex, ey);
  ctx.lineTo(ex - s * Math.cos(a - 0.44), ey - s * Math.sin(a - 0.44));
  ctx.lineTo(ex - s * 0.72 * Math.cos(a), ey - s * 0.72 * Math.sin(a));
  ctx.lineTo(ex - s * Math.cos(a + 0.44), ey - s * Math.sin(a + 0.44));
  ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
function alpha(a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1); fn(); ctx.restore(); }

/* ---------- upgraded biological & anatomical glyphs ---------- */
function rbc(x, y, r, o) {
  o = o || {}; const col = o.color || '#C2414B';
  if (r <= 0.5) return;
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
  if (o.sickle) {
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.15, Math.PI * 1.85);
    ctx.arc(x + r * 0.55, y, r * 0.75, Math.PI * 1.7, Math.PI * 0.3, true);
    ctx.closePath();
    const sg = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    sg.addColorStop(0, mix(col, '#FFFFFF', 0.2));
    sg.addColorStop(0.5, col);
    sg.addColorStop(1, mix(col, '#000000', 0.3));
    ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = rgba('#FDA4AF', 0.45); ctx.lineWidth = Math.max(1, r * 0.08); ctx.stroke();
  } else {
    // 3D biconcave disc look
    const g = ctx.createRadialGradient(x - r * 0.15, y - r * 0.15, r * 0.08, x, y, r);
    g.addColorStop(0, mix(col, '#1E060B', 0.45));
    g.addColorStop(0.38, mix(col, '#000000', 0.22));
    g.addColorStop(0.74, mix(col, '#FFFFFF', 0.14));
    g.addColorStop(0.92, col);
    g.addColorStop(1, mix(col, '#000000', 0.2));
    circle(x, y, r, g);
    // specular rim gleam
    if (r >= 8) {
      ctx.beginPath();
      ctx.arc(x, y, r * 0.74, -Math.PI * 0.85, -Math.PI * 0.25);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = Math.max(1.2, r * 0.1);
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
  ctx.restore();
}

function cellBlob(x, y, r, fill, nucleus, o) {
  o = o || {};
  if (r <= 0.5) return;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
  const n = 20, wob = o.wob == null ? 0.055 : o.wob, ph = o.phase != null ? o.phase : (REDUCE ? 0 : performance.now() / 1100);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr2 = r * (1 + wob * Math.sin(a * 3 + ph) + wob * 0.55 * Math.cos(a * 5 - ph * 1.2));
    pts.push([x + Math.cos(a) * rr2, y + Math.sin(a) * rr2]);
  }
  // smooth closed spline via midpoints
  ctx.beginPath();
  const m0x = (pts[n - 1][0] + pts[0][0]) / 2, m0y = (pts[n - 1][1] + pts[0][1]) / 2;
  ctx.moveTo(m0x, m0y);
  for (let i = 0; i < n; i++) {
    const p1 = pts[i], p2 = pts[(i + 1) % n];
    ctx.quadraticCurveTo(p1[0], p1[1], (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2);
  }
  ctx.closePath();

  // subtle outer membrane glow
  ctx.shadowColor = typeof fill === 'string' && fill.startsWith('#') ? rgba(fill, 0.32) : 'rgba(255,255,255,0.12)';
  ctx.shadowBlur = 12;
  if (typeof fill === 'string' && fill.startsWith('#')) {
    const cg = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r * 1.15);
    cg.addColorStop(0, mix(fill, '#FFFFFF', 0.16));
    cg.addColorStop(0.65, fill);
    cg.addColorStop(1, mix(fill, '#000000', 0.25));
    ctx.fillStyle = cg;
  } else ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = o.stroke || 'rgba(255,255,255,0.26)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (nucleus) {
    const nx = x + (o.nx || 0);
    const ny = y + (o.ny || 0);
    const nr = r * (o.nr || 0.42);
    if (typeof nucleus === 'string' && nucleus.startsWith('#')) {
      const ng = ctx.createRadialGradient(nx - nr * 0.25, ny - nr * 0.25, nr * 0.08, nx, ny, nr);
      ng.addColorStop(0, mix(nucleus, '#FFFFFF', 0.22));
      ng.addColorStop(0.75, nucleus);
      ng.addColorStop(1, mix(nucleus, '#000000', 0.28));
      circle(nx, ny, nr, ng, 'rgba(255,255,255,0.15)', 1);
    } else circle(nx, ny, nr, nucleus);
  }
  ctx.restore();
}

/* open mouth, front view — upgraded anatomy, identical anchor points */
function mouth(cx, cy, s, o) {
  o = o || {}; s = s || 1;
  const lip = o.lip || '#B4535E', muc = o.mucosa || '#7A2E3A', tongueC = o.tongue || '#C9636E', ging = o.gingiva || '#D07C84';
  const breath = REDUCE ? 0 : Math.sin(performance.now() / 750) * 1.6;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  // outer lips with soft shadow & vermilion contour
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.42)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.beginPath(); ctx.ellipse(0, 0, 192, 122 + breath * 0.4, 0, 0, Math.PI * 2);
  const lg = ctx.createLinearGradient(0, -120, 0, 120);
  lg.addColorStop(0, mix(lip, '#FFFFFF', 0.14));
  lg.addColorStop(0.5, lip);
  lg.addColorStop(1, mix(lip, '#000000', 0.2));
  ctx.fillStyle = lg; ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.5; ctx.stroke();

  // oral cavity depth
  ctx.beginPath(); ctx.ellipse(0, 0, 165, 98 + breath * 0.3, 0, 0, Math.PI * 2);
  const cg = ctx.createRadialGradient(0, -10, 20, 0, 0, 165);
  cg.addColorStop(0, '#1D060B'); cg.addColorStop(1, '#3D0F18');
  ctx.fillStyle = cg; ctx.fill();

  // palate + subtle rugae & uvula
  ctx.beginPath(); ctx.ellipse(0, -40, 122, 44, 0, Math.PI, 0); ctx.fillStyle = o.palate || muc; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(0, -56 + i * 7, 26 + i * 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, -26, 9, 0, Math.PI); ctx.fillStyle = mix(o.palate || muc, '#000000', 0.25); ctx.fill();

  // buccal mucosa sides
  ctx.fillStyle = o.buccal || muc;
  ctx.beginPath(); ctx.ellipse(-140, 0, 22, 60, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(140, 0, 22, 60, 0, 0, Math.PI * 2); ctx.fill();

  // upper gingiva + contoured teeth
  ctx.beginPath(); ctx.ellipse(0, -72, 150, 34, 0, 0, Math.PI); ctx.fillStyle = o.gingivaU || ging; ctx.fill();
  for (let i = -5; i <= 5; i++) {
    const x = i * 24, h = 30 - Math.abs(i) * 1.5, ty = -76 + Math.abs(i) * 2;
    rr(x - 10, ty, 20, h, 5);
    const tg = ctx.createLinearGradient(x, ty, x, ty + h);
    tg.addColorStop(0, '#DFD7C6'); tg.addColorStop(0.6, '#F5F0E6'); tg.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = tg; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 0.9; ctx.stroke();
  }
  // lower gingiva + contoured teeth
  ctx.beginPath(); ctx.ellipse(0, 74, 150, 30, 0, Math.PI, Math.PI * 2); ctx.fillStyle = o.gingivaL || ging; ctx.fill();
  for (let i = -5; i <= 5; i++) {
    const x = i * 24, h = 24 - Math.abs(i) * 1.2, ty = 74 - h - Math.abs(i) * 1.5;
    rr(x - 9, ty, 18, h, 5);
    const tg = ctx.createLinearGradient(x, ty, x, ty + h);
    tg.addColorStop(0, '#FFFFFF'); tg.addColorStop(0.5, '#F5F0E6'); tg.addColorStop(1, '#DFD7C6');
    ctx.fillStyle = tg; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 0.9; ctx.stroke();
  }

  // tongue with dorsal shading & median sulcus
  ctx.beginPath(); ctx.ellipse(0, 18 + breath * 0.5, 100, 46, 0, 0, Math.PI * 2);
  const tng = ctx.createRadialGradient(0, 12, 12, 0, 18, 100);
  tng.addColorStop(0, mix(tongueC, '#FFFFFF', 0.14));
  tng.addColorStop(0.75, tongueC);
  tng.addColorStop(1, mix(tongueC, '#000000', 0.24));
  ctx.fillStyle = tng; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -16 + breath * 0.5); ctx.lineTo(0, 44 + breath * 0.5);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();
  // subtle lower lip gloss
  ctx.beginPath(); ctx.ellipse(0, 106, 56, 5, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  ctx.restore();

  const P = (x, y) => [cx + x * s, cy + y * s];
  return { corner: P(-182, 0), cornerR: P(182, 0), tongue: P(30, 18), tongueL: P(-80, 22), tongueR: P(80, 22), palate: P(0, -48), gingU: P(-60, -62), gingL: P(60, 66), buccal: P(-140, 0), buccalR: P(140, 0), lipU: P(0, -108), lipL: P(0, 108) };
}

function tooth(x, y, w, h, o) {
  o = o || {};
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.quadraticCurveTo(-w / 2, -h * 0.45, -w * 0.35, -h * 0.5);
  ctx.lineTo(w * 0.35, -h * 0.5);
  ctx.quadraticCurveTo(w / 2, -h * 0.45, w / 2, 0);
  ctx.lineTo(w * 0.28, h * 0.5); ctx.lineTo(w * 0.08, h * 0.5);
  ctx.lineTo(0, h * 0.15);
  ctx.lineTo(-w * 0.08, h * 0.5); ctx.lineTo(-w * 0.28, h * 0.5);
  ctx.closePath();
  const base = o.fill || '#EEE8DC';
  if (typeof base === 'string' && base.startsWith('#')) {
    const g = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
    g.addColorStop(0, mix(base, '#FFFFFF', 0.3));
    g.addColorStop(0.55, base);
    g.addColorStop(1, mix(base, '#94A3B8', 0.25));
    ctx.fillStyle = g;
  } else ctx.fillStyle = base;
  ctx.fill();
  ctx.strokeStyle = o.stroke || 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.3; ctx.stroke();
  // enamel specular line
  ctx.beginPath(); ctx.moveTo(-w * 0.26, -h * 0.36); ctx.lineTo(-w * 0.26, -h * 0.08);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = Math.max(1.5, w * 0.06); ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

function person(x, y, s, o) {
  o = o || {}; const col = o.color || C.sub;
  const bob = REDUCE ? 0 : Math.sin(performance.now() / 900 + x * 0.02) * 1.4;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
  // neck + torso gradient
  const fg = typeof col === 'string' && col.startsWith('#')
    ? (() => { const g = ctx.createLinearGradient(0, -76, 0, 26); g.addColorStop(0, mix(col, '#FFFFFF', 0.18)); g.addColorStop(1, mix(col, '#000000', 0.2)); return g; })()
    : col;
  circle(0, -58, 18, fg, 'rgba(255,255,255,0.16)', 1.2);
  rr(-6, -42, 12, 10, 4); ctx.fillStyle = fg; ctx.fill();
  rr(-24, -36, 48, 62, 18); ctx.fillStyle = fg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}

/* ---------- UI (immediate mode with persistent micro-animations) ---------- */
let hoverClickable = false, tipQueue = null, frameDt = 0.016;
const ui = { state: {}, _anim: {} };

function animState(id) {
  return ui._anim[id] || (ui._anim[id] = { hov: 0, act: 0, press: 0 });
}

ui.button = function (id, x, y, w, h, label, o) {
  o = o || {};
  const hov = !o.disabled && hit(x, y, w, h); if (hov) hoverClickable = true;
  const active = !!o.active;
  const st = animState('btn_' + id);
  const k = 1 - Math.exp(-frameDt * 16);
  st.hov = lerp(st.hov, hov ? 1 : 0, k);
  st.act = lerp(st.act, active ? 1 : 0, k);
  st.press = lerp(st.press, (hov && M.down) ? 1 : 0, k * 1.4);

  const lift = -1.6 * st.hov + 1.4 * st.press;
  const baseFill = o.fill || mix(mix(C.panel, '#25354F', st.hov), C.maroon, st.act);
  const baseStroke = o.stroke || mix(mix(C.border, '#64748B', st.hov), C.maroon2, st.act);

  ctx.save();
  if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha, 0, 1);
  ctx.translate(0, lift);
  if ((st.hov > 0.05 || st.act > 0.05) && !o.disabled) {
    ctx.shadowColor = rgba(o.stroke || (st.act > 0.4 ? C.maroon2 : C.cyan), 0.16 * Math.max(st.hov * 0.7, st.act));
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 3;
  }
  rr(x, y, w, h, o.r == null ? 10 : o.r);
  ctx.fillStyle = baseFill; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = baseStroke; ctx.lineWidth = st.act > 0.5 ? 1.5 : 1; ctx.stroke();
  // top highlight edge
  if (w > 18 && h > 16) {
    ctx.beginPath(); ctx.moveTo(x + 8, y + 1); ctx.lineTo(x + w - 8, y + 1);
    ctx.strokeStyle = rgba('#FFFFFF', 0.08 + 0.08 * st.hov); ctx.lineWidth = 1; ctx.stroke();
  }
  ctx.restore();

  if (label) {
    const sz = o.size || 14, wt = o.weight || 600;
    const ls = wrapLines(label, w - 14, sz, wt);
    const lh = sz * 1.25; const y0 = y + lift + h / 2 - (ls.length - 1) * lh / 2;
    ls.forEach((l, i) => text(l, x + w / 2, y0 + i * lh + 1, { size: sz, weight: wt, align: 'center', base: 'middle', color: o.disabled ? C.dim : (o.color || C.text), alpha: o.alpha }));
  }
  return hov && M.pressed && !o.disabled ? (M.pressed = false, true) : false;
};

ui.slider = function (id, x, y, w, min, max, val, o) {
  o = o || {}; const st = ui.state[id] || (ui.state[id] = { v: val, drag: false });
  const an = animState('sld_' + id);
  const ty = y + 22;
  const hov = hit(x - 10, ty - 14, w + 20, 28);
  if (M.pressed && hov) { st.drag = true; M.pressed = false; }
  if (!M.down) st.drag = false;
  if (st.drag) {
    let v = min + clamp((M.x - x) / w, 0, 1) * (max - min);
    if (o.step) v = Math.round(v / o.step) * o.step;
    st.v = clamp(v, min, max);
  }
  if (hov || st.drag) hoverClickable = true;
  an.hov = lerp(an.hov, (hov || st.drag) ? 1 : 0, 1 - Math.exp(-frameDt * 16));

  const f = clamp((st.v - min) / (max - min), 0, 1);
  if (o.label) text(o.label, x, y + 10, { size: 13, color: C.sub, weight: 600 });
  if (o.fmt) text(o.fmt(st.v), x + w, y + 10, { size: 14, color: C.rose, weight: 700, align: 'right' });

  // track background
  rr(x, ty - 4, w, 8, 4); ctx.fillStyle = C.panel2; ctx.fill();
  ctx.save(); rr(x, ty - 4, w, 8, 4); ctx.clip();
  if (o.bands) {
    o.bands.forEach(b => {
      const bx = x + (b[0] - min) / (max - min) * w;
      const bw = (b[1] - b[0]) / (max - min) * w;
      ctx.fillStyle = rgba(b[2], 0.45);
      ctx.fillRect(bx, ty - 4, bw, 8);
    });
  } else {
    ctx.fillStyle = C.border; ctx.fillRect(x, ty - 4, w, 8);
    const ag = ctx.createLinearGradient(x, ty, x + w * f, ty);
    ag.addColorStop(0, C.maroon); ag.addColorStop(1, C.maroon2);
    ctx.fillStyle = ag; ctx.fillRect(x, ty - 4, w * f, 8);
  }
  ctx.restore();
  rr(x, ty - 4, w, 8, 4); ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 1; ctx.stroke();

  const kx = x + w * f;
  if (an.hov > 0.02) circle(kx, ty, 11 + 5 * an.hov, rgba(C.maroon2, 0.25 * an.hov));
  circle(kx, ty, 9 + 1.5 * an.hov, C.text, C.maroon2, 3);
  return st.v;
};

ui.set = function (id, v) { (ui.state[id] || (ui.state[id] = {})).v = v; };

ui.tip = function (x, y, msg, o) {
  o = o || {};
  const t = REDUCE ? 0 : performance.now() / 550;
  const hov = hitC(x, y, o.r || 15);
  if (hov) hoverClickable = true;
  const pulse = 1 + 0.28 * (0.5 + 0.5 * Math.sin(t));
  circle(x, y, 8 * pulse, rgba(C.maroon2, 0.24));
  circle(x, y, 6.5, hov ? C.rose : C.maroon2, '#FFF1F2', 1.4);
  text('?', x, y + 0.5, { size: 9, weight: 800, color: hov ? C.bg : '#FFFFFF', align: 'center', base: 'middle' });
  if (hov) { tipQueue = { x, y, msg }; }
};

ui.drag = function (items, o) {
  o = o || {}; let rel = null;
  if (M.pressed) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (!it.locked && hit(it.x, it.y, it.w, it.h)) { ui._drag = { it, dx: M.x - it.x, dy: M.y - it.y }; M.pressed = false; break; }
    }
  }
  items.forEach(it => { if (!it.locked && hit(it.x, it.y, it.w, it.h)) hoverClickable = true; });
  if (ui._drag && items.includes(ui._drag.it)) {
    const d = ui._drag; d.it.x = M.x - d.dx; d.it.y = M.y - d.dy; d.it.dragging = true;
    if (!M.down) { d.it.dragging = false; rel = d.it; ui._drag = null; }
  }
  return rel;
};

function drawTip() {
  if (!tipQueue) return;
  const { x, y, msg } = tipQueue; const mw = 316;
  const ls = wrapLines(msg, mw - 28, 13.5); const h = ls.length * 19 + 22;
  let tx = x + 16, ty = y - h - 12;
  if (tx + mw > W - 12) tx = x - mw - 16;
  if (ty < 12) ty = y + 18;
  panel(tx, ty, mw, h, { fill: '#0B1222', stroke: C.maroon2, r: 12, lw: 1.5 });
  ls.forEach((l, i) => text(l, tx + 14, ty + 12 + i * 19, { size: 13.5, base: 'top', color: C.text }));
}

/* ---------- smooth transitions (scene & caption phase dissolve) ---------- */
const snap = document.createElement('canvas'), sctx = snap.getContext('2d');
const tA = document.createElement('canvas'), tB = document.createElement('canvas');
tA.width = tB.width = 96; tA.height = tB.height = 48;
const tAc = tA.getContext('2d', { willReadFrequently: true }), tBc = tB.getContext('2d', { willReadFrequently: true });
const XF = { y0: 62, y1: 652, dur: 320, minChange: 0.04 };
let lastSi = -1, lastCapK = -1, lastSig = '';

function xfRect() {
  const sx = Math.max(0, Math.round(ox * dpr)), sy = Math.max(0, Math.round((oy + XF.y0 * scale) * dpr));
  const sw = Math.min(canvas.width - sx, Math.round(W * scale * dpr)), sh = Math.min(canvas.height - sy, Math.round((XF.y1 - XF.y0) * scale * dpr));
  return { sx, sy, sw, sh };
}
function xfCapture(now, slideDir) {
  if (REDUCE) return;
  const r = xfRect(); if (r.sw < 16 || r.sh < 16) return;
  snap.width = r.sw; snap.height = r.sh;
  sctx.drawImage(canvas, r.sx, r.sy, r.sw, r.sh, 0, 0, r.sw, r.sh);
  xf = { t0: now, check: 2, on: false, r, slide: slideDir || 0 };
}
function xfApply(now) {
  if (!xf) return;
  const r = xf.r;
  if (!xf.on) {
    if (xf.check <= 0) { xf = null; return; }
    xf.check--;
    tAc.drawImage(snap, 0, 0, r.sw, r.sh, 0, 0, 96, 48);
    tBc.drawImage(canvas, r.sx, r.sy, r.sw, r.sh, 0, 0, 96, 48);
    const a = tAc.getImageData(0, 0, 96, 48).data, b = tBc.getImageData(0, 0, 96, 48).data;
    let n = 0;
    for (let i = 0; i < a.length; i += 4) { if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 55) n++; }
    if (n / (96 * 48) < XF.minChange) return;
    xf.on = true; xf.t0 = now;
  }
  const k = (now - xf.t0) / XF.dur;
  if (k >= 1) { xf = null; return; }
  const e = ease(k);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1 - e;
  const dx = xf.slide ? -xf.slide * 18 * e * dpr * scale : 0;
  ctx.drawImage(snap, 0, 0, r.sw, r.sh, r.sx + dx, r.sy, r.sw, r.sh);
  ctx.restore();
}

/* ---------- petunjuk landscape untuk HP ---------- */
(function () {
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:9;background:#BE3A55;color:#fff;font:600 13px/1.4 system-ui,sans-serif;padding:9px 38px 9px 14px;text-align:center;display:none';
  bar.textContent = 'Putar layar HP ke mode landscape biar animasinya lebih besar dan jelas.';
  const x = document.createElement('span'); x.textContent = '✕'; x.style.cssText = 'position:absolute;right:12px;top:7px;cursor:pointer;font-size:15px';
  let gone = false; x.onclick = () => { gone = true; check(); };
  bar.appendChild(x); document.body.appendChild(bar);
  function check() { bar.style.display = (!gone && window.innerWidth < 900 && window.innerHeight > window.innerWidth * 1.1) ? 'block' : 'none'; }
  window.addEventListener('resize', check); check();
})();

/* ---------- kuis: sebar posisi kunci jawaban (deterministik per modul) ---------- */
function balanceQuiz(m) {
  const Q = m.quiz || []; if (!Q.length) return;
  let h = 0; for (const ch of String(m.code)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const seq = [2, 4, 0, 3, 1]; const off = h % 5;
  const anch = s => /^(semua|tidak)\b/i.test(String(s).trim());
  const num = s => { const mt = String(s).match(/\d[\d.]*(?:,\d+)?/); return mt ? parseFloat(mt[0].replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')) : null; };
  Q.forEach((q, i) => {
    const a = q.a;
    const fixed = q.o.map((o, j) => j !== a && anch(o));
    const rest = q.o.filter((o, j) => !fixed[j]);
    const letters = rest.every(o => /^[A-Za-z]$/.test(String(o).trim()));
    const ns = rest.map(num); let mono = false;
    if (ns.every(v => v != null) && ns.length >= 3) { mono = ns.every((v, j) => j === 0 || v >= ns[j - 1]) || ns.every((v, j) => j === 0 || v <= ns[j - 1]); }
    if (letters || mono || q.keep) return;
    let tgt = -1; for (let k = 0; k < 5; k++) { const c = seq[(i + off + k) % 5]; if (c < q.o.length && !fixed[c]) { tgt = c; break; } }
    if (tgt < 0 || tgt === a) return;
    [q.o[a], q.o[tgt]] = [q.o[tgt], q.o[a]]; [q.ex[a], q.ex[tgt]] = [q.ex[tgt], q.ex[a]]; q.a = tgt;
  });
}

/* ---------- ambient particles & confetti ---------- */
const MOTES = Array.from({ length: 22 }, (_, i) => ({
  x: ((i * 193) % 1280), y: ((i * 137) % 720),
  r: 1.2 + (i % 4) * 0.65, sp: 8 + (i % 5) * 4,
  ph: i * 1.1, col: i % 3 === 0 ? C.rose : i % 3 === 1 ? C.cyan : '#FFFFFF'
}));
let confetti = [];
function spawnConfetti() {
  if (REDUCE) return;
  const cols = [C.rose, C.ok, C.warn, C.cyan, '#C084FC', '#F87171'];
  confetti = Array.from({ length: 70 }, (_, i) => ({
    x: W / 2 + (Math.random() - 0.5) * 260,
    y: 270 + (Math.random() - 0.5) * 80,
    vx: (Math.random() - 0.5) * 420,
    vy: -160 - Math.random() * 260,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 8,
    sz: 5 + Math.random() * 6,
    col: cols[i % cols.length],
    life: 1
  }));
}

/* ---------- module + scene manager ---------- */
let MOD = null, si = 0, t = 0, playing = true, speed = 1, last = 0;
let sceneEnterAt = 0, capChangedAt = 0, scrubDrag = false, drawerOpen = false, endScoreAnim = 0;
const S = {};
const quiz = { mode: 'list', qi: 0, picked: {}, score: 0, review: false };

function defineModule(m) {
  MOD = m; balanceQuiz(m); m.scenes.push({ title: 'Cek Ingatan', quiz: true, dur: 1 });
  document.title = m.code + ' · ' + m.title;
  enter(0); requestAnimationFrame(loop);
}

function enter(i) {
  const prev = si;
  si = clamp(i, 0, MOD.scenes.length - 1);
  t = 0; playing = true; ui._drag = null; drawerOpen = false;
  sceneEnterAt = performance.now();
  capChangedAt = sceneEnterAt;
  const sc = MOD.scenes[si];
  if (sc.init) sc.init(S);
  if (sc.quiz) { quiz.mode = 'list'; quiz.qi = 0; quiz.review = false; }
  else markProgress({ visited: [si] });
  if (prev !== si && lastSi !== -1) xfCapture(sceneEnterAt, si > prev ? 1 : -1);
}

window.addEventListener('keydown', e => {
  if (!MOD) return;
  const sc = MOD.scenes[si];
  if (e.key === 'Escape' && drawerOpen) { drawerOpen = false; return; }
  if (e.key === 'm' || e.key === 'M') { drawerOpen = !drawerOpen; return; }
  if (drawerOpen) return;
  if (sc && sc.quiz && quiz.mode === 'q') {
    const q = (MOD.quiz || [])[quiz.qi];
    if (q && quiz.picked[quiz.qi] == null) {
      const idx = '12345'.indexOf(e.key);
      const lidx = 'abcde'.indexOf(e.key.toLowerCase());
      const pick = idx >= 0 ? idx : lidx;
      if (pick >= 0 && pick < q.o.length) { quiz.picked[quiz.qi] = pick; return; }
    } else if (q && quiz.picked[quiz.qi] != null && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (quiz.qi === (MOD.quiz || []).length - 1) { finishQuiz(); } else { quiz.qi++; }
      return;
    }
  }
  if (e.key === 'ArrowRight') enter(si + 1);
  else if (e.key === 'ArrowLeft') enter(si - 1);
  else if (e.key === ' ') { playing = !playing; e.preventDefault(); }
  else if (e.key === 'r' || e.key === 'R') enter(si);
});

function finishQuiz() {
  const Q = allQuestions();
  const sc = Q.filter((q, i) => quiz.picked[i] === q.a).length;
  quiz.mode = 'end';
  endScoreAnim = 0;
  markProgress({ score: sc, totalQ: Q.length });
  if (Q.length && sc / Q.length >= 0.7) spawnConfetti();
}

function drawBG(now) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
  const tt = REDUCE ? 0 : now / 1000;
  // base atmospheric gradient
  const g = ctx.createRadialGradient(W * 0.5, H * 0.35, 40, W * 0.5, H * 0.42, W * 0.78);
  g.addColorStop(0, '#131D34'); g.addColorStop(0.55, C.bg2); g.addColorStop(1, C.bg);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // drifting aurora accents
  const ax = W * 0.22 + Math.sin(tt * 0.25) * 60, ay = H * 0.2 + Math.cos(tt * 0.2) * 35;
  const g1 = ctx.createRadialGradient(ax, ay, 10, ax, ay, 360);
  g1.addColorStop(0, rgba(C.maroon2, 0.11)); g1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);

  const bx = W * 0.8 + Math.cos(tt * 0.18) * 55, by = H * 0.72 + Math.sin(tt * 0.22) * 35;
  const g2 = ctx.createRadialGradient(bx, by, 10, bx, by, 340);
  g2.addColorStop(0, rgba(C.cyan, 0.07)); g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

  // subtle floating bio-bokeh particles
  if (!REDUCE) {
    MOTES.forEach(m => {
      const py = ((m.y - tt * m.sp) % H + H) % H;
      const px = m.x + Math.sin(tt * 0.6 + m.ph) * 14;
      const a = 0.06 + 0.05 * Math.sin(tt * 1.1 + m.ph);
      circle(px, py, m.r, rgba(m.col, a));
    });
  }
}

function drawTop() {
  pill(MOD.code, 22, 16, { size: 13, fill: C.maroon, stroke: C.maroon2, color: '#FFF1F2' });
  const cw = measure(MOD.code, 13, 600) + 24;
  text(MOD.title, 22 + cw + 14, 37, { size: 19, weight: 700, color: C.text });

  const skLabel = 'SK ' + MOD.sk + ' · ' + MOD.skName;
  const skW = measure(skLabel, 12.5, 600) + 24;
  pill(skLabel, W - 22, 17, { align: 'right', size: 12.5, fill: C.panel2, stroke: C.border, color: C.rose });

  const hubX = W - 22 - skW - 10 - 118;
  if (ui.button('hub', hubX, 16, 118, 30, 'Daftar modul', { size: 12, r: 9 })) { location.href = 'menu.html'; }
  const listX = hubX - 10 - 114;
  if (ui.button('scList', listX, 16, 114, 30, 'Scene (' + (si + 1) + '/' + MOD.scenes.length + ')', { size: 12, r: 9, active: drawerOpen })) { drawerOpen = !drawerOpen; }

  line(20, 58, W - 20, 58, rgba(C.border, 0.8), 1);
}

function drawStageFrame(sc, p, now) {
  panel(STAGE.x, STAGE.y, STAGE.w, STAGE.h, { fill: 'rgba(13,20,36,0.68)', stroke: rgba(C.border, 0.85), shadow: false, r: 16 });
  // subtle dot grid inside stage
  ctx.save(); rr(STAGE.x, STAGE.y, STAGE.w, STAGE.h, 16); ctx.clip();
  ctx.fillStyle = 'rgba(148,163,184,0.05)';
  for (let gx = STAGE.x + 28; gx < STAGE.x + STAGE.w; gx += 42) {
    for (let gy = STAGE.y + 72; gy < STAGE.y + STAGE.h; gy += 42) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }
  ctx.restore();

  const intro = REDUCE ? 1 : easeOut((now - sceneEnterAt) / 380);
  const slideX = (1 - intro) * 14;
  alpha(intro, () => {
    const numStr = String(si + 1).padStart(2, '0');
    rr(STAGE.x + 20 + slideX, STAGE.y + 15, 34, 28, 8);
    ctx.fillStyle = rgba(C.maroon2, 0.22); ctx.fill();
    ctx.strokeStyle = rgba(C.rose, 0.45); ctx.lineWidth = 1; ctx.stroke();
    text(numStr, STAGE.x + 37 + slideX, STAGE.y + 30, { size: 13, weight: 800, color: C.rose, align: 'center', base: 'middle' });

    text(sc.title, STAGE.x + 64 + slideX, STAGE.y + 37, { size: 24, weight: 700, color: C.text });
  });

  // animated title underline reflecting scene progress
  const barW = 140;
  rr(STAGE.x + 20, STAGE.y + 50, barW, 3, 2); ctx.fillStyle = rgba(C.border, 0.5); ctx.fill();
  rr(STAGE.x + 20, STAGE.y + 50, Math.max(24, barW * clamp(p, 0, 1)), 3, 2);
  const ug = ctx.createLinearGradient(STAGE.x + 20, 0, STAGE.x + 20 + barW, 0);
  ug.addColorStop(0, C.maroon2); ug.addColorStop(1, C.rose);
  ctx.fillStyle = ug; ctx.fill();

  if (sc.interactive) {
    const pulse = REDUCE ? 1 : 0.75 + 0.25 * Math.sin(now / 320);
    pill('✨ COBA SENDIRI · INTERAKTIF', STAGE.x + STAGE.w - 20, STAGE.y + 14, {
      align: 'right', size: 11.5,
      fill: '#064E3B', stroke: rgba(C.ok, 0.65 * pulse), color: '#A7F3D0'
    });
  }
}

function drawCaption(sc, p, now) {
  panel(CAP.x, CAP.y, CAP.w, CAP.h, { fill: C.panel, r: 14 });
  const caps = typeof sc.caps === 'function' ? sc.caps(S, p) : sc.caps;
  let msg = ''; let k = 0; let count = 1;
  if (Array.isArray(caps)) {
    count = caps.length;
    k = Math.min(count - 1, Math.floor(p * count * 0.999));
    msg = caps[Math.max(0, k)];
  } else {
    msg = caps || '';
  }

  const anim = REDUCE ? 1 : easeOut((now - capChangedAt) / 280);
  const slideY = (1 - anim) * 6;
  const leftW = sc.ask ? 854 : 1190;
  const lines2 = wrapLines(msg, leftW, 16, 500);
  const sz = lines2.length > 2 ? 15 : 16.5;
  const lh = lines2.length > 2 ? 20 : 22.5;
  alpha(anim, () => {
    wrap(msg, CAP.x + 22, CAP.y + 13 + slideY, leftW, { size: sz, lh, weight: 500, color: C.text });
  });

  if (sc.ask) {
    line(CAP.x + 896, CAP.y + 12, CAP.x + 896, CAP.y + CAP.h - 12, C.border, 1);
    const pulse = REDUCE ? 1 : 0.65 + 0.35 * Math.sin(now / 450);
    circle(CAP.x + 920, CAP.y + 21, 4, rgba(C.warn, pulse));
    text('INGAT-INGAT (dijawab di akhir)', CAP.x + 930, CAP.y + 25, { size: 11, weight: 800, color: C.rose });
    const askLines = wrapLines(sc.ask, 294, 13.5, 500);
    wrap(sc.ask, CAP.x + 914, CAP.y + 34, 304, { size: askLines.length > 2 ? 12.5 : 13.5, color: C.sub, lh: askLines.length > 2 ? 16.5 : 18 });
  }

  if (Array.isArray(caps) && count > 1) {
    const segW = 24, gap = 6;
    const phaseProg = clamp(p * count - k, 0, 1);
    for (let i = 0; i < count; i++) {
      const px = CAP.x + 22 + i * (segW + gap), py = CAP.y + CAP.h - 12;
      rr(px, py, segW, 4, 2);
      ctx.fillStyle = i < k ? C.maroon2 : rgba(C.border, 0.8); ctx.fill();
      if (i === k) {
        rr(px, py, Math.max(4, segW * phaseProg), 4, 2);
        ctx.fillStyle = C.rose; ctx.fill();
      }
    }
  }
}

function icon(kind, x, y, col) {
  ctx.save();
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'prev' || kind === 'next') {
    const d = kind === 'prev' ? -1 : 1;
    ctx.beginPath(); ctx.moveTo(x - 4 * d, y - 6); ctx.lineTo(x + 4 * d, y); ctx.lineTo(x - 4 * d, y + 6); ctx.stroke();
  } else if (kind === 'play') {
    ctx.beginPath(); ctx.moveTo(x - 4, y - 7); ctx.lineTo(x + 7, y); ctx.lineTo(x - 4, y + 7); ctx.closePath(); ctx.fill();
  } else if (kind === 'pause') {
    rr(x - 6, y - 7, 4, 14, 1.5); ctx.fill(); rr(x + 2, y - 7, 4, 14, 1.5); ctx.fill();
  } else if (kind === 'redo') {
    ctx.beginPath(); ctx.arc(x, y, 6.5, -Math.PI * 0.3, Math.PI * 1.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 4.5, y - 8.5); ctx.lineTo(x + 6.5, y - 2.5); ctx.lineTo(x + 0.5, y - 2.5); ctx.fill();
  }
  ctx.restore();
}

function fmtSec(s) {
  const sec = Math.max(0, Math.floor(s));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

function drawBar(sc, now) {
  const y = BAR.y + 6, h = 38;
  const firstScene = si === 0;
  if (ui.button('prev', BAR.x, y, 128, h, '', { disabled: firstScene, r: 10 })) enter(si - 1);
  icon('prev', BAR.x + 20, y + h / 2, firstScene ? C.dim : C.text);
  text('Sebelumnya', BAR.x + 34, y + h / 2 + 1, { size: 13.5, weight: 600, base: 'middle', color: firstScene ? C.dim : C.text });

  if (ui.button('play', BAR.x + 136, y, 46, h, '', { active: playing, r: 10 })) playing = !playing;
  icon(playing ? 'pause' : 'play', BAR.x + 159, y + h / 2, C.text);

  const dur = sc.dur || 10;
  const done = !sc.quiz && t >= dur;
  const lastScene = si === MOD.scenes.length - 1;
  const pulse = done && !lastScene ? 0.5 + 0.5 * Math.sin(now / 240) : 0;
  if (ui.button('next', BAR.x + 190, y, 128, h, '', {
    disabled: lastScene,
    fill: pulse ? mix(C.panel, C.maroon, 0.45 + 0.55 * pulse) : null,
    stroke: pulse ? mix(C.maroon2, C.rose, pulse) : null, r: 10
  })) enter(si + 1);
  text('Berikutnya', BAR.x + 206, y + h / 2 + 1, { size: 13.5, weight: 600, base: 'middle', color: lastScene ? C.dim : C.text });
  icon('next', BAR.x + 300, y + h / 2, lastScene ? C.dim : C.text);

  if (ui.button('redo', BAR.x + 326, y, 44, h, '', { r: 10 })) enter(si);
  icon('redo', BAR.x + 348, y + h / 2, C.text);

  // Speed slider
  speed = ui.slider('speed', BAR.x + 388, y - 4, 118, 0.5, 2, 1, { step: 0.25, label: 'Kecepatan', fmt: v => v.toFixed(2).replace(/0$/, '') + '×' });

  // Interactive scrubbable timeline
  const tx = BAR.x + 528, tw = 316, ty = y + h / 2;
  if (!sc.quiz) {
    const p = clamp(t / dur, 0, 1);
    const hovLine = hit(tx - 6, ty - 14, tw + 12, 28);
    if (hovLine || scrubDrag) hoverClickable = true;
    if (M.pressed && hovLine) { scrubDrag = true; M.pressed = false; }
    if (!M.down) scrubDrag = false;
    if (scrubDrag) {
      const f = clamp((M.x - tx) / tw, 0, 1);
      t = f * dur;
    }

    text(sc.interactive ? 'Coba sendiri (geser timeline)' : 'Scene ' + (si + 1) + '/' + MOD.scenes.length, tx, y + 6, { size: 11.5, weight: 600, color: sc.interactive ? C.ok : C.sub });
    text(fmtSec(t) + ' / ' + fmtSec(dur), tx + tw, y + 6, { size: 11.5, weight: 600, color: C.dim, align: 'right' });

    rr(tx, ty + 1, tw, 6, 3); ctx.fillStyle = C.panel2; ctx.fill();
    rr(tx, ty + 1, tw * p, 6, 3);
    const tg = ctx.createLinearGradient(tx, 0, tx + tw, 0);
    tg.addColorStop(0, C.maroon2); tg.addColorStop(1, C.rose);
    ctx.fillStyle = tg; ctx.fill();

    // phase tick marks
    if (Array.isArray(sc.caps) && sc.caps.length > 1) {
      for (let i = 1; i < sc.caps.length; i++) {
        const mx = tx + (i / sc.caps.length) * tw;
        line(mx, ty, mx, ty + 8, rgba('#FFFFFF', 0.25), 1);
      }
    }
    const kx = tx + tw * p;
    if (hovLine || scrubDrag) circle(kx, ty + 4, 10, rgba(C.rose, 0.25));
    circle(kx, ty + 4, (hovLine || scrubDrag) ? 6 : 4.5, C.text, C.maroon2, 2);

    if (hovLine && !scrubDrag) {
      const hf = clamp((M.x - tx) / tw, 0, 1);
      tipQueue = { x: M.x, y: ty - 4, msg: 'Lompat ke ' + fmtSec(hf * dur) + ' (' + Math.round(hf * 100) + '%)' };
    }
  } else {
    text('Cek Ingatan · Evaluasi Pemahaman', tx, y + h / 2 + 1, { size: 12.5, weight: 600, color: C.rose, base: 'middle' });
  }

  // Scene dots on right
  const n = MOD.scenes.length;
  const dx = Math.min(28, Math.floor(330 / Math.max(1, n)));
  const x0 = BAR.x + BAR.w - n * dx;
  for (let i = 0; i < n; i++) {
    const cx = x0 + i * dx + dx / 2, cy = y + h / 2;
    const hov = hitC(cx, cy, 11);
    if (hov) { hoverClickable = true; tipQueue = { x: cx, y: cy - 8, msg: (i + 1) + '. ' + MOD.scenes[i].title }; }
    const isCur = i === si;
    const isDone = i < si;
    const r = isCur ? 8.5 : hov ? 8 : 5.5;
    if (isCur) circle(cx, cy, 12, rgba(C.maroon2, 0.28));
    circle(cx, cy, r, isCur ? C.maroon2 : isDone ? C.maroon : C.panel2, isCur ? C.rose : hov ? C.rose : C.border, 1.5);
    if (isCur) text(String(i + 1), cx, cy + 0.5, { size: 9, weight: 800, color: '#FFFFFF', align: 'center', base: 'middle' });
    if (hov && M.pressed) { M.pressed = false; enter(i); }
  }
}

/* ---------- Scene Drawer Overlay ---------- */
function drawDrawer() {
  if (!drawerOpen) return;
  ctx.fillStyle = 'rgba(4, 7, 15, 0.76)';
  ctx.fillRect(0, 58, W, H - 58);
  const bx = 100, by = 92, bw = W - 200, bh = 528;
  panel(bx, by, bw, bh, { fill: '#0D1526', stroke: C.maroon2, r: 18, lw: 1.5 });
  text('Daftar Scene · ' + MOD.code, bx + 28, by + 38, { size: 22, weight: 800, color: C.text });
  text('Pilih scene mana pun untuk langsung melompat (shortcut: tombol M)', bx + 28, by + 62, { size: 13.5, color: C.sub });
  if (ui.button('clsDrw', bx + bw - 108, by + 20, 84, 34, 'Tutup ✕', { size: 12.5 })) drawerOpen = false;

  const list = MOD.scenes;
  const cols = list.length > 6 ? 2 : 1;
  const colW = cols === 2 ? (bw - 72) / 2 : bw - 56;
  const rowH = 56;
  list.forEach((sc, i) => {
    const col = cols === 2 ? Math.floor(i / Math.ceil(list.length / 2)) : 0;
    const row = cols === 2 ? i % Math.ceil(list.length / 2) : i;
    const x = bx + 28 + col * (colW + 16), y = by + 84 + row * (rowH + 10);
    const cur = i === si;
    if (ui.button('drw' + i, x, y, colW, rowH, '', { active: cur, r: 11 })) { enter(i); return; }
    circle(x + 26, y + rowH / 2, 14, cur ? C.maroon2 : rgba(C.border, 0.7), cur ? C.rose : null, 1.2);
    text(sc.quiz ? '★' : String(i + 1), x + 26, y + rowH / 2 + 0.5, { size: 12, weight: 800, align: 'center', base: 'middle' });
    const tag = sc.quiz ? 'Kuis' : sc.interactive ? 'Interaktif' : (sc.dur || 10) + ' dtk';
    const maxTitleW = colW - 135;
    let title = sc.title;
    while (measure(title, 14, 600) > maxTitleW && title.length > 8) title = title.slice(0, -2) + '…';
    text(title, x + 52, y + rowH / 2 + 1, { size: 14, weight: cur ? 700 : 600, base: 'middle', color: cur ? '#FFF1F2' : C.text });
    pill(tag, x + colW - 12, y + rowH / 2 - 11, {
      align: 'right', size: 11,
      fill: sc.quiz ? '#3B0764' : sc.interactive ? '#064E3B' : C.panel2,
      stroke: sc.quiz ? '#A855F7' : sc.interactive ? C.ok : C.border,
      color: sc.interactive ? '#A7F3D0' : C.sub
    });
  });
}

/* ---------- quiz ---------- */
function allQuestions() { return MOD.quiz || []; }
function nextModuleHref() {
  const slug = currentSlug();
  const idx = MODULE_ORDER.indexOf(slug);
  if (idx >= 0 && idx + 1 < MODULE_ORDER.length) return MODULE_ORDER[idx + 1] + '.html';
  return null;
}

function drawQuiz(now) {
  const Q = allQuestions(); const X = STAGE.x, Y = STAGE.y, Wd = STAGE.w, Hd = STAGE.h + CAP.h + 8;
  panel(X, Y, Wd, Hd, { fill: 'rgba(13,20,36,0.72)', shadow: false, r: 16 });
  text((si + 1) + '. Cek Ingatan', X + 24, Y + 40, { size: 25, weight: 700 });
  rr(X + 24, Y + 52, 84, 3, 2); ctx.fillStyle = C.maroon2; ctx.fill();

  if (quiz.mode === 'list') {
    text('Tinjau dulu semua pertanyaan di bawah, jawab di kepala, lalu uji dirimu!', X + 24, Y + 78, { size: 15, color: C.sub });
    const cols = Q.length > 6 ? 2 : 1;
    const rowsPerCol = Math.ceil(Q.length / cols);
    const colW = cols === 2 ? (Wd - 72) / 2 : Wd - 64;
    const availH = Hd - 165;
    const cardH = Math.max(46, Math.floor((availH - (rowsPerCol - 1) * 10) / rowsPerCol));
    const fsz = cardH < 56 ? 13 : 14.5;

    Q.forEach((q, i) => {
      const col = cols === 2 ? Math.floor(i / rowsPerCol) : 0;
      const row = cols === 2 ? i % rowsPerCol : i;
      const qx = X + 24 + col * (colW + 24), qy = Y + 96 + row * (cardH + 10);
      const qTxt = (i + 1) + '. ' + q.q;
      if (ui.button('ql' + i, qx, qy, colW, cardH, '', { r: 10, fill: C.panel2 })) {
        quiz.mode = 'q'; quiz.qi = i; quiz.picked = {};
      }
      wrap(qTxt, qx + 14, qy + 9, colW - 28, { size: fsz, lh: fsz * 1.32, color: C.text });
    });

    if (ui.button('qstart', X + Wd - 230, Y + Hd - 58, 206, 44, 'Mulai jawab →', { active: true, size: 15.5, r: 11 })) {
      quiz.mode = 'q'; quiz.qi = 0; quiz.picked = {}; quiz.review = false;
    }
    return;
  }

  if (quiz.mode === 'end') {
    const sc = Q.filter((q, i) => quiz.picked[i] === q.a).length;
    const ratio = Q.length ? sc / Q.length : 0;
    endScoreAnim = REDUCE ? 1 : Math.min(1, endScoreAnim + frameDt * 1.45);
    const e = easeOut(endScoreAnim);
    const ringCol = ratio >= 0.8 ? C.ok : ratio >= 0.5 ? C.warn : C.bad;

    // Animated radial progress ring
    const rx = X + Wd / 2, ry = Y + 206, rad = 88;
    circle(rx, ry, rad, null, rgba(C.border, 0.5), 12);
    ctx.save();
    ctx.beginPath();
    ctx.arc(rx, ry, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio * e);
    ctx.strokeStyle = ringCol; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();

    text('Skor Kamu', rx, ry - 32, { size: 14, weight: 600, color: C.sub, align: 'center' });
    const dispSc = Math.round(sc * e);
    text(dispSc + ' / ' + Q.length, rx, ry + 18, { size: 44, weight: 800, color: ringCol, align: 'center' });
    text(Math.round(ratio * 100 * e) + '%', rx, ry + 48, { size: 15, weight: 700, color: C.sub, align: 'center' });

    const msg = sc === Q.length ? 'Sempurna! Semua jawaban benar.' : ratio >= 0.7 ? 'Bagus! Tinggal poles sedikit lagi.' : 'Yuk ulangi modulnya pelan-pelan biar makin nempel.';
    text(msg, rx, Y + 340, { size: 18, weight: 600, align: 'center' });

    const wrong = Q.map((q, i) => i).filter(i => quiz.picked[i] !== Q[i].a);
    if (wrong.length) {
      text('Klik nomor soal yang salah untuk bahas:', rx, Y + 374, { size: 13.5, color: C.sub, align: 'center' });
      const bw = 42, gap = 8, startX = rx - (wrong.length * (bw + gap) - gap) / 2;
      wrong.forEach((wi, idx) => {
        if (ui.button('wq' + wi, startX + idx * (bw + gap), Y + 388, bw, 32, String(wi + 1), { size: 13, stroke: C.bad, fill: rgba(C.bad, 0.14) })) {
          quiz.mode = 'q'; quiz.qi = wi; quiz.review = true;
        }
      });
    }

    // update & draw confetti
    if (confetti.length) {
      confetti.forEach(p => {
        p.x += p.vx * frameDt; p.y += p.vy * frameDt; p.vy += 460 * frameDt;
        p.rot += p.vr * frameDt; p.life -= frameDt * 0.36;
        if (p.life > 0) {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.globalAlpha = clamp(p.life, 0, 1);
          ctx.fillStyle = p.col;
          ctx.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2);
          ctx.restore();
        }
      });
      confetti = confetti.filter(p => p.life > 0);
    }

    const nxt = nextModuleHref();
    const btns = [
      { id: 'qrev', label: 'Bahas ulang', fn: () => { quiz.mode = 'q'; quiz.qi = 0; quiz.review = true; } },
      { id: 'qretry', label: 'Jawab ulang', fn: () => { quiz.mode = 'q'; quiz.qi = 0; quiz.picked = {}; quiz.review = false; } },
      { id: 'qrestart', label: 'Ulangi modul', active: !nxt, fn: () => { quiz.picked = {}; quiz.review = false; enter(0); } }
    ];
    if (nxt) btns.push({ id: 'qnxtmod', label: 'Modul berikutnya →', active: true, fn: () => { location.href = nxt; } });
    const bw = 186, bgap = 16, sx = rx - (btns.length * (bw + bgap) - bgap) / 2;
    btns.forEach((b, i) => {
      if (ui.button(b.id, sx + i * (bw + bgap), Y + Hd - 72, bw, 46, b.label, { active: b.active, size: 14.5 })) b.fn();
    });
    return;
  }

  // Question mode
  const q = Q[quiz.qi]; const picked = quiz.picked[quiz.qi];
  // Top question pills
  const segW = Math.min(28, Math.floor(280 / Math.max(1, Q.length)));
  for (let i = 0; i < Q.length; i++) {
    const px = X + Wd - 24 - (Q.length - i) * (segW + 4);
    const ans = quiz.picked[i];
    const col = i === quiz.qi ? C.rose : ans != null ? (ans === Q[i].a ? C.ok : C.bad) : rgba(C.border, 0.7);
    rr(px, Y + 26, segW, 6, 3); ctx.fillStyle = col; ctx.fill();
  }
  text('Soal ' + (quiz.qi + 1) + ' dari ' + Q.length, X + Wd - 24, Y + 52, { size: 13, color: C.sub, align: 'right' });

  let yy = Y + 74;
  yy += wrap(q.q, X + 24, yy, Wd - 48, { size: 19, weight: 600, lh: 26 }) + 14;
  const letters = 'ABCDE'; const colW = picked == null ? Wd - 48 : 550;

  q.o.forEach((opt, i) => {
    const hh = Math.max(42, wrapLines(opt, colW - 64, 15).length * 20 + 16);
    let fill = null, stroke = null;
    if (picked != null) {
      if (i === q.a) { fill = rgba(C.ok, 0.18); stroke = C.ok; }
      else if (i === picked) { fill = rgba(C.bad, 0.18); stroke = C.bad; }
    }
    const clicked = ui.button('opt' + i, X + 24, yy, colW, hh, '', { fill, stroke, disabled: picked != null, r: 11 });
    const badgeCol = picked != null ? (i === q.a ? C.ok : i === picked ? C.bad : C.panel2) : C.panel2;
    circle(X + 46, yy + hh / 2, 13, badgeCol, picked != null && (i === q.a || i === picked) ? stroke : C.border, 1.2);
    text(letters[i], X + 46, yy + hh / 2 + 0.5, { size: 12, weight: 800, align: 'center', base: 'middle', color: picked != null && (i === q.a || i === picked) ? C.bg : C.sub });
    wrap(opt, X + 70, yy + 10, colW - 84, { size: 15, lh: 20, color: picked != null && i !== q.a && i !== picked ? C.sub : C.text });
    if (clicked) quiz.picked[quiz.qi] = i;
    yy += hh + 8;
  });

  if (picked != null) {
    const ex = X + 592, ew = Wd - 616;
    const exY = Y + 74 + wrapLines(q.q, Wd - 48, 19, 600).length * 26 + 14;
    const exH = Math.max(180, Y + Hd - 72 - exY);
    panel(ex, exY, ew, exH, { fill: C.panel2, stroke: picked === q.a ? rgba(C.ok, 0.55) : rgba(C.bad, 0.55), r: 12 });
    const ok = picked === q.a;
    text((ok ? '✓ Benar!' : '✕ Kurang tepat'), ex + 18, exY + 28, { size: 17, weight: 800, color: ok ? C.ok : C.bad });

    // auto-fit explanation text height so 5 dense explanations never clip
    let fontSize = 13.5, lineH = 17.5, gap = 3;
    const measureEx = (fs, lh, gp) => {
      let h = 42 + wrapLines('Jawaban: ' + letters[q.a] + ' (' + q.o[q.a] + ')', ew - 36, fs, 700).length * (lh + 1) + 4;
      h += wrapLines(q.ex[q.a], ew - 36, fs, 400).length * (lh + 1) + 24;
      q.o.forEach((_, i) => { if (i !== q.a) h += wrapLines(letters[i] + '. ' + q.ex[i], ew - 36, fs - 1, 400).length * lh + gp; });
      return h;
    };
    if (measureEx(13.5, 17.5, 3) > exH - 12) { fontSize = 12; lineH = 15; gap = 2; }
    if (measureEx(fontSize, lineH, gap) > exH - 12) { fontSize = 11; lineH = 13.5; gap = 1.5; }

    let ey = exY + 42;
    ey += wrap('Jawaban: ' + letters[q.a] + ' (' + q.o[q.a] + ')', ex + 18, ey, ew - 36, { size: fontSize, weight: 700, color: C.rose, lh: lineH + 1 }) + 4;
    ey += wrap(q.ex[q.a], ex + 18, ey, ew - 36, { size: fontSize, lh: lineH + 1 }) + 8;
    text('Kenapa opsi lain salah:', ex + 18, ey + 10, { size: 11.5, weight: 700, color: C.sub }); ey += 18;
    q.o.forEach((_, i) => {
      if (i === q.a) return;
      ey += wrap(letters[i] + '. ' + q.ex[i], ex + 18, ey, ew - 36, { size: fontSize - 0.8, color: C.sub, lh: lineH }) + gap;
    });
  } else {
    text('Tips: tekan tombol A–E atau 1–5 di keyboard untuk menjawab cepat.', X + 24, Y + Hd - 42, { size: 12.5, color: C.dim });
  }

  const by = Y + Hd - 58;
  if (quiz.qi > 0 && ui.button('qprev', X + 24, by, 152, 42, '← Sebelumnya', { r: 10 })) quiz.qi--;
  if (picked != null) {
    const last2 = quiz.qi === Q.length - 1;
    if (ui.button('qnext', X + Wd - 204, by, 180, 42, last2 ? 'Lihat skor →' : 'Soal berikutnya →', { active: true, r: 10 })) {
      if (last2) finishQuiz(); else quiz.qi++;
    }
  }
}

/* ---------- loop ---------- */
function loop(now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; frameDt = dt;
  const sc = MOD.scenes[si];
  if (playing && !drawerOpen) t += dt * speed;
  const dur = sc.dur || 10; const p = clamp(t / dur, 0, 1);
  hoverClickable = false; tipQueue = null;

  const capK = !sc.quiz && Array.isArray(sc.caps) && sc.caps.length > 1
    ? Math.min(sc.caps.length - 1, Math.floor(p * sc.caps.length * 0.999)) : -1;
  const sig = sc.quiz ? quiz.mode + '|' + quiz.qi + '|' + quiz.picked[quiz.qi] : '';

  if (lastSi !== -1 && (capK !== lastCapK && capK >= 0 && lastCapK >= 0 && si === lastSi)) {
    capChangedAt = now;
    xfCapture(now, 0);
  } else if (lastSi !== -1 && sig !== lastSig && si === lastSi) {
    xfCapture(now, 0);
  }
  lastSi = si; lastCapK = capK; lastSig = sig;

  drawBG(now); drawTop();
  if (sc.quiz) { drawQuiz(now); }
  else {
    drawStageFrame(sc, p, now);
    ctx.save(); rr(STAGE.x, STAGE.y, STAGE.w, STAGE.h, 16); ctx.clip();
    try { sc.draw(G, p, t, S); } catch (e) { console.error(e); }
    ctx.restore();
    drawCaption(sc, p, now);
  }
  xfApply(now);
  drawBar(sc, now);
  drawDrawer();
  drawTip();

  canvas.style.cursor = hoverClickable ? 'pointer' : 'default';
  M.pressed = false; M.released = false;
  requestAnimationFrame(loop);
}

const G = {
  ctx, C, W, H, STAGE, CAP, M, ui, clamp, lerp, ease, seg, lin,
  hit, hitC, text, measure, wrap, wrapLines, rr, panel, pill,
  circle, ellipse, line, arrow, alpha, mix, rgba, rbc, cellBlob,
  font, mouth, tooth, person
};
window.G = G; window.defineModule = defineModule;
window.__end = () => { t = (MOD.scenes[si].dur || 10); };
window.__scene = i => enter(i);
window.__count = () => MOD.scenes.length;
window.__quiz = (mode, pick) => { quiz.mode = mode; if (pick != null) quiz.picked[quiz.qi] = pick; };
})();
