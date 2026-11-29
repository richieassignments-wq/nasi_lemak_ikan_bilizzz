/* IKGK 6 Animation Engine — single-canvas, immediate-mode UI */
(function () {
'use strict';
const W = 1280, H = 720;
const C = {
  bg: '#0B1120', bg2: '#111827', panel: '#1E293B', panel2: '#162033', border: '#334155',
  text: '#F1F5F9', sub: '#94A3B8', dim: '#64748B',
  maroon: '#7F1D1D', maroon2: '#B91C3C', rose: '#FDA4AF',
  ok: '#34D399', warn: '#FBBF24', bad: '#F87171'
};
const FONT = 'system-ui, "Segoe UI", Roboto, sans-serif';
const STAGE = { x: 20, y: 68, w: 1240, h: 478 };
const CAP = { x: 20, y: 554, w: 1240, h: 96 };
const BAR = { x: 20, y: 658, w: 1240, h: 50 };

let xf = null; // crossfade state (lihat bagian crossfade)
const canvas = document.createElement('canvas');
document.body.style.cssText = 'margin:0;background:#0B1120;overflow:hidden;';
document.body.appendChild(canvas);
const ctx = canvas.getContext('2d');
let dpr = 1, scale = 1, ox = 0, oy = 0;
function resize() {
  dpr = window.devicePixelRatio || 1;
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
const seg = (p, a, b) => ease(clamp((p - a) / (b - a), 0, 1));
const lin = (p, a, b) => clamp((p - a) / (b - a), 0, 1);

/* ---------- mouse ---------- */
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

/* ---------- drawing helpers ---------- */
function font(size, weight) { return (weight || 400) + ' ' + size + 'px ' + FONT; }
function text(s, x, y, o) {
  o = o || {};
  ctx.font = font(o.size || 16, o.weight);
  ctx.fillStyle = o.color || C.text;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.base || 'alphabetic';
  if (o.alpha != null) { ctx.save(); ctx.globalAlpha *= o.alpha; ctx.fillText(s, x, y); ctx.restore(); }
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
/* wrap: returns height used. supports **bold** segments per line (simple) */
function wrap(s, x, y, maxW, o) {
  o = o || {}; const size = o.size || 16, lh = o.lh || size * 1.4;
  const lines = wrapLines(s, maxW, size, o.weight);
  lines.forEach((l, i) => {
    let lx = x;
    if (o.align === 'center') lx = x + (maxW - measure(l, size, o.weight)) / 2;
    text(l, lx, y + i * lh, { size, color: o.color, weight: o.weight, alpha: o.alpha, base: 'top' });
  });
  return lines.length * lh;
}
function rr(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(x, y, w, h, o) {
  o = o || {};
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; }
  rr(x, y, w, h, o.r == null ? 14 : o.r);
  ctx.fillStyle = o.fill || C.panel; ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = o.lw || 1; ctx.strokeStyle = o.stroke || C.border; ctx.stroke();
  ctx.restore();
}
function pill(s, x, y, o) {
  o = o || {}; const size = o.size || 13; const pw = measure(s, size, 600) + 22; const ph = size + 12;
  const px = o.align === 'right' ? x - pw : o.align === 'center' ? x - pw / 2 : x;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  rr(px, y, pw, ph, ph / 2); ctx.fillStyle = o.fill || C.maroon; ctx.fill();
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.restore();
  text(s, px + pw / 2, y + ph / 2 + 1, { size, weight: 600, color: o.color || C.text, align: 'center', base: 'middle', alpha: o.alpha });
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
function arrow(x1, y1, x2, y2, o) {
  o = o || {}; const p = o.p == null ? 1 : o.p; if (p <= 0) return;
  const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p);
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  line(x1, y1, ex, ey, o.color || C.sub, o.lw || 2, o.dash);
  const a = Math.atan2(y2 - y1, x2 - x1), s = o.head || 9;
  ctx.beginPath(); ctx.moveTo(ex, ey);
  ctx.lineTo(ex - s * Math.cos(a - 0.45), ey - s * Math.sin(a - 0.45));
  ctx.lineTo(ex - s * Math.cos(a + 0.45), ey - s * Math.sin(a + 0.45)); ctx.closePath();
  ctx.fillStyle = o.color || C.sub; ctx.fill(); ctx.restore();
}
function alpha(a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1); fn(); ctx.restore(); }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',') + ')'; }
function rgba(h, a) { const A = hex2rgb(h); return 'rgba(' + A.join(',') + ',' + a + ')'; }

/* common biology glyphs */
function rbc(x, y, r, o) {
  o = o || {}; const col = o.color || '#C2414B';
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, mix(col, '#000000', 0.25)); g.addColorStop(0.55, col); g.addColorStop(1, mix(col, '#ffffff', 0.12));
  if (o.sickle) {
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.15, Math.PI * 1.85); ctx.arc(x + r * 0.55, y, r * 0.75, Math.PI * 1.7, Math.PI * 0.3, true); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
  } else { circle(x, y, r, g); }
  ctx.restore();
}
function cellBlob(x, y, r, fill, nucleus, o) {
  o = o || {};
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.beginPath();
  const n = 18, wob = o.wob || 0.06, ph = o.phase || 0;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2; const rr2 = r * (1 + wob * Math.sin(a * 3 + ph) + wob * 0.6 * Math.cos(a * 5 - ph));
    const px = x + Math.cos(a) * rr2, py = y + Math.sin(a) * rr2;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = o.stroke || 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.2; ctx.stroke();
  if (nucleus) circle(x + (o.nx || 0), y + (o.ny || 0), r * (o.nr || 0.42), nucleus);
  ctx.restore();
}

/* open mouth, front view. returns anchor points */
function mouth(cx, cy, s, o) {
  o = o || {}; s = s || 1;
  const lip = o.lip || '#B4535E', muc = o.mucosa || '#7A2E3A', tongueC = o.tongue || '#C9636E', ging = o.gingiva || '#D07C84';
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  // outer lips
  ctx.beginPath(); ctx.ellipse(0, 0, 190, 120, 0, 0, Math.PI * 2); ctx.fillStyle = lip; ctx.fill();
  // oral cavity
  ctx.beginPath(); ctx.ellipse(0, 0, 165, 98, 0, 0, Math.PI * 2); ctx.fillStyle = '#3B0F17'; ctx.fill();
  // palate
  ctx.beginPath(); ctx.ellipse(0, -40, 120, 42, 0, Math.PI, 0); ctx.fillStyle = o.palate || muc; ctx.fill();
  // buccal mucosa sides
  ctx.fillStyle = o.buccal || muc;
  ctx.beginPath(); ctx.ellipse(-140, 0, 22, 60, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(140, 0, 22, 60, 0, 0, Math.PI * 2); ctx.fill();
  // upper gingiva + teeth
  ctx.beginPath(); ctx.ellipse(0, -72, 150, 34, 0, 0, Math.PI); ctx.fillStyle = o.gingivaU || ging; ctx.fill();
  for (let i = -5; i <= 5; i++) { const x = i * 24; const h = 30 - Math.abs(i) * 1.5; rr(x - 10, -76 + Math.abs(i) * 2, 20, h, 5); ctx.fillStyle = '#EEE8DC'; ctx.fill(); }
  // lower gingiva + teeth
  ctx.beginPath(); ctx.ellipse(0, 74, 150, 30, 0, Math.PI, Math.PI * 2); ctx.fillStyle = o.gingivaL || ging; ctx.fill();
  for (let i = -5; i <= 5; i++) { const x = i * 24; const h = 24 - Math.abs(i) * 1.2; rr(x - 9, 74 - h - Math.abs(i) * 1.5, 18, h, 5); ctx.fillStyle = '#EEE8DC'; ctx.fill(); }
  // tongue
  ctx.beginPath(); ctx.ellipse(0, 18, 100, 46, 0, 0, Math.PI * 2); ctx.fillStyle = tongueC; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 46); ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  const P = (x, y) => [cx + x * s, cy + y * s];
  return { corner: P(-182, 0), cornerR: P(182, 0), tongue: P(30, 18), tongueL: P(-80, 22), tongueR: P(80, 22), palate: P(0, -48), gingU: P(-60, -62), gingL: P(60, 66), buccal: P(-140, 0), buccalR: P(140, 0), lipU: P(0, -108), lipL: P(0, 108) };
}
function tooth(x, y, w, h, o) {
  o = o || {};
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.quadraticCurveTo(-w / 2, -h * 0.45, -w * 0.35, -h * 0.5); ctx.lineTo(w * 0.35, -h * 0.5); ctx.quadraticCurveTo(w / 2, -h * 0.45, w / 2, 0);
  ctx.lineTo(w * 0.28, h * 0.5); ctx.lineTo(w * 0.08, h * 0.5); ctx.lineTo(0, h * 0.15); ctx.lineTo(-w * 0.08, h * 0.5); ctx.lineTo(-w * 0.28, h * 0.5); ctx.closePath();
  ctx.fillStyle = o.fill || '#EEE8DC'; ctx.fill(); ctx.strokeStyle = o.stroke || 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}
function person(x, y, s, o) {
  o = o || {}; const col = o.color || C.sub;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  circle(0, -58, 18, col);
  rr(-24, -36, 48, 62, 18); ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}

/* ---------- UI (immediate mode) ---------- */
let hoverClickable = false; let tipQueue = null; const ui = { state: {} };
ui.button = function (id, x, y, w, h, label, o) {
  o = o || {};
  const hov = !o.disabled && hit(x, y, w, h); if (hov) hoverClickable = true;
  const active = o.active;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  rr(x, y, w, h, o.r == null ? 10 : o.r);
  ctx.fillStyle = o.fill || (active ? C.maroon : hov ? '#273449' : C.panel); ctx.fill();
  ctx.strokeStyle = o.stroke || (active ? C.maroon2 : hov ? '#475569' : C.border); ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
  if (label) {
    const ls = wrapLines(label, w - 14, o.size || 14, o.weight || 600);
    const lh = (o.size || 14) * 1.25; const y0 = y + h / 2 - (ls.length - 1) * lh / 2;
    ls.forEach((l, i) => text(l, x + w / 2, y0 + i * lh + 1, { size: o.size || 14, weight: o.weight || 600, align: 'center', base: 'middle', color: o.disabled ? C.dim : (o.color || C.text), alpha: o.alpha }));
  }
  return hov && M.pressed && !o.disabled ? (M.pressed = false, true) : false;
};
ui.slider = function (id, x, y, w, min, max, val, o) {
  o = o || {}; const st = ui.state[id] || (ui.state[id] = { v: val, drag: false });
  const h = 34, ty = y + 22;
  if (M.pressed && hit(x - 8, ty - 12, w + 16, 24)) { st.drag = true; M.pressed = false; }
  if (!M.down) st.drag = false;
  if (st.drag) { let v = min + clamp((M.x - x) / w, 0, 1) * (max - min); if (o.step) v = Math.round(v / o.step) * o.step; st.v = clamp(v, min, max); }
  if (hit(x - 8, ty - 12, w + 16, 24)) hoverClickable = true;
  const f = (st.v - min) / (max - min);
  if (o.label) text(o.label, x, y + 10, { size: 13, color: C.sub, weight: 600 });
  if (o.fmt) text(o.fmt(st.v), x + w, y + 10, { size: 14, color: C.rose, weight: 700, align: 'right' });
  if (o.bands) o.bands.forEach(b => { ctx.fillStyle = rgba(b[2], 0.35); rr(x + (b[0] - min) / (max - min) * w, ty - 3, (b[1] - b[0]) / (max - min) * w, 6, 2); ctx.fill(); });
  else { rr(x, ty - 3, w, 6, 3); ctx.fillStyle = C.border; ctx.fill(); }
  rr(x, ty - 3, w * f, 6, 3); ctx.fillStyle = o.bands ? 'rgba(255,255,255,0.0)' : C.maroon2; ctx.fill();
  circle(x + w * f, ty, 9, C.text, C.maroon2, 3);
  return st.v;
};
ui.set = function (id, v) { (ui.state[id] || (ui.state[id] = {})).v = v; };
ui.tip = function (x, y, msg, o) {
  o = o || {};
  const t = performance.now() / 600;
  circle(x, y, 7 + Math.sin(t) * 1.2, rgba(C.maroon2, 0.35)); circle(x, y, 4.5, C.maroon2, C.rose, 1.2);
  if (hitC(x, y, o.r || 14)) { tipQueue = { x, y, msg }; }
};
ui.drag = function (items, o) {
  /* items: {id,x,y,w,h, hx,hy (home)}; returns released item or null */
  o = o || {}; let rel = null;
  if (M.pressed) { for (let i = items.length - 1; i >= 0; i--) { const it = items[i]; if (!it.locked && hit(it.x, it.y, it.w, it.h)) { ui._drag = { it, dx: M.x - it.x, dy: M.y - it.y }; M.pressed = false; break; } } }
  items.forEach(it => { if (!it.locked && hit(it.x, it.y, it.w, it.h)) hoverClickable = true; });
  if (ui._drag && items.includes(ui._drag.it)) {
    const d = ui._drag; d.it.x = M.x - d.dx; d.it.y = M.y - d.dy; d.it.dragging = true;
    if (!M.down) { d.it.dragging = false; rel = d.it; ui._drag = null; }
  }
  return rel;
};
function drawTip() {
  if (!tipQueue) return;
  const { x, y, msg } = tipQueue; const mw = 300;
  const ls = wrapLines(msg, mw - 24, 14); const h = ls.length * 19 + 20;
  let tx = x + 16, ty = y - h - 10; if (tx + mw > W - 10) tx = x - mw - 16; if (ty < 10) ty = y + 16;
  panel(tx, ty, mw, h, { fill: '#0F172A', stroke: C.maroon2, r: 10 });
  ls.forEach((l, i) => text(l, tx + 12, ty + 12 + i * 19, { size: 14, base: 'top' }));
}

/* ---------- crossfade: haluskan perpindahan scene, fase narasi, dan klik besar ---------- */
const REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const snap = document.createElement('canvas'), sctx = snap.getContext('2d');
const tA = document.createElement('canvas'), tB = document.createElement('canvas');
tA.width = tB.width = 96; tA.height = tB.height = 48;
const tAc = tA.getContext('2d', { willReadFrequently: true }), tBc = tB.getContext('2d', { willReadFrequently: true });
const XF = { y0: 62, y1: 652, dur: 380, minChange: 0.05 };
let lastSi = -1, lastCapK = -1, lastSig = '';
function xfRect() {
  const sx = Math.max(0, Math.round(ox * dpr)), sy = Math.max(0, Math.round((oy + XF.y0 * scale) * dpr));
  const sw = Math.min(canvas.width - sx, Math.round(W * scale * dpr)), sh = Math.min(canvas.height - sy, Math.round((XF.y1 - XF.y0) * scale * dpr));
  return { sx, sy, sw, sh };
}
function xfCapture(now) {
  if (REDUCE) return;
  const r = xfRect(); if (r.sw < 16 || r.sh < 16) return;
  snap.width = r.sw; snap.height = r.sh;
  sctx.drawImage(canvas, r.sx, r.sy, r.sw, r.sh, 0, 0, r.sw, r.sh);
  xf = { t0: now, check: 3, on: false, r };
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
    for (let i = 0; i < a.length; i += 4) { if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; }
    if (window.__xfdebug) window.__xfdebug.push(+(n / (96 * 48)).toFixed(3));
    if (n / (96 * 48) < XF.minChange) return;
    xf.on = true; xf.t0 = now;
  }
  const k = (now - xf.t0) / XF.dur;
  if (k >= 1) { xf = null; return; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - ease(k);
  ctx.drawImage(snap, 0, 0, r.sw, r.sh, r.sx, r.sy, r.sw, r.sh); ctx.restore();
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

/* ---------- module + scene manager ---------- */
let MOD = null, si = 0, t = 0, playing = true, speed = 1, last = 0, sceneStart = 0;
const S = {}; // shared module state
const quiz = { mode: 'list', qi: 0, picked: {}, score: 0 };

function defineModule(m) {
  MOD = m; balanceQuiz(m); m.scenes.push({ title: 'Cek Ingatan', quiz: true, dur: 1 });
  document.title = m.code + ' · ' + m.title;
  enter(0); requestAnimationFrame(loop);
}
function enter(i) {
  si = clamp(i, 0, MOD.scenes.length - 1); t = 0; playing = true; ui._drag = null;
  const sc = MOD.scenes[si];
  if (sc.init) sc.init(S);
  if (sc.quiz) { quiz.mode = 'list'; quiz.qi = 0; }
}
window.addEventListener('keydown', e => {
  if (!MOD) return;
  if (e.key === 'ArrowRight') enter(si + 1);
  else if (e.key === 'ArrowLeft') enter(si - 1);
  else if (e.key === ' ') { playing = !playing; e.preventDefault(); }
  else if (e.key === 'r' || e.key === 'R') enter(si);
});

function drawBG() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 50, W / 2, H * 0.42, W * 0.7);
  g.addColorStop(0, C.bg2); g.addColorStop(1, C.bg); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function drawTop() {
  text(MOD.code, 24, 40, { size: 15, weight: 700, color: C.rose });
  const cw = measure(MOD.code, 15, 700);
  text(MOD.title, 24 + cw + 14, 40, { size: 20, weight: 600 });
  pill('SK ' + MOD.sk + ' · ' + MOD.skName, W - 24, 18, { align: 'right', size: 13 });
  if (ui.button('hub', W - 24 - measure('SK ' + MOD.sk + ' · ' + MOD.skName, 13, 600) - 22 - 128, 16, 116, 30, 'Daftar modul', { size: 12 })) { location.href = 'menu.html'; }
  line(20, 60, W - 20, 60, C.border, 1);
}
function drawStageFrame(sc) {
  panel(STAGE.x, STAGE.y, STAGE.w, STAGE.h, { fill: 'rgba(17,24,39,0.55)', shadow: false });
  text((si + 1) + '. ' + sc.title, STAGE.x + 22, STAGE.y + 38, { size: 26, weight: 600 });
  line(STAGE.x + 22, STAGE.y + 52, STAGE.x + 22 + 60, STAGE.y + 52, C.maroon2, 3);
}
function drawCaption(sc, p) {
  panel(CAP.x, CAP.y, CAP.w, CAP.h, { fill: C.panel });
  const caps = typeof sc.caps === 'function' ? sc.caps(S, p) : sc.caps;
  let msg = '';
  if (Array.isArray(caps)) { const k = Math.min(caps.length - 1, Math.floor(p * caps.length * 0.999)); msg = caps[Math.max(0, k)]; }
  else msg = caps || '';
  const left = sc.ask ? 860 : 1200;
  wrap(msg, CAP.x + 20, CAP.y + 14, left, { size: 17, lh: 23 });
  if (sc.ask) {
    line(CAP.x + 900, CAP.y + 14, CAP.x + 900, CAP.y + CAP.h - 14, C.border, 1);
    text('INGAT-INGAT (dijawab di akhir)', CAP.x + 918, CAP.y + 24, { size: 11, weight: 700, color: C.rose });
    wrap(sc.ask, CAP.x + 918, CAP.y + 32, 300, { size: 14, color: C.sub, lh: 18 });
  }
  if (Array.isArray(caps) && caps.length > 1) {
    for (let i = 0; i < caps.length; i++) {
      const k = Math.floor(p * caps.length * 0.999);
      circle(CAP.x + 22 + i * 12, CAP.y + CAP.h - 12, 3, i <= k ? C.maroon2 : C.border);
    }
  }
}
function icon(kind, x, y, col) {
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 2.2;
  if (kind === 'prev' || kind === 'next') {
    const d = kind === 'prev' ? -1 : 1; ctx.beginPath(); ctx.moveTo(x - 5 * d, y - 7); ctx.lineTo(x + 5 * d, y); ctx.lineTo(x - 5 * d, y + 7); ctx.stroke();
  } else if (kind === 'play') { ctx.beginPath(); ctx.moveTo(x - 5, y - 8); ctx.lineTo(x + 8, y); ctx.lineTo(x - 5, y + 8); ctx.closePath(); ctx.fill(); }
  else if (kind === 'pause') { ctx.fillRect(x - 6, y - 7, 4, 14); ctx.fillRect(x + 2, y - 7, 4, 14); }
  else if (kind === 'redo') { ctx.beginPath(); ctx.arc(x, y, 7, -Math.PI * 0.3, Math.PI * 1.4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 5, y - 9); ctx.lineTo(x + 7, y - 3); ctx.lineTo(x + 1, y - 3); ctx.fill(); }
}
function drawBar(sc) {
  const y = BAR.y + 6, h = 38;
  if (ui.button('prev', BAR.x, y, 130, h, '', {})) enter(si - 1);
  icon('prev', BAR.x + 22, y + h / 2, C.text); text('Sebelumnya', BAR.x + 36, y + h / 2 + 1, { size: 14, weight: 600, base: 'middle' });
  if (ui.button('play', BAR.x + 140, y, 48, h, '', { active: playing })) playing = !playing;
  icon(playing ? 'pause' : 'play', BAR.x + 164, y + h / 2, C.text);
  const done = !sc.quiz && t >= (sc.dur || 10) / 1;
  const pulse = done && si < MOD.scenes.length - 1 ? 0.5 + 0.5 * Math.sin(performance.now() / 250) : 0;
  if (ui.button('next', BAR.x + 198, y, 130, h, '', { fill: pulse ? mix(C.panel, C.maroon, pulse) : null })) enter(si + 1);
  text('Berikutnya', BAR.x + 214, y + h / 2 + 1, { size: 14, weight: 600, base: 'middle' }); icon('next', BAR.x + 310, y + h / 2, C.text);
  if (ui.button('redo', BAR.x + 338, y, 48, h, '', {})) enter(si);
  icon('redo', BAR.x + 362, y + h / 2, C.text);
  speed = ui.slider('speed', BAR.x + 410, y - 8, 140, 0.5, 2, 1, { step: 0.25, label: 'Kecepatan', fmt: v => v.toFixed(2).replace(/0$/, '') + 'x' });
  // scene dots
  const n = MOD.scenes.length, dx = 26, x0 = BAR.x + BAR.w - n * dx;
  for (let i = 0; i < n; i++) {
    const cx = x0 + i * dx + 10, cy = y + h / 2; const hov = hitC(cx, cy, 10);
    if (hov) { hoverClickable = true; tipQueue = { x: cx, y: cy - 6, msg: (i + 1) + '. ' + MOD.scenes[i].title }; }
    circle(cx, cy, i === si ? 8 : 6, i === si ? C.maroon2 : i < si ? C.maroon : C.panel, i === si ? C.rose : C.border, 1.5);
    if (hov && M.pressed) { M.pressed = false; enter(i); }
  }
  // progress line
  if (!sc.quiz) { const p = clamp(t / (sc.dur || 10), 0, 1); rr(BAR.x + 590, y + h / 2 - 2, 180, 4, 2); ctx.fillStyle = C.border; ctx.fill(); rr(BAR.x + 590, y + h / 2 - 2, 180 * p, 4, 2); ctx.fillStyle = C.maroon2; ctx.fill(); text(sc.interactive ? 'Coba sendiri' : 'Scene ' + (si + 1) + '/' + n, BAR.x + 590, y + h / 2 + 18, { size: 11, color: C.dim }); }
}

/* ---------- quiz ---------- */
function allQuestions() { return MOD.quiz || []; }
function drawQuiz() {
  const Q = allQuestions(); const X = STAGE.x, Y = STAGE.y, Wd = STAGE.w, Hd = STAGE.h + CAP.h + 8;
  panel(X, Y, Wd, Hd, { fill: 'rgba(17,24,39,0.6)', shadow: false });
  text((si + 1) + '. Cek Ingatan', X + 22, Y + 38, { size: 26, weight: 600 });
  line(X + 22, Y + 52, X + 82, Y + 52, C.maroon2, 3);
  if (quiz.mode === 'list') {
    text('Ini semua pertanyaan dari tiap scene. Baca dulu semuanya, coba jawab di kepala, lalu mulai menjawab satu per satu.', X + 22, Y + 80, { size: 16, color: C.sub });
    let yy = Y + 104;
    Q.forEach((q, i) => {
      const hgt = wrapLines((i + 1) + '. ' + q.q, Wd - 80, 16).length * 22;
      if (yy + hgt < Y + Hd - 70) { wrap((i + 1) + '. ' + q.q, X + 30, yy, Wd - 80, { size: 16, lh: 22 }); }
      yy += hgt + 8;
    });
    if (ui.button('qstart', X + Wd - 220, Y + Hd - 60, 196, 44, 'Mulai jawab', { active: true, size: 16 })) { quiz.mode = 'q'; quiz.qi = 0; quiz.picked = {}; }
    return;
  }
  if (quiz.mode === 'end') {
    const sc = Q.filter((q, i) => quiz.picked[i] === q.a).length;
    text('Skor kamu', X + Wd / 2, Y + 150, { size: 20, color: C.sub, align: 'center' });
    text(sc + ' / ' + Q.length, X + Wd / 2, Y + 230, { size: 72, weight: 700, color: sc / Q.length >= 0.8 ? C.ok : sc / Q.length >= 0.5 ? C.warn : C.bad, align: 'center' });
    const msg = sc === Q.length ? 'Mantap, semua benar.' : sc / Q.length >= 0.6 ? 'Sudah bagus. Ulangi scene dari soal yang salah.' : 'Masih perlu diulang. Putar lagi modulnya pelan-pelan.';
    text(msg, X + Wd / 2, Y + 280, { size: 18, align: 'center' });
    let yy = Y + 320; const wrong = Q.map((q, i) => i).filter(i => quiz.picked[i] !== Q[i].a);
    if (wrong.length) text('Soal yang salah: ' + wrong.map(i => i + 1).join(', '), X + Wd / 2, yy, { size: 15, color: C.sub, align: 'center' });
    if (ui.button('qrev', X + Wd / 2 - 330, Y + Hd - 80, 200, 46, 'Bahas ulang soal', {})) { quiz.mode = 'q'; quiz.qi = 0; quiz.review = true; }
    if (ui.button('qretry', X + Wd / 2 - 100, Y + Hd - 80, 200, 46, 'Jawab ulang', {})) { quiz.mode = 'q'; quiz.qi = 0; quiz.picked = {}; quiz.review = false; }
    if (ui.button('qrestart', X + Wd / 2 + 130, Y + Hd - 80, 200, 46, 'Ulangi modul', { active: true })) { quiz.picked = {}; quiz.review = false; enter(0); }
    return;
  }
  const q = Q[quiz.qi]; const picked = quiz.picked[quiz.qi];
  text('Soal ' + (quiz.qi + 1) + ' dari ' + Q.length, X + Wd - 24, Y + 38, { size: 14, color: C.sub, align: 'right' });
  let yy = Y + 74; yy += wrap(q.q, X + 24, yy, Wd - 48, { size: 19, weight: 600, lh: 26 }) + 12;
  const letters = 'abcde'; const colW = picked == null ? Wd - 48 : 560;
  q.o.forEach((opt, i) => {
    const hh = Math.max(40, wrapLines(letters[i] + '. ' + opt, colW - 30, 15).length * 20 + 14);
    let fill = null, stroke = null;
    if (picked != null) { if (i === q.a) { fill = rgba(C.ok, 0.18); stroke = C.ok; } else if (i === picked) { fill = rgba(C.bad, 0.18); stroke = C.bad; } }
    const clicked = ui.button('opt' + i, X + 24, yy, colW, hh, '', { fill, stroke, disabled: picked != null });
    wrap(letters[i] + '. ' + opt, X + 40, yy + 9, colW - 30, { size: 15, lh: 20, color: picked != null && i !== q.a && i !== picked ? C.sub : C.text });
    if (clicked) quiz.picked[quiz.qi] = i;
    yy += hh + 8;
  });
  if (picked != null) {
    const ex = X + 600, ew = Wd - 624; const exY = Y + 74 + wrapLines(q.q, Wd - 48, 19, 600).length * 26 + 12;
    panel(ex, exY, ew, Y + Hd - 76 - exY, { fill: C.panel2 });
    const ok = picked === q.a;
    text(ok ? 'Benar' : 'Kurang tepat', ex + 18, exY + 30, { size: 18, weight: 700, color: ok ? C.ok : C.bad });
    let ey = exY + 44;
    ey += wrap('Jawaban: ' + letters[q.a] + ' (' + q.o[q.a] + ')', ex + 18, ey, ew - 36, { size: 14, weight: 700, color: C.rose, lh: 19 }) + 4;
    ey += wrap(q.ex[q.a], ex + 18, ey, ew - 36, { size: 14, lh: 19 }) + 8;
    text('Kenapa yang lain salah', ex + 18, ey + 10, { size: 12, weight: 700, color: C.sub }); ey += 18;
    q.o.forEach((o2, i) => { if (i === q.a) return; ey += wrap(letters[i] + '. ' + q.ex[i], ex + 18, ey, ew - 36, { size: 13, color: C.sub, lh: 17 }) + 3; });
  }
  const by = Y + Hd - 60;
  if (quiz.qi > 0 && ui.button('qprev', X + 24, by, 150, 42, 'Soal sebelumnya', {})) quiz.qi--;
  if (picked != null) {
    const last2 = quiz.qi === Q.length - 1;
    if (ui.button('qnext', X + Wd - 200, by, 176, 42, last2 ? 'Lihat skor' : 'Soal berikutnya', { active: true })) { if (last2) quiz.mode = 'end'; else quiz.qi++; }
  }
}

/* ---------- loop ---------- */
function loop(now) {
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
  const sc = MOD.scenes[si];
  if (playing) t += dt * speed;
  const dur = sc.dur || 10; const p = clamp(t / dur, 0, 1);
  hoverClickable = false; tipQueue = null;
  const capK = !sc.quiz && Array.isArray(sc.caps) && sc.caps.length > 1 ? Math.min(sc.caps.length - 1, Math.floor(p * sc.caps.length * 0.999)) : -1;
  const sig = sc.quiz ? quiz.mode + '|' + quiz.qi + '|' + quiz.picked[quiz.qi] : '';
  if (lastSi !== -1 && (si !== lastSi || (capK !== lastCapK && capK >= 0 && lastCapK >= 0) || sig !== lastSig || M.pressed)) xfCapture(now);
  lastSi = si; lastCapK = capK; lastSig = sig;
  drawBG(); drawTop();
  if (sc.quiz) { drawQuiz(); }
  else {
    drawStageFrame(sc);
    ctx.save(); rr(STAGE.x, STAGE.y, STAGE.w, STAGE.h, 14); ctx.clip();
    try { sc.draw(G, p, t, S); } catch (e) { console.error(e); }
    ctx.restore();
    drawCaption(sc, p);
  }
  xfApply(now);
  drawBar(sc);
  drawTip();
  canvas.style.cursor = hoverClickable ? 'pointer' : 'default';
  M.pressed = false; M.released = false;
  requestAnimationFrame(loop);
}

const G = { ctx, C, W, H, STAGE, CAP, M, ui, clamp, lerp, ease, seg, lin, hit, hitC, text, measure, wrap, wrapLines, rr, panel, pill, circle, ellipse, line, arrow, alpha, mix, rgba, rbc, cellBlob, font, mouth, tooth, person };
window.G = G; window.defineModule = defineModule;
window.__end = () => { t = (MOD.scenes[si].dur || 10); };
window.__scene = i => enter(i);
window.__count = () => MOD.scenes.length;
window.__quiz = (mode, pick) => { quiz.mode = mode; if (pick != null) quiz.picked[quiz.qi] = pick; };
})();
