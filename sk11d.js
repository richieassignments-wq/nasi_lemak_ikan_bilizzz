const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, mouth, measure } = G;

const K = { gum: '#E08A93', lip: '#B4535E', dark: '#3B0F17', tongue: '#C9636E', palate: '#C46F7A', tooth: '#EEE8DC', white: '#F8FAFC', red: '#DC2626', purple: '#7E22CE', necro: '#3F3A36', skin: '#B9846A' };

function card(x, y, w, h, title, body, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.fill || (o.on ? '#2A1A24' : C.panel), stroke: o.stroke || (o.on ? (o.col || C.maroon2) : C.border) });
  text(title, x + 16, y + 26, { size: o.ts || 15, weight: 700, color: o.col || C.rose });
  if (body) wrap(body, x + 16, y + 38, w - 32, { size: o.bs || 13, lh: (o.bs || 13) + 4, color: o.bc || C.text });
}
function bullets(list, x, y, w, o) {
  o = o || {}; const size = o.size || 15, lh = o.lh || size + 5;
  list.forEach(l => { circle(x + 5, y + size * 0.6, 4, o.dot || C.maroon2); y += wrap(l, x + 18, y, w - 18, { size, lh, color: o.color }) + (o.gap || 6); });
  return y;
}
function lab(t, x, y, o) {
  o = o || {}; const sz = o.size || 13, w = measure(t, sz, 700) + 12, al = o.align || 'center';
  const x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w + 6 : x - 6;
  rr(x0, y - sz - 2, w, sz + 10, 6); ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.fill();
  text(t, x, y, { size: sz, weight: 700, color: o.color || C.rose, align: al });
}
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function blob(x, y, r, fill, seed, o) {
  o = o || {}; ctx.beginPath();
  for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; const rr2 = r * (1 + 0.16 * Math.sin(a * 3 + seed) + 0.08 * Math.cos(a * 5 + seed * 2)); const px = x + Math.cos(a) * rr2 * (o.sx || 1), py = y + Math.sin(a) * rr2 * (o.sy || 1); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.lw || 1.5; ctx.stroke(); }
}

/* ---------- tampilan lidah (dorsum, dilihat dari atas) ---------- */
const THRUSH = [[-40, -40, 16], [22, -72, 12], [46, -10, 18], [-18, 22, 14], [30, 52, 15], [-48, 72, 12], [2, 104, 11], [-62, -4, 10], [62, 34, 10], [-6, -88, 10]];
const thw = y => 118 * Math.sqrt(Math.max(0, 1 - ((y - 10) / 160) ** 2));
function viewTongue(cx, cy, s, o) {
  o = o || {};
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.save(); ctx.beginPath(); ctx.rect(-200, -122, 400, 320); ctx.clip();
  ellipse(0, 10, 118, 160, 0, K.tongue, '#9F3B48', 3);
  for (let i = 0; i < 80; i++) { const y = -112 + rnd(i + 99) * 262; const hw = thw(y) * 0.85; circle((rnd(i) - 0.5) * 2 * hw, y, 2, '#B5525D'); }
  ctx.restore();
  const g = ctx.createLinearGradient(0, -124, 0, -84); g.addColorStop(0, K.dark); g.addColorStop(1, 'rgba(59,15,23,0)'); ctx.fillStyle = g; ctx.fillRect(-125, -124, 250, 42);
  line(0, -105, 0, 125, 'rgba(0,0,0,0.18)', 3);
  if (o.erit) alpha(o.erit, () => { [[-35, -30, 26], [30, 10, 30], [-10, 70, 22]].forEach((e, i) => blob(e[0], e[1], e[2], rgba(K.red, 0.55), i)); });
  if (o.mrg) alpha(o.mrg, () => { ctx.beginPath(); ctx.moveTo(0, -95); ctx.lineTo(26, -60); ctx.lineTo(0, -25); ctx.lineTo(-26, -60); ctx.closePath(); ctx.fillStyle = rgba(K.red, 0.75); ctx.fill(); });
  if (o.thrush) THRUSH.forEach((sp, i) => { const a = Array.isArray(o.thrush) ? o.thrush[i] : o.thrush; if (a > 0.01) alpha(a, () => { blob(sp[0], sp[1], sp[2], K.white, i, { stroke: '#CBD5E1', lw: 1 }); circle(sp[0] + sp[2] * 0.7, sp[1] - sp[2] * 0.4, sp[2] * 0.4, K.white); }); });
  if (o.ohl) alpha(o.ohl, () => {
    for (let y = -78; y <= 96; y += 9) [-1, 1].forEach(sd => { const x0 = sd * thw(y); const wob = 4 * Math.sin(y * 0.7); line(x0 - sd * (26 + wob), y, x0 - sd * 3, y + 2, '#F1F5F9', 4); });
  });
  ctx.restore();
}

/* ---------- tampilan palatum (lengkung atas, dilihat dari bawah) ---------- */
function archPt(a) { return [150 * Math.cos(a), 30 + 165 * Math.sin(a)]; }
function viewPalate(cx, cy, s, o) {
  o = o || {};
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ellipse(0, 20, 215, 195, 0, K.dark);
  ellipse(0, 118, 118, 60, 0, '#A8505C');
  [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 60, 95); ctx.quadraticCurveTo(sd * 105, 140, sd * 78, 185); ctx.strokeStyle = '#8E3B48'; ctx.lineWidth = 10; ctx.stroke(); });
  ellipse(0, 162, 13, 22, 0, '#A8505C', '#8E3B48', 2);
  ellipse(0, -8, 128, 125, 0, K.palate);
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-60 + i * 4, -92 + i * 14); ctx.quadraticCurveTo(0, -80 + i * 14, 60 - i * 4, -92 + i * 14); ctx.strokeStyle = 'rgba(0,0,0,0.13)'; ctx.lineWidth = 3; ctx.stroke(); }
  line(0, -110, 0, 80, 'rgba(0,0,0,0.12)', 2);
  if (o.erit) alpha(o.erit, () => { for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(0, -10, 18 + i * 13, 12 + i * 10, 0, 0, Math.PI * 2); ctx.strokeStyle = rgba(K.red, 0.75 - i * 0.07); ctx.lineWidth = 5; ctx.stroke(); } });
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const p = archPt(Math.PI * (0.9 + 1.2 * i / 40)); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
  ctx.strokeStyle = K.gum; ctx.lineWidth = 48; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineCap = 'butt';
  for (let i = 0; i < 14; i++) { const a = Math.PI * (0.93 + 1.14 * i / 13); const p = archPt(a); const r = 10 + 9 * Math.abs(i - 6.5) / 6.5; circle(p[0], p[1], r, K.tooth, 'rgba(0,0,0,0.25)', 1.2); }
  if (o.kap) { const st = o.kap; alpha(Math.min(1, st + 0.4), () => { blob(38, -28, 14 + st * 9, mix('#9F1239', '#581C87', 0.5), 2, { stroke: '#3B0764', lw: 2 }); if (st > 2.3) blob(38, -28, 8, '#B91C1C', 4); }); }
  if (o.lymph) alpha(o.lymph, () => {
    const g2 = o.grow == null ? 1 : o.grow;
    blob(-118, 56, 34 * g2, '#D9737E', 1, { stroke: '#7F1D1D', lw: 2, sy: 1.25 });
    blob(-78, 140, 26 * g2, '#D9737E', 3, { stroke: '#7F1D1D', lw: 2 });
    if (g2 > 0.6) { blob(-112, 62, 9 * g2, '#FDE68A', 2); }
  });
  ctx.restore();
}

/* ---------- tampilan depan: bibir terbuka, gigi anterior ---------- */
const UX = [-110, -68, -23, 23, 68, 110], UW = [38, 42, 46, 46, 42, 38], UH = [50, 55, 60, 60, 55, 50];
const LX = [-90, -54, -18, 18, 54, 90];
function viewFront(cx, cy, s, o) {
  o = o || {};
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ellipse(0, 0, 232, 136, 0, K.lip);
  ellipse(0, 0, 202, 106, 0, K.dark);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 202, 106, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = K.gum; ctx.fillRect(-210, -112, 420, 50); ctx.fillRect(-210, 62, 420, 50);
  UX.forEach((x, i) => { rr(x - UW[i] / 2, -66, UW[i], UH[i], 9); ctx.fillStyle = K.tooth; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1.2; ctx.stroke(); });
  LX.forEach((x, i) => { const h = 52 - Math.abs(i - 2.5) * 2; rr(x - 17, 68 - h, 34, h, 8); ctx.fillStyle = K.tooth; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.stroke(); });
  const UG = [], LG = [];
  for (let i = 0; i < 5; i++) UG.push((UX[i] + UX[i + 1]) / 2);
  for (let i = 0; i < 5; i++) LG.push((LX[i] + LX[i + 1]) / 2);
  const pap = (x, y0, tip) => { ctx.beginPath(); ctx.moveTo(x - 10, y0); ctx.lineTo(x + 10, y0); ctx.lineTo(x, tip); ctx.closePath(); ctx.fillStyle = K.gum; ctx.fill(); };
  UG.forEach(x => pap(x, -64, -42)); LG.forEach(x => pap(x, 64, 44));
  if (o.lge) alpha(o.lge, () => {
    ctx.strokeStyle = K.red; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-210, -63); UG.forEach(x => { ctx.lineTo(x - 10, -63); ctx.lineTo(x, -42); ctx.lineTo(x + 10, -63); }); ctx.lineTo(210, -63); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-210, 63); LG.forEach(x => { ctx.lineTo(x - 10, 63); ctx.lineTo(x, 44); ctx.lineTo(x + 10, 63); }); ctx.lineTo(210, 63); ctx.stroke();
  });
  if (o.nug) alpha(o.nug, () => {
    UG.forEach((x, i) => { if (i === 4) return; ellipse(x, -52, 12, 10, 0, rgba(K.red, 0.7)); ellipse(x, -50, 8, 8, 0, K.necro); });
    LG.forEach((x, i) => { if (i % 2) return; ellipse(x, 52, 11, 9, 0, rgba(K.red, 0.7)); ellipse(x, 51, 7, 7, 0, K.necro); });
  });
  if (o.kap) { const st = o.kap; alpha(Math.min(1, st + 0.4), () => { blob(-46, -84, 10 + st * 7, mix('#9F1239', '#581C87', 0.5), 2, { stroke: '#3B0764', lw: 2 }); if (st > 2.3) blob(-46, -80, 6, '#B91C1C', 4); }); }
  if (o.lymph) alpha(o.lymph, () => blob(150, -78, 30, '#D9737E', 1, { stroke: '#7F1D1D', lw: 2 }));
  ctx.restore();
  if (o.keil) alpha(o.keil, () => [-1, 1].forEach(sd => { ellipse(sd * 222, 0, 16, 12, 0, rgba(K.red, 0.6)); [-8, 0, 8].forEach(d => line(sd * 210, d * 0.4, sd * 240, d, '#7F1D1D', 2.5)); }));
  if (o.ulc) alpha(o.ulc, () => { ellipse(-150, 0, 22, 14, 0, rgba(K.red, 0.6)); ellipse(-150, 0, 14, 8, 0, '#E7D9A8'); });
  ctx.restore();
}

/* ---------- tampilan wajah ---------- */
function viewFace(cx, cy, s, o) {
  o = o || {};
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  rr(-55, 110, 110, 120, 20); ctx.fillStyle = mix(K.skin, '#000000', 0.12); ctx.fill();
  [-1, 1].forEach(sd => ellipse(sd * 120, 0, 18, 34, 0, mix(K.skin, '#000000', 0.08)));
  ellipse(0, 0, 118, 150, 0, K.skin);
  if (o.parotis) alpha(o.parotis, () => [-1, 1].forEach(sd => ellipse(sd * 104, 40, 34 + 6 * o.parotis, 46, 0, rgba('#E26D5A', 0.75), '#9A3412', 2)));
  if (o.sinus) alpha(o.sinus, () => [-1, 1].forEach(sd => ellipse(sd * 50, 10, 26, 22, 0, rgba('#60A5FA', 0.35), '#60A5FA', 2)));
  const palsi = o.palsi || 0;
  ellipse(-42, -30, 15, 8, 0, '#F8FAFC'); circle(-42, -30, 5, '#1E293B');
  ellipse(42, -30 + palsi * 2, 15, 8 + palsi * 3, 0, '#F8FAFC'); circle(42, -30 + palsi * 2, 5, '#1E293B');
  line(-60, -52, -24, -54, '#3F2A1E', 4); line(24, -54 + palsi * 8, 60, -52 + palsi * 12, '#3F2A1E', 4);
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(-12, 28); ctx.lineTo(12, 28); ctx.strokeStyle = mix(K.skin, '#000000', 0.3); ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, 72); ctx.quadraticCurveTo(0, 82, 40, 72 + palsi * 14); ctx.quadraticCurveTo(0, 100, -40, 72); ctx.fillStyle = K.lip; ctx.fill();
  if (o.kutil) alpha(o.kutil, () => { for (let i = 0; i < 4; i++) circle(14 + (i % 2) * 6, 88 + Math.floor(i / 2) * 5, 4, '#E7D3C3', '#9C7B66', 1); });
  if (o.hsv) alpha(o.hsv, () => { for (let i = 0; i < 4; i++) circle(-24 + i * 5, 92 + (i % 2) * 3, 3.2, '#FDE68A', '#B45309', 1); });
  if (o.kgb) alpha(o.kgb, () => [-1, 1].forEach(sd => [0, 1, 2].forEach(j => circle(sd * (62 - j * 3), 150 + j * 26, 10, '#D98C74', '#9A3412', 2))));
  if (o.kapN) alpha(o.kapN, () => blob(8, 14, 12, mix('#9F1239', '#581C87', 0.5), 3, { stroke: '#3B0764' }));
  ctx.restore();
}

/* ---------- kasus untuk tebak lesi ---------- */
const NAMES = ['Kandidiasis pseudomembranosa', 'Kandidiasis eritematosa', 'Keilitis angularis', 'Oral hairy leukoplakia', 'Sarkoma Kaposi', 'Limfoma', 'Linear gingival erythema', 'Gingivitis/periodontitis nekrotikans', 'Penyakit kelenjar ludah HIV'];
const CASES = [
  { v: 'tongue', o: { ohl: 1 }, a: 3, clue: 'Lesi putih bergaris di sisi lateral lidah. Dikerok kasa tetap menempel.', tx: 'OHL (EBV). Sering tidak perlu terapi; bisa asiklovir atau ARV. Bukan pra-kanker, tapi penanda prognosis buruk.' },
  { v: 'front', o: { kap: 2 }, a: 4, clue: 'Benjolan ungu di gingiva maksila anterior, awalnya cuma bercak datar keunguan.', tx: 'Sarkoma Kaposi (KSHV). Diagnosis biopsi; terapi vinblastine intralesional atau kemoterapi sistemik.' },
  { v: 'tongue', o: { thrush: 1 }, a: 0, clue: 'Plak putih di mukosa, lepas bila dikerok kasa. CD4 pasien < 200 sel/µL.', tx: 'Thrush, bentuk kandidiasis tersering. Terapi nistatin topikal; flukonazol bila luas atau berat.' },
  { v: 'front', o: { nug: 1 }, a: 7, clue: 'Papila gusi nekrotik, sangat nyeri, terlokalisasi. Plaknya sedikit, tapi tulang alveolar cepat hilang.', tx: 'Nekrotikans. Terapi: kebersihan mulut, debridement, chlorhexidine, kadang metronidazol.' },
  { v: 'palate', o: { erit: 1 }, a: 1, clue: 'Bercak merah di palatum, tidak ada plak putih.', tx: 'Kandidiasis eritematosa (palatum dan dorsum lidah). Terapi antijamur: nistatin topikal / flukonazol.' },
  { v: 'palate', o: { lymph: 1 }, a: 5, clue: 'Massa membesar di gingiva maksila sampai daerah fauces. Hasil biopsi: non-Hodgkin.', tx: 'Limfoma (umumnya non-Hodgkin, terkait EBV). Diagnosis biopsi; terapi kemoterapi.' },
  { v: 'front', o: { lge: 1 }, a: 6, clue: 'Garis merah tegas mengikuti tepi gusi, atas dan bawah, tanpa nekrosis papila.', tx: 'LGE: garis eritem tepi gusi, termasuk penyakit gingiva yang kuat terkait HIV.' },
  { v: 'face', o: { parotis: 1 }, a: 8, clue: 'Anak dengan HIV. Pipi di depan telinga bengkak kedua sisi, mulut terasa kering.', tx: 'HIV-salivary gland disease: parotitis dan hiposalivasi, terutama pada anak.' },
  { v: 'front', o: { keil: 1 }, a: 2, clue: 'Merah dan pecah-pecah di kedua sudut bibir.', tx: 'Keilitis angularis, salah satu bentuk kandidiasis oral terkait HIV.' }
];
function drawView(v, o, cx, cy) {
  if (v === 'tongue') viewTongue(cx, cy + 10, 0.98, o);
  else if (v === 'palate') viewPalate(cx, cy, 0.98, o);
  else if (v === 'front') viewFront(cx, cy, 1.0, o);
  else viewFace(cx, cy - 20, 0.92, o);
}

defineModule({
  code: 'SK11-D', sk: 11, skName: 'Imunodefisiensi (HIV)',
  title: 'Lesi mulut pada HIV satu per satu',
  scenes: [
    {
      title: 'Saat CD4 turun, mulut ikut bicara', dur: 15,
      caps: [
        'Lesi mulut pada HIV adalah tanda gangguan imun sel T. Kebanyakan berupa infeksi oportunistik (kuman yang biasanya jinak, jadi menyerang saat imun lemah).',
        'Tersering: kandidiasis dan hairy leukoplakia. Lainnya: gingivitis/periodontitis nekrotikans, sarkoma Kaposi, limfoma, penyakit kelenjar ludah, dan ulkus.',
        'Lesinya tidak spesifik HIV, tapi makin sering saat CD4 rendah dan membaik dengan ARV. Kelompok lesinya udah dibahas di SK11-B; di sini kita bedah satu per satu.'
      ],
      ask: 'Lesi mulut HIV makin sering saat apa, dan membaik dengan apa?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const cd = k < 2 ? lerp(1, 0.12, seg(p, 0.03, 0.6)) : lerp(0.12, 0.75, seg(p, 0.7, 0.85));
        panel(60, 130, 250, 390, { fill: C.panel });
        text('Sel T CD4', 185, 160, { size: 16, weight: 700, align: 'center', color: '#60A5FA' });
        const n = Math.round(cd * 24);
        for (let i = 0; i < 24; i++) { const x = 95 + (i % 4) * 60, y = 195 + Math.floor(i / 4) * 44; if (i < n) { circle(x, y, 15, '#2563EB', '#93C5FD', 2); circle(x, y, 6, '#1E3A8A'); } else circle(x, y, 15, null, rgba('#475569', 0.7), 1.5); }
        rr(85, 470, 200, 14, 7); ctx.fillStyle = '#334155'; ctx.fill();
        rr(85, 470, 200 * cd, 14, 7); ctx.fillStyle = mix('#DC2626', '#60A5FA', cd); ctx.fill();
        text(cd > 0.5 ? 'CD4 cukup' : 'CD4 rendah', 185, 506, { size: 14, weight: 700, align: 'center', color: cd > 0.5 ? '#93C5FD' : C.bad });
        if (k === 2) { pill('ARV', 185, 104, { align: 'center', fill: '#065F46', stroke: C.ok, size: 13 }); }
        const lesAmt = k < 2 ? seg(p, 0.2, 0.62) : 1 - seg(p, 0.72, 0.9);
        const cx = 640, cy = 320, s = 0.86; const P = (x, y) => [cx + x * s, cy + y * s];
        mouth(cx, cy, s, {});
        const L = [
          ['Kandidiasis', 0.0, () => { for (let i = 0; i < 6; i++) ellipse(P(-30 + (i * 23) % 80, 0)[0], P(0, 8 + (i * 13) % 26)[1], 10, 6, i, K.white); }, P(-20, 20), [870, 160], true],
          ['Hairy leukoplakia', 0.1, () => { [-1, 1].forEach(sd => { for (let j = 0; j < 5; j++) line(P(sd * 92, 0)[0], P(0, 2 + j * 8)[1], P(sd * 76, 0)[0], P(0, 4 + j * 8)[1], K.white, 3); }); }, P(88, 18), [870, 212], true],
          ['Periodontitis nekrotikans', 0.25, () => { for (let i = 0; i < 4; i++) circle(P(-48 + i * 24, 0)[0], P(0, 52)[1], 5, K.necro); }, P(-10, 52), [870, 270], false],
          ['Sarkoma Kaposi', 0.4, () => blob(P(-40, 0)[0], P(0, -100)[1] + 6, 11, '#6B21A8', 1), P(-40, -96), [870, 316], false],
          ['Limfoma', 0.55, () => blob(P(130, 0)[0], P(0, -60)[1], 14, '#D9737E', 2, { stroke: '#7F1D1D' }), P(130, -60), [870, 362], false],
          ['Kelenjar ludah', 0.7, () => { }, P(180, 0), [870, 408], false],
          ['Ulkus', 0.85, () => { ellipse(P(-140, 0)[0], P(0, 10)[1], 12, 8, 0, '#E7D9A8', rgba(K.red, 0.8), 3); }, P(-140, 10), [870, 454], false]
        ];
        L.forEach(l => {
          const a = clamp((lesAmt - l[1]) * 6, 0, 1); if (a <= 0) return;
          alpha(a, () => {
            l[2]();
            panel(l[4][0], l[4][1] - 4, 330, 38, { fill: l[5] ? '#2A1A24' : C.panel, stroke: l[5] ? C.maroon2 : C.border, shadow: false, r: 10 });
            text(l[0], l[4][0] + 14, l[4][1] + 20, { size: 15, weight: 700 });
            if (l[5]) text('tersering', l[4][0] + 316, l[4][1] + 20, { size: 12, weight: 700, color: C.rose, align: 'right' });
            line(l[3][0], l[3][1], l[4][0], l[4][1] + 15, rgba('#94A3B8', 0.45), 1.2, [4, 4]);
          });
        });
        if (k === 0) { panel(400, 450, 460, 64, { fill: C.panel2 }); wrap('Imun sel T lumpuh → kuman oportunistik (Candida, virus herpes, jamur, TB) mulai menang', 418, 464, 424, { size: 14, lh: 19 }); }
        if (k === 2) { panel(400, 450, 460, 64, { fill: '#0F2A22', stroke: C.ok }); wrap('ARV → CD4 naik kembali → lesi berkurang. Lesi tidak spesifik HIV, tapi petunjuk kuat.', 418, 464, 424, { size: 14, lh: 19 }); }
      }
    },
    {
      title: 'Kandidiasis oral: satu jamur, banyak bentuk', dur: 18,
      caps: [
        'Kandidiasis = infeksi jamur Candida. Ini lesi oportunistik tersering pada HIV dan sering jadi manifestasi awal (≥ 90% pasien HIV).',
        'Faktor pemicunya: CD4 rendah, Candida yang lebih virulen (lebih ganas), hiposalivasi (ludah sedikit), merokok, dan pemakaian antimikroba.',
        'Pseudomembranosa (thrush): plak putih, bentuk tersering, biasanya saat CD4 < 200 sel/µL. Eritematosa: bercak merah di palatum dan dorsum lidah.',
        'Bentuk lain: keilitis angularis (sudut bibir), median rhomboid glossitis (bercak belah ketupat di garis tengah lidah), dan hiperplastik (menebal). Terapi: nistatin topikal; flukonazol bila luas atau berat.'
      ],
      ask: 'Bentuk kandidiasis mana yang tersering, dan biasanya muncul pada CD4 berapa?',
      draw(G, p, t) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const tt = performance.now() / 1000;
        if (k === 0) {
          panel(70, 140, 520, 370, { fill: C.panel2 });
          text('Candida', 330, 176, { size: 18, weight: 700, align: 'center', color: C.warn });
          for (let i = 0; i < 9; i++) { const x = 140 + (i % 3) * 140 + Math.sin(tt + i) * 6, y = 250 + Math.floor(i / 3) * 80; ellipse(x, y, 20, 15, i, '#FDE68A', '#B45309', 2); if (i % 2) { ctx.beginPath(); ctx.moveTo(x + 18, y); ctx.quadraticCurveTo(x + 50, y + 10 * Math.sin(tt * 2 + i), x + 70, y + 4); ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 4; ctx.stroke(); } }
          const big = seg(p, 0.05, 0.2);
          panel(640, 160, 580, 160, { fill: '#2A1A24', stroke: C.maroon2 });
          text('Lesi oportunistik tersering', 664, 200, { size: 22, weight: 800, color: C.rose });
          text('pada HIV', 664, 230, { size: 18, color: C.sub });
          alpha(big, () => { text('≥ 90%', 1196, 290, { size: 44, weight: 800, color: C.warn, align: 'right' }); text('pasien HIV', 664, 290, { size: 16 }); });
          card(640, 340, 580, 110, 'Sering jadi manifestasi awal', 'Lesi ini bisa jadi tanda pertama yang membuat curiga HIV.', { bs: 15 });
        }
        if (k === 1) {
          const F = [['CD4 rendah', 'imun sel T lumpuh'], ['Candida lebih virulen', 'jamurnya lebih ganas'], ['Hiposalivasi', 'ludah pembilas berkurang'], ['Merokok', ''], ['Antimikroba', 'pemakaian obat antimikroba']];
          ellipse(640, 330, 90, 70, 0, '#3B2A12', C.warn, 3); text('Kandidiasis', 640, 336, { size: 18, weight: 800, align: 'center', color: C.warn });
          const pos = [[150, 160], [880, 160], [150, 410], [880, 410], [515, 450]];
          F.forEach((f, i) => alpha(seg(p, 0.26 + i * 0.03, 0.3 + i * 0.03), () => { const [x, y] = pos[i]; panel(x, y, 250, 70, { fill: C.panel }); text(f[0], x + 16, y + 28, { size: 16, weight: 700, color: C.rose }); if (f[1]) text(f[1], x + 16, y + 52, { size: 13, color: C.sub }); arrow(x + 125, y + (y < 300 ? 70 : 0), lerp(x + 125, 640, 0.55), lerp(y + (y < 300 ? 70 : 0), 330, 0.55), { color: C.warn }); }));
        }
        if (k === 2) {
          const swap = Math.floor(tt / 3) % 2;
          viewTongue(260, 320, 0.95, { thrush: 1 });
          viewPalate(780, 320, 0.9, { erit: 0.6 + 0.4 * Math.sin(tt * 2) ** 2 });
          card(80, 470, 360, 60, 'Pseudomembranosa (thrush)', null, { on: !swap });
          text('putih · tersering · CD4 < 200 sel/µL', 96, 520, { size: 13 });
          card(570, 470, 420, 60, 'Eritematosa', null, { on: !!swap });
          text('merah · palatum dan dorsum lidah', 586, 520, { size: 13 });
          alpha(0.9, () => { text('dorsum lidah', 260, 150, { size: 13, color: C.sub, align: 'center' }); text('palatum (atap mulut)', 780, 150, { size: 13, color: C.sub, align: 'center' }); });
        }
        if (k === 3) {
          viewFront(250, 250, 0.62, { keil: 1 });
          text('Keilitis angularis', 250, 360, { size: 15, weight: 700, align: 'center', color: C.rose });
          text('merah, retak di sudut bibir', 250, 380, { size: 13, align: 'center', color: C.sub });
          viewTongue(560, 260, 0.62, { mrg: 1 });
          text('Median rhomboid glossitis', 560, 395, { size: 15, weight: 700, align: 'center', color: C.rose });
          panel(730, 150, 220, 220, { fill: C.panel2 });
          ctx.save(); rr(750, 190, 180, 110, 10); ctx.clip(); ctx.fillStyle = K.palate; ctx.fillRect(750, 190, 180, 110);
          blob(840, 250, 46, '#F1F5F9', 2, { stroke: '#94A3B8', lw: 2 }); for (let i = 0; i < 5; i++) line(806 + i * 16, 230, 812 + i * 16, 270, '#CBD5E1', 2); ctx.restore();
          text('Hiperplastik', 840, 330, { size: 15, weight: 700, align: 'center', color: C.rose }); text('bentuk menebal', 840, 352, { size: 13, align: 'center', color: C.sub });
          panel(980, 150, 240, 220, { fill: '#0F2A22', stroke: C.ok });
          text('Terapi', 1000, 182, { size: 17, weight: 800, color: C.ok });
          bullets(['Nistatin topikal', 'Flukonazol bila luas atau berat'], 1000, 200, 200, { size: 15, dot: C.ok, gap: 12 });
          panel(70, 420, 1150, 90, { fill: C.panel });
          wrap('Semua bentuk ini (pseudomembranosa, eritematosa, keilitis angularis, median rhomboid glossitis, hiperplastik) tetap kandidiasis: penyebabnya jamur Candida yang sama.', 92, 440, 1100, { size: 16, lh: 22 });
        }
      }
    },
    {
      title: 'Coba sendiri: kerok lesi putihnya', dur: 6, interactive: true,
      caps: 'Pilih lesi, lalu seret kasa ke lesi putihnya. Plak kandidiasis pseudomembranosa lepas saat dikerok; oral hairy leukoplakia (OHL) tidak bisa dihapus. Ini kunci membedakan dua lesi putih tersering pada HIV.',
      ask: 'OHL itu pra-kanker atau bukan? Lalu dia jadi penanda apa?',
      init(S) { S.lz = 'thrush'; S.sp = THRUSH.map(() => 1); S.gz = { x: 470, y: 420, w: 90, h: 64 }; S.rub = 0; },
      draw(G, p, t, S) {
        if (!S.sp) this.init(S);
        if (ui.button('bt', 70, 132, 250, 40, 'Plak putih A', { active: S.lz === 'thrush', size: 14 })) { S.lz = 'thrush'; S.sp = THRUSH.map(() => 1); S.rub = 0; }
        if (ui.button('bo', 330, 132, 250, 40, 'Plak putih B', { active: S.lz === 'ohl', size: 14 })) { S.lz = 'ohl'; S.rub = 0; }
        const cx = 300, cy = 336, s = 0.98;
        viewTongue(cx, cy, s, S.lz === 'thrush' ? { thrush: S.sp } : { ohl: 1 });
        const g = S.gz; const rel = ui.drag([g]);
        if (g.dragging) {
          if (S.lz === 'thrush') THRUSH.forEach((sp, i) => { const x = cx + sp[0] * s, y = cy + sp[1] * s; if (x > g.x - sp[2] && x < g.x + g.w + sp[2] && y > g.y - sp[2] && y < g.y + g.h + sp[2]) S.sp[i] = Math.max(0, S.sp[i] - 0.06); });
          else { let on = false; for (let y = -78; y <= 96; y += 9) [-1, 1].forEach(sd => { const x = cx + sd * (thw(y) - 14) * s, yy = cy + y * s; if (x > g.x && x < g.x + g.w && yy > g.y && yy < g.y + g.h) on = true; }); if (on) S.rub = Math.min(120, S.rub + 1); }
        }
        if (rel) { }
        // kasa
        ctx.save(); rr(g.x, g.y, g.w, g.h, 6); ctx.fillStyle = 'rgba(241,245,249,0.92)'; ctx.fill(); ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.clip();
        for (let i = 0; i < 12; i++) { line(g.x + i * 9, g.y, g.x + i * 9, g.y + g.h, 'rgba(148,163,184,0.5)', 1); line(g.x, g.y + i * 9, g.x + g.w, g.y + i * 9, 'rgba(148,163,184,0.5)', 1); }
        ctx.restore();
        text('kasa (seret aku)', g.x + g.w / 2, g.y + g.h + 16, { size: 12, color: C.sub, align: 'center' });
        let res, col, body;
        if (S.lz === 'thrush') {
          const left = S.sp.reduce((a, b) => a + b, 0) / S.sp.length;
          text('Terkerok: ' + Math.round((1 - left) * 100) + '%', 590, 196, { size: 15, weight: 700, color: left < 0.95 ? C.ok : C.sub, align: 'right' });
          if (left > 0.95) { res = 'Coba kerok dulu…'; col = C.sub; body = 'Seret kasa ke bercak putih di dorsum lidah, lihat apa yang terjadi.'; }
          else { res = 'Lepas! Kandidiasis pseudomembranosa'; col = C.ok; body = 'Plak putih ini bisa dikerok, jadi ini thrush, bentuk kandidiasis tersering, biasanya saat CD4 < 200 sel/µL. Penyebabnya jamur Candida. Terapi: nistatin topikal; flukonazol bila luas atau berat.'; }
        } else {
          text(S.rub > 0 ? 'Digosok… tetap menempel' : '', 590, 196, { size: 15, weight: 700, color: C.warn, align: 'right' });
          if (S.rub < 20) { res = 'Coba kerok dulu…'; col = C.sub; body = 'Seret kasa ke garis-garis putih di tepi kanan atau kiri lidah, lalu gosok.'; }
          else { res = 'Tidak lepas! Oral hairy leukoplakia'; col = C.warn; body = 'Plak putih "berambut" (bergaris) di sisi lateral lidah yang tidak bisa dihapus = OHL.'; }
        }
        panel(640, 132, 580, 160, { fill: C.panel, stroke: col });
        text(res, 660, 166, { size: 20, weight: 800, color: col });
        wrap(body, 660, 180, 540, { size: 15, lh: 21 });
        if (S.lz === 'ohl' && S.rub >= 20) {
          panel(640, 304, 580, 210, { fill: '#2A1A24', stroke: C.maroon2 });
          text('Kenali OHL', 660, 334, { size: 17, weight: 800, color: C.rose });
          bullets(['Terkait EBV (virus Epstein–Barr); plak putih bergaris di sisi lateral lidah', 'Bukan pra-kanker (bukan calon kanker), tapi penanda prognosis buruk', 'Diagnosis: klinis, didukung deteksi EBV', 'Terapi: sering tidak perlu; bisa asiklovir atau ARV'], 660, 348, 540, { size: 14, lh: 19, gap: 7 });
        } else {
          panel(640, 304, 580, 210, { fill: C.panel2 });
          text('Kenapa tes kerok penting?', 660, 334, { size: 16, weight: 700, color: C.sub });
          wrap('Dua-duanya plak putih dan dua-duanya paling sering muncul pada HIV. Tapi penyebab dan terapinya beda total: satu jamur (diberi antijamur), satu virus (sering tidak perlu terapi). Coba plak A dan plak B.', 660, 350, 540, { size: 15, lh: 21, color: C.sub });
        }
        if (ui.button('rs', 470, 132 + 380, 120, 30, 'Ulang', { size: 12 })) { S.sp = THRUSH.map(() => 1); S.rub = 0; S.gz = { x: 470, y: 420, w: 90, h: 64 }; }
      }
    },
    {
      title: 'Coba sendiri: sarkoma Kaposi tumbuh', dur: 6, interactive: true,
      caps: 'Geser tahap lesinya dan klik lokasi khasnya. Sarkoma Kaposi = tumor dari sel endotel (lapisan dalam pembuluh darah), disebabkan KSHV (HHV-8). Awalnya makula merah/biru/ungu, lalu jadi papul, nodul, atau ulkus.',
      ask: 'Sarkoma Kaposi berasal dari sel apa, virusnya apa, dan bagaimana diagnosisnya?',
      init(S) { S.loc = 'gingiva'; ui.set('kst', 0); },
      draw(G, p, t, S) {
        if (!S.loc) S.loc = 'gingiva';
        const st = ui.slider('kst', 70, 124, 480, 0, 3, 0, { step: 0.05, label: 'Tahap lesi', fmt: v => v < 0.75 ? 'makula' : v < 1.75 ? 'papul' : v < 2.4 ? 'nodul' : 'ulkus' });
        const LOC = [['palatum', 'Palatum'], ['gingiva', 'Gingiva maksila anterior'], ['hidung', 'Hidung']];
        LOC.forEach((l, i) => { if (ui.button('lc' + i, 600 + i * 210, 128, 200, 36, l[1], { active: S.loc === l[0], size: 13 })) S.loc = l[0]; });
        // tampilan lokasi
        panel(60, 184, 340, 330, { fill: C.panel2 });
        ctx.save(); rr(60, 184, 340, 330, 14); ctx.clip();
        if (S.loc === 'gingiva') viewFront(230, 350, 0.7, { kap: st });
        if (S.loc === 'palatum') viewPalate(230, 345, 0.68, { kap: st });
        if (S.loc === 'hidung') viewFace(230, 330, 0.85, { kapN: 0.5 + st / 6 });
        ctx.restore();
        text('Lokasi khas', 78, 208, { size: 13, weight: 700, color: C.rose });
        // potongan jaringan
        const X = 420, Y = 184, Wd = 400, Hd = 330;
        panel(X, Y, Wd, Hd, { fill: C.panel2 });
        text('Potongan jaringan', X + 18, Y + 24, { size: 13, weight: 700, color: C.rose });
        const y0 = Y + 150, mx = X + Wd / 2; const R = 40 + st * 22; const E = st < 0.75 ? 0 : Math.min(1, (st - 0.75) / 1.65) * 70;
        const surf = x => y0 - E * Math.exp(-(((x - mx) / (R * 0.95)) ** 2));
        ctx.save(); rr(X, Y, Wd, Hd, 14); ctx.clip();
        ctx.fillStyle = '#5B2333'; ctx.fillRect(X, y0 - 80, Wd, Hd);
        ctx.beginPath(); ctx.moveTo(X, Y + Hd); for (let x = X; x <= X + Wd; x += 4) ctx.lineTo(x, surf(x)); ctx.lineTo(X + Wd, Y + Hd); ctx.closePath(); ctx.fillStyle = '#8B3A4A'; ctx.fill();
        ctx.fillStyle = K.dark; ctx.beginPath(); ctx.moveTo(X, Y); for (let x = X; x <= X + Wd; x += 4) ctx.lineTo(x, surf(x)); ctx.lineTo(X + Wd, Y); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 6; i++) { const vx = X + 30 + i * 70, vy = y0 + 90 + (i % 2) * 40; ellipse(vx, vy, 14, 8, 0, '#7F1D1D', '#F87171', 2); }
        const ly = y0 + 60 - E * 0.55;
        ellipse(mx, ly, R, R * 0.55 + E * 0.45, 0, rgba('#6B21A8', 0.85));
        for (let i = 0; i < 22; i++) { const a = rnd(i) * Math.PI * 2, d = Math.sqrt(rnd(i + 7)) * 0.85; const x = mx + Math.cos(a) * R * d, y = ly + Math.sin(a) * (R * 0.55 + E * 0.45) * d; ctx.save(); ctx.translate(x, y); ctx.rotate(0.4); ellipse(0, 0, 8, 2.5, 0, '#C4B5FD'); ctx.restore(); if (i % 3 === 0) circle(x + 6, y + 4, 2.5, '#EF4444'); }
        ctx.beginPath(); for (let x = X; x <= X + Wd; x += 4) { const yy = surf(x); x === X ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.strokeStyle = '#F0A5AE'; ctx.lineWidth = 12; ctx.stroke();
        if (st >= 2.4) { const top = surf(mx); ellipse(mx, top + 4, 26, 12, 0, '#B91C1C'); ellipse(mx, top + 4, 16, 7, 0, '#FCA5A5'); }
        ctx.restore();
        text('epitel', X + Wd - 16, surf(X + Wd) - 12, { size: 12, color: C.sub, align: 'right' });
        text('pembuluh darah', X + 18, Y + Hd - 16, { size: 12, color: '#F87171' });
        text('sel endotel berproliferasi', mx, Math.min(Y + Hd - 40, ly + R * 0.55 + E * 0.45 + 22), { size: 12, color: '#C4B5FD', align: 'center' });
        const nm = st < 0.75 ? ['Makula', 'bercak datar, merah/biru/ungu'] : st < 1.75 ? ['Papul', 'benjolan kecil'] : st < 2.4 ? ['Nodul', 'benjolan lebih besar'] : ['Ulkus', 'permukaan pecah jadi luka'];
        text(nm[0] + ': ' + nm[1], X + 18, Y + 48, { size: 15, weight: 700 });
        // fakta
        panel(840, 184, 380, 330, { fill: '#2A1A24', stroke: C.maroon2 });
        text('Sarkoma Kaposi', 860, 216, { size: 18, weight: 800, color: C.rose });
        bullets(['Tumor dari sel endotel, penyebab KSHV (HHV-8)', 'Makula → papul, nodul, atau ulkus', 'Lokasi khas: palatum, gingiva maksila anterior, hidung', 'Diagnosis: biopsi', 'Terapi: vinblastine intralesional (disuntik ke dalam lesi) atau kemoterapi sistemik; rujuk onkologi dan dokter HIV'], 860, 234, 340, { size: 14, lh: 19, gap: 8 });
      }
    },
    {
      title: 'Limfoma: massa di gingiva maksila dan fauces', dur: 16,
      caps: [
        'Limfoma = kanker sel limfosit. Pada HIV umumnya limfoma non-Hodgkin, terkait EBV. Lokasi khas: gingiva maksila dan fauces (gerbang antara rongga mulut dan tenggorokan).',
        'Plasmablastic lymphoma oral: jenis yang agresif, terkait KSHV, dan sering kambuh. Diagnosis limfoma lewat biopsi; terapinya kemoterapi.',
        'Perhatikan: dua virus, dua pasang lesi. EBV → OHL dan limfoma non-Hodgkin. KSHV → sarkoma Kaposi dan plasmablastic lymphoma.'
      ],
      ask: 'Virus apa yang terkait limfoma non-Hodgkin, dan virus apa yang terkait plasmablastic lymphoma oral?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const tt = performance.now() / 1000;
        let grow = seg(p, 0.03, 0.25);
        if (k === 1) { const c = (tt % 4) / 4; grow = c < 0.4 ? lerp(1, 0.35, c / 0.4) : c < 0.55 ? 0.35 : lerp(0.35, 1.1, (c - 0.55) / 0.45); }
        if (k === 2) grow = 1;
        viewPalate(300, 330, 0.95, { lymph: grow > 0.05 ? 1 : 0, grow: Math.max(0.05, grow) });
        alpha(seg(p, 0.15, 0.25), () => {
          lab('gingiva maksila', 100, 300); arrow(120, 308, 168, 370, { color: C.rose });
          lab('fauces', 140, 520); arrow(160, 508, 214, 468, { color: C.rose });
        });
        if (k === 0) {
          card(620, 150, 600, 130, 'Limfoma non-Hodgkin', 'Jenis limfoma yang umum pada HIV. Terkait EBV (virus Epstein–Barr), virus yang sama dengan penyebab OHL.', { on: true, ts: 18, bs: 15 });
          card(620, 300, 600, 110, 'Lokasi khas di mulut', 'Gingiva maksila dan fauces (gerbang rongga mulut ke tenggorokan).', { ts: 16, bs: 15 });
          card(620, 430, 290, 80, 'Diagnosis', 'Biopsi', { ts: 15, bs: 15 }); card(930, 430, 290, 80, 'Terapi', 'Kemoterapi', { ts: 15, bs: 15 });
        }
        if (k === 1) {
          const c = (tt % 4) / 4; const ph = c < 0.4 ? 'kemoterapi → mengecil' : c < 0.55 ? 'tampak terkendali' : 'tumbuh lagi (kambuh)';
          card(620, 150, 600, 150, 'Plasmablastic lymphoma oral', 'Jenis limfoma di mulut yang agresif (tumbuh cepat), terkait KSHV, dan sering kambuh.', { on: true, ts: 18, bs: 15 });
          panel(620, 320, 600, 70, { fill: C.panel2 }); text('Siklus: ' + ph, 640, 362, { size: 17, weight: 700, color: c < 0.55 ? C.ok : C.bad });
          card(620, 410, 290, 100, 'Diagnosis', 'Biopsi (ambil jaringan, periksa di mikroskop)', { ts: 15, bs: 14 }); card(930, 410, 290, 100, 'Terapi', 'Kemoterapi', { ts: 15, bs: 15 });
        }
        if (k === 2) {
          const V = [['EBV', 190, ['Oral hairy leukoplakia', 'Limfoma non-Hodgkin'], '#60A5FA'], ['KSHV (HHV-8)', 390, ['Sarkoma Kaposi', 'Plasmablastic lymphoma oral'], '#C084FC']];
          V.forEach((v, i) => alpha(seg(p, 0.68 + i * 0.08, 0.76 + i * 0.08), () => {
            panel(600, v[1] - 36, 200, 72, { fill: C.panel, stroke: v[3] }); text(v[0], 700, v[1] + 6, { size: 18, weight: 800, align: 'center', color: v[3] });
            v[2].forEach((l, j) => { const yy = v[1] - 70 + j * 100; arrow(800, v[1], 900, yy + 24, { color: v[3] }); panel(905, yy, 310, 48, { fill: '#2A1A24', stroke: v[3], r: 10 }); text(l, 1060, yy + 30, { size: 15, weight: 700, align: 'center' }); });
          }));
          text('Dua virus, masing-masing terkait dua lesi', 910, 520, { size: 14, color: C.sub, align: 'center' });
        }
      }
    },
    {
      title: 'Gusi pada HIV: rusaknya tidak sebanding plaknya', dur: 20,
      caps: [
        'Gingivitis/periodontitis nekrotikans (jaringan gusi mati) pada HIV: kerusakannya tidak sebanding dengan kebersihan mulut. Plak sedikit, tapi kerusakan berat.',
        'Nyeri dan terlokalisasi, dengan kehilangan tulang alveolar yang cepat. Papila (gusi di sela gigi) tampak nekrotik dan bau. Diagnosis: klinis, dari pemeriksaan langsung.',
        'Bentuk lain: linear gingival erythema (LGE), garis merah di tepi gusi. LGE, NUG (gingivitis ulseratif nekrotikans), dan NUP (periodontitis nekrotikans) masuk kelompok yang kuat terkait HIV.',
        'Terapi: perbaiki kebersihan mulut, debridement (buang jaringan mati), irigasi, kumur chlorhexidine, dan kadang metronidazol.'
      ],
      ask: 'Apa yang khas dari periodontitis nekrotikans HIV dibanding kebersihan mulut pasiennya?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const tt = performance.now() / 1000;
        if (k === 2) {
          viewFront(330, 330, 1.05, { lge: 0.75 + 0.25 * Math.sin(tt * 3) });
          card(640, 150, 580, 140, 'Linear gingival erythema (LGE)', 'Garis eritem (merah) di tepi gusi, mengikuti margin gingiva atas dan bawah. Tidak ada nekrosis papila.', { on: true, ts: 18, bs: 15 });
          panel(640, 310, 580, 200, { fill: C.panel });
          text('Penyakit gusi yang kuat terkait HIV', 660, 340, { size: 16, weight: 700, color: C.rose });
          bullets(['Linear gingival erythema (LGE)', 'Gingivitis ulseratif nekrotikans (NUG)', 'Periodontitis nekrotikans (NUP)'], 660, 358, 540, { size: 15, gap: 12 });
          return;
        }
        const bone = k === 0 ? 0.15 : k === 1 ? 0.15 + 0.6 * seg(p, 0.27, 0.45) : 0.75;
        const nec = k === 0 ? seg(p, 0.05, 0.2) : k === 3 ? 1 - 0.7 * seg(p, 0.78, 0.95) : 1;
        const yb = 330 + bone * 80;
        ctx.fillStyle = '#D6C3A0'; ctx.beginPath(); ctx.moveTo(80, 520); ctx.lineTo(80, yb + 20);
        [180, 340, 500].forEach((x, i) => { ctx.lineTo(x - 50, yb + 22); ctx.quadraticCurveTo(x, yb + 40, x + 50, yb + 22); if (i < 2) ctx.lineTo(x + 80, yb); });
        ctx.lineTo(600, yb + 20); ctx.lineTo(600, 520); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 30; i++) circle(90 + rnd(i) * 500, yb + 40 + rnd(i + 3) * 90, 3, '#BFA77E');
        [180, 340, 500].forEach(x => G.tooth(x, 300, 100, 230, {}));
        ctx.beginPath(); ctx.moveTo(80, 295); [180, 340, 500].forEach((x, i) => { ctx.lineTo(x - 50, 292); ctx.quadraticCurveTo(x, 300, x + 50, 292); if (i < 2) { const tip = 262 + nec * 22; ctx.lineTo(x + 80, tip); } });
        ctx.lineTo(600, 295); ctx.lineTo(600, yb + 26); ctx.lineTo(80, yb + 26); ctx.closePath(); ctx.fillStyle = rgba(K.gum, 0.96); ctx.fill();
        [260, 420].forEach(x => { if (nec > 0.05) alpha(nec, () => { ellipse(x, 285, 22, 12, 0, rgba(K.red, 0.7)); ellipse(x, 284, 15, 8, 0, K.necro); }); });
        for (let i = 0; i < 5; i++) circle(150 + i * 75, 296, 3, '#FDE68A');
        lab('plak (sedikit)', 130, 278, { size: 12, color: C.warn });
        if (k >= 1) { line(612, 330, 612, yb, C.bad, 3); arrow(612, 330, 612, yb, { color: C.bad }); text('tulang', 622, (330 + yb) / 2, { size: 12, color: C.bad }); text('hilang cepat', 622, (330 + yb) / 2 + 16, { size: 12, color: C.bad }); }
        if (k === 1) alpha(0.6 + 0.4 * Math.sin(tt * 6), () => { ctx.beginPath(); ctx.moveTo(420, 200); ctx.lineTo(408, 228); ctx.lineTo(424, 228); ctx.lineTo(410, 256); ctx.strokeStyle = C.warn; ctx.lineWidth = 4; ctx.stroke(); lab('nyeri, terlokalisasi', 470, 176, { color: C.warn }); });
        if (k === 0) {
          panel(700, 150, 520, 360, { fill: C.panel });
          text('Tidak sebanding!', 720, 186, { size: 20, weight: 800, color: C.rose });
          const pl = 0.2, dm = 0.9 * seg(p, 0.05, 0.22);
          text('Plak / kebersihan mulut', 720, 236, { size: 14, color: C.sub }); rr(720, 248, 480, 22, 11); ctx.fillStyle = '#334155'; ctx.fill(); rr(720, 248, 480 * pl, 22, 11); ctx.fillStyle = C.warn; ctx.fill();
          text('Kerusakan jaringan', 720, 316, { size: 14, color: C.sub }); rr(720, 328, 480, 22, 11); ctx.fillStyle = '#334155'; ctx.fill(); rr(720, 328, 480 * dm, 22, 11); ctx.fillStyle = C.bad; ctx.fill();
          wrap('Pada HIV, plak/kebersihan mulut tidak sebanding dengan berat kerusakan jaringan gusi dan tulang.', 720, 380, 480, { size: 15, lh: 21 });
        }
        if (k === 1) {
          panel(700, 150, 520, 360, { fill: '#2A1A24', stroke: C.maroon2 });
          text('Ciri nekrotikans pada HIV', 720, 186, { size: 18, weight: 800, color: C.rose });
          bullets(['Tidak sebanding dengan kebersihan mulut', 'Nyeri dan terlokalisasi', 'Kehilangan tulang alveolar cepat', 'Papila nekrotik, bau', 'Diagnosis: klinis'], 720, 210, 480, { size: 16, gap: 14 });
        }
        if (k === 3) {
          panel(700, 150, 520, 360, { fill: '#0F2A22', stroke: C.ok });
          text('Terapi', 720, 186, { size: 20, weight: 800, color: C.ok });
          const T = ['Kebersihan mulut diperbaiki', 'Debridement: buang jaringan nekrotik', 'Irigasi', 'Kumur chlorhexidine', 'Kadang metronidazol'];
          T.forEach((s2, i) => alpha(seg(p, 0.76 + i * 0.035, 0.8 + i * 0.035), () => { circle(735, 226 + i * 54, 13, '#065F46', C.ok, 2); text('✓', 735, 231 + i * 54, { size: 14, weight: 800, color: C.ok, align: 'center' }); text(s2, 760, 232 + i * 54, { size: 16 }); }));
        }
      }
    },
    {
      title: 'Ulkus, kelenjar ludah, dan lesi orofasial lain', dur: 20,
      caps: [
        'Ulkus mulut bisa muncul pada pasien HIV maupun non-HIV. Penyebabnya: ulkus tipe aftosa (terutama yang besar), neoplasma (Kaposi, limfoma), infeksi oportunistik (virus herpes, CMV, jamur, TB), dan obat.',
        'Karena penyebabnya banyak, diagnosis sering perlu biopsi dan pemeriksaan DNA mikroba. Terapi sesuai penyebab; chlorhexidine dan analgesik topikal untuk meredakan nyeri.',
        'HIV-salivary gland disease (penyakit kelenjar ludah HIV): parotitis (radang kelenjar parotis, di depan telinga) dan hiposalivasi (ludah sedikit), terutama pada anak.',
        'Lesi orofasial lain: pembesaran KGB servikal (kelenjar getah bening leher), sinusitis kronis (bakteri atau jamur), infeksi HSV dan HPV (kutil oral), neuropati kranial (mis. palsi wajah).'
      ],
      ask: 'Kenapa ulkus mulut pada HIV sering perlu biopsi?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const tt = performance.now() / 1000;
        if (k <= 1) {
          ellipse(300, 330, 150, 110, 0, '#B85A66');
          ellipse(300, 330, 74, 50, 0, rgba(K.red, 0.7)); ellipse(300, 330, 56, 36, 0, '#E7D9A8'); ellipse(300, 330, 30, 18, 0.3, '#D6C38A');
          text('Ulkus', 300, 200, { size: 18, weight: 800, align: 'center', color: C.rose });
          text('dari luar, semua ulkus tampak mirip', 300, 470, { size: 14, align: 'center', color: C.sub });
          if (k === 0) {
            const Cz = [['Tipe aftosa', 'terutama yang besar'], ['Neoplasma', 'sarkoma Kaposi, limfoma'], ['Infeksi oportunistik', 'virus herpes, CMV, jamur, TB'], ['Obat', 'reaksi obat']];
            Cz.forEach((c, i) => alpha(seg(p, 0.03 + i * 0.04, 0.08 + i * 0.04), () => { const x = 640 + (i % 2) * 295, y = 160 + Math.floor(i / 2) * 170; card(x, y, 280, 150, c[0], c[1], { ts: 17, bs: 15 }); arrow(x, y + 75, 460, 330, { color: rgba('#94A3B8', 0.6), p: 0.85 }); }));
          } else {
            const steps = [['Biopsi', 'ambil jaringan untuk diperiksa'], ['Pemeriksaan DNA mikroba', 'cari virus, jamur, atau bakteri penyebab'], ['Terapi sesuai penyebab', 'tiap penyebab beda obatnya'], ['Untuk nyeri', 'chlorhexidine dan analgesik topikal']];
            steps.forEach((s2, i) => alpha(seg(p, 0.27 + i * 0.04, 0.32 + i * 0.04), () => { const y = 140 + i * 94; card(640, y, 580, 80, (i + 1) + '. ' + s2[0], s2[1], { on: i === 0 || i === 1, ts: 16, bs: 14 }); if (i < 3) arrow(930, y + 80, 930, y + 94, { color: C.maroon2 }); }));
          }
          return;
        }
        if (k === 2) {
          const sw = 0.5 + 0.5 * Math.sin(tt * 2);
          viewFace(300, 310, 1.0, { parotis: 0.6 + 0.4 * sw });
          text('parotis bengkak', 300, 150, { size: 14, weight: 700, color: '#FDBA74', align: 'center' });
          card(640, 150, 580, 150, 'HIV-salivary gland disease', 'Parotitis: radang kelenjar parotis (kelenjar ludah besar di depan telinga). Hiposalivasi: produksi ludah berkurang.', { on: true, ts: 18, bs: 15 });
          card(640, 320, 580, 90, 'Terutama pada anak', 'Pikirkan ini bila anak dengan HIV pipinya bengkak dan mulutnya kering.', { ts: 16, bs: 14 });
          panel(640, 428, 580, 82, { fill: C.panel2 });
          wrap('Ludah yang sedikit juga jadi salah satu faktor pemicu kandidiasis (lihat scene 2).', 660, 446, 540, { size: 14, lh: 19, color: C.sub });
          return;
        }
        viewFace(300, 300, 1.0, { kgb: 1, sinus: 1, kutil: 1, hsv: 1, palsi: 0.5 + 0.5 * Math.sin(tt * 1.5) ** 2 });
        const lab2 = [['KGB servikal membesar', 120, 470, 236, 460], ['Sinusitis kronis', 110, 230, 252, 308], ['HSV (vesikel bibir)', 130, 420, 272, 392], ['HPV: kutil oral', 470, 450, 318, 390], ['Palsi wajah', 470, 200, 352, 250]];
        lab2.forEach(l => { line(l[1], l[2] + 4, l[3], l[4], rgba('#FDA4AF', 0.5), 1.2, [4, 3]); lab(l[0], l[1], l[2]); });
        panel(640, 150, 580, 360, { fill: C.panel });
        text('Lesi orofasial lain pada HIV', 660, 184, { size: 18, weight: 800, color: C.rose });
        bullets(['Pembesaran KGB servikal (kelenjar getah bening leher)', 'Sinusitis kronis: bakteri atau jamur', 'Infeksi HSV (herpes simpleks) dan HPV (kutil oral)', 'Neuropati kranial (gangguan saraf kepala), mis. palsi wajah: satu sisi wajah melemah'], 660, 204, 540, { size: 15, lh: 21, gap: 14 });
      }
    },
    {
      title: 'Coba sendiri: tebak lesinya', dur: 6, interactive: true,
      caps: 'Lihat gambar skematis dan petunjuknya, lalu pilih diagnosis. Perhatikan warna (putih/merah/ungu), bisa dikerok atau tidak, dan lokasinya. Setelah menjawab, baca tatalaksananya, lalu lanjut ke kasus berikutnya.',
      ask: 'Garis merah tegas di sepanjang tepi gusi, tanpa nekrosis papila, itu lesi apa?',
      init(S) { if (S.ci == null) { S.ci = 0; S.sc = 0; S.n = 0; } S.pick = null; },
      draw(G, p, t, S) {
        if (S.ci == null) { S.ci = 0; S.sc = 0; S.n = 0; S.pick = null; }
        const c = CASES[S.ci];
        panel(60, 130, 540, 384, { fill: C.panel2 });
        ctx.save(); rr(60, 130, 540, 384, 14); ctx.clip(); drawView(c.v, c.o, 330, 330); ctx.restore();
        text('Kasus ' + (S.ci + 1) + ' / ' + CASES.length, 78, 154, { size: 13, weight: 700, color: C.sub });
        text('Skor: ' + S.sc + ' / ' + S.n, 1220, 104, { size: 15, weight: 700, color: C.rose, align: 'right' });
        panel(630, 130, 590, 76, { fill: C.panel });
        text('Petunjuk', 648, 152, { size: 12, weight: 700, color: C.rose });
        wrap(c.clue, 648, 160, 556, { size: 14, lh: 19 });
        NAMES.forEach((nm, i) => {
          const x = 630 + (i % 3) * 200, y = 216 + Math.floor(i / 3) * 52;
          let fill = null, stroke = null;
          if (S.pick != null) { if (i === c.a) { fill = rgba(C.ok, 0.2); stroke = C.ok; } else if (i === S.pick) { fill = rgba(C.bad, 0.2); stroke = C.bad; } }
          if (ui.button('nm' + i, x, y, 190, 44, nm, { size: 12, fill, stroke, disabled: S.pick != null })) { S.pick = i; S.n++; if (i === c.a) S.sc++; }
        });
        if (S.pick != null) {
          const ok = S.pick === c.a;
          panel(630, 376, 590, 90, { fill: ok ? '#0F2A22' : '#2A1418', stroke: ok ? C.ok : C.bad });
          text(ok ? 'Benar' : 'Belum tepat: ' + NAMES[c.a], 648, 400, { size: 15, weight: 800, color: ok ? C.ok : C.bad });
          wrap(c.tx, 648, 410, 556, { size: 14, lh: 19 });
          if (ui.button('nx', 1040, 474, 180, 36, S.ci < CASES.length - 1 ? 'Kasus berikutnya' : 'Ulang dari awal', { active: true, size: 13 })) { if (S.ci < CASES.length - 1) S.ci++; else { S.ci = 0; S.sc = 0; S.n = 0; } S.pick = null; }
        } else {
          panel(630, 376, 590, 90, { fill: C.panel2 });
          wrap('Ingat kuncinya: putih bisa dikerok = Candida; putih bergaris tidak bisa dikerok di tepi lidah = OHL; ungu = Kaposi; massa = limfoma; papila mati = nekrotikans.', 648, 392, 556, { size: 14, lh: 19, color: C.sub });
        }
      }
    }
  ],
  quiz: [
    { q: 'Pernyataan yang benar tentang lesi mulut pada HIV adalah…', o: ['Tidak spesifik HIV, makin sering saat CD4 rendah, membaik dengan ARV', 'Hanya muncul pada HIV, jadi cukup untuk mendiagnosis HIV', 'Makin sering saat CD4 tinggi', 'Tidak membaik dengan ARV', 'Kebanyakan berupa kelainan bawaan'], a: 0, ex: ['Benar: lesinya tanda gangguan imun sel T, makin sering saat CD4 rendah dan membaik dengan ARV.', 'Lesinya tidak spesifik HIV; tetap harus tes HIV, lesi hanya petunjuk.', 'Terbalik: lesi makin sering saat CD4 rendah, bukan tinggi.', 'Justru membaik dengan ARV karena CD4 naik kembali.', 'Kebanyakan berupa infeksi oportunistik, bukan kelainan bawaan.'] },
    { q: 'Bentuk kandidiasis oral yang tersering pada HIV, biasanya muncul saat CD4 < 200 sel/µL, adalah…', o: ['Eritematosa', 'Pseudomembranosa (thrush)', 'Hiperplastik', 'Median rhomboid glossitis', 'Keilitis angularis'], a: 1, ex: ['Eritematosa berupa bercak merah di palatum dan dorsum lidah, bukan yang tersering.', 'Thrush: plak putih, bentuk tersering, biasanya saat CD4 < 200 sel/µL.', 'Hiperplastik (menebal) termasuk bentuk lain, bukan yang tersering.', 'Median rhomboid glossitis termasuk bentuk lain di garis tengah lidah.', 'Keilitis angularis di sudut bibir; bentuk lain, bukan yang tersering.'] },
    { q: 'Mana yang termasuk faktor pemicu kandidiasis oral pada pasien HIV?', o: ['Produksi ludah berlebih', 'CD4 tinggi', 'Hiposalivasi (ludah sedikit)', 'Berhenti antimikroba', 'Kebersihan mulut yang sempurna'], a: 2, ex: ['Justru ludah yang sedikit (hiposalivasi) yang jadi faktor, bukan ludah berlebih.', 'Faktornya CD4 rendah, bukan tinggi.', 'Benar: faktornya CD4 rendah, Candida lebih virulen, hiposalivasi, merokok, antimikroba.', 'Pemakaian antimikroba yang jadi faktor, bukan berhentinya.', 'Kebersihan mulut tidak disebut sebagai faktor kandidiasis di materi ini.'] },
    { q: 'Tentang oral hairy leukoplakia (OHL), mana yang benar?', o: ['Lesi pra-kanker yang harus segera dieksisi', 'Bukan pra-kanker, tapi penanda prognosis buruk', 'Disebabkan Candida', 'Paling khas di palatum', 'Plaknya mudah lepas saat dikerok'], a: 1, ex: ['OHL bukan pra-kanker; terapi sering tidak perlu.', 'Benar: OHL bukan pra-kanker, tapi penanda prognosis buruk. Terkait EBV.', 'OHL terkait EBV (virus), bukan jamur Candida.', 'Lokasi khas OHL di sisi lateral lidah, bukan palatum.', 'OHL tidak bisa dihapus; yang lepas saat dikerok adalah thrush.'] },
    { q: 'Plak putih di mukosa mulut pasien HIV lepas saat dikerok kasa. Diagnosis paling mungkin dan terapinya…', o: ['OHL; asiklovir', 'Kandidiasis pseudomembranosa; nistatin topikal, flukonazol bila luas/berat', 'Sarkoma Kaposi; vinblastine', 'Limfoma; kemoterapi', 'LGE; debridement'], a: 1, ex: ['OHL justru tidak bisa dihapus saat dikerok.', 'Benar: plak putih yang bisa dikerok = thrush; terapi nistatin topikal, flukonazol bila luas atau berat.', 'Sarkoma Kaposi berwarna merah/biru/ungu, bukan plak putih.', 'Limfoma berupa massa di gingiva maksila/fauces, bukan plak putih.', 'LGE berupa garis merah di tepi gusi, bukan plak putih.'] },
    { q: 'Pernyataan yang benar tentang sarkoma Kaposi adalah…', o: ['Tumor dari sel epitel, disebabkan EBV', 'Tumor dari sel endotel, disebabkan KSHV, diagnosis dengan biopsi', 'Infeksi jamur, diagnosis dengan kerokan', 'Selalu berupa plak putih', 'Lokasi khasnya di tepi lateral lidah'], a: 1, ex: ['Asalnya sel endotel dan virusnya KSHV; EBV terkait OHL dan limfoma non-Hodgkin.', 'Benar: tumor sel endotel, KSHV (HHV-8), diagnosis biopsi; terapi vinblastine intralesional atau kemoterapi sistemik.', 'Kaposi bukan infeksi jamur; diagnosisnya biopsi.', 'Kaposi berupa makula merah/biru/ungu yang bisa jadi papul, nodul, atau ulkus.', 'Lokasi khasnya palatum, gingiva maksila anterior, dan hidung.'] },
    { q: 'Limfoma non-Hodgkin dan plasmablastic lymphoma oral pada HIV masing-masing terkait virus…', o: ['HSV dan CMV', 'EBV dan KSHV', 'KSHV dan EBV', 'HPV dan HSV', 'CMV dan HPV'], a: 1, ex: ['HSV dan CMV termasuk penyebab ulkus, bukan dua limfoma ini.', 'Benar: non-Hodgkin terkait EBV; plasmablastic lymphoma oral terkait KSHV, agresif dan sering kambuh.', 'Urutannya terbalik: EBV untuk non-Hodgkin, KSHV untuk plasmablastic.', 'HPV menyebabkan kutil oral; HSV infeksi herpes.', 'CMV penyebab ulkus; HPV penyebab kutil oral.'] },
    { q: 'Ciri khas gingivitis/periodontitis nekrotikans pada HIV adalah…', o: ['Kerusakan sebanding dengan banyaknya plak', 'Tidak nyeri dan menyebar merata', 'Tidak sebanding dengan kebersihan mulut, nyeri, terlokalisasi, tulang alveolar hilang cepat', 'Diagnosis harus dengan biopsi', 'Tulang alveolar tetap utuh'], a: 2, ex: ['Justru tidak sebanding: plak sedikit, kerusakan berat.', 'Lesinya nyeri dan terlokalisasi.', 'Benar: tidak sebanding kebersihan mulut, nyeri, terlokalisasi, kehilangan tulang alveolar cepat.', 'Diagnosisnya klinis, bukan biopsi.', 'Kehilangan tulang alveolar terjadi dengan cepat.'] },
    { q: 'Mengapa ulkus mulut pada pasien HIV sering perlu biopsi dan pemeriksaan DNA mikroba?', o: ['Karena semua ulkus pada HIV pasti kanker', 'Karena penyebabnya beragam: aftosa, neoplasma, infeksi oportunistik, obat', 'Karena ulkus hanya muncul pada HIV', 'Supaya tidak perlu terapi', 'Karena biopsi menyembuhkan ulkus'], a: 1, ex: ['Tidak semua; ulkus bisa karena aftosa, infeksi, atau obat.', 'Benar: penyebabnya banyak dan tampak mirip, jadi perlu biopsi dan DNA mikroba; terapi sesuai penyebab.', 'Ulkus bisa muncul pada pasien HIV maupun non-HIV.', 'Biopsi justru untuk menentukan terapi sesuai penyebab.', 'Biopsi untuk diagnosis; nyeri diredakan chlorhexidine dan analgesik topikal.'] },
    { q: 'Garis merah tegas di sepanjang tepi gusi pasien HIV, tanpa nekrosis papila, adalah…', o: ['Linear gingival erythema (LGE)', 'Gingivitis ulseratif nekrotikans', 'Sarkoma Kaposi', 'Kandidiasis eritematosa', 'Keilitis angularis'], a: 0, ex: ['Benar: LGE berupa garis eritem di tepi gusi, termasuk penyakit gusi yang kuat terkait HIV.', 'NUG ditandai papila nekrotik, nyeri, bau, bukan sekadar garis merah.', 'Kaposi berupa makula/nodul merah-ungu, bukan garis di tepi gusi.', 'Kandidiasis eritematosa di palatum dan dorsum lidah, bukan tepi gusi.', 'Keilitis angularis di sudut bibir.'] },
    { q: 'HIV-salivary gland disease ditandai…', o: ['Kutil oral di bibir', 'Parotitis dan hiposalivasi, terutama pada anak', 'Plak putih di lidah', 'Palsi wajah', 'Sinusitis kronis'], a: 1, ex: ['Kutil oral karena HPV, lesi orofasial lain.', 'Benar: parotitis dan hiposalivasi, terutama pada anak.', 'Plak putih di lidah mengarah ke kandidiasis atau OHL.', 'Palsi wajah termasuk neuropati kranial, bukan penyakit kelenjar ludah.', 'Sinusitis kronis (bakteri atau jamur) termasuk lesi orofasial lain.'] }
  ]
});
