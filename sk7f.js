const { C, ctx, ui, M, text, wrap, wrapLines, measure, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob, tooth, person, mouth } = G;

/* ---------- glyph & helper ---------- */
const NEU = '#CBD5E1', NUC = '#7C5BB5', PLT = '#C4B5FD';
const id = v => Math.round(v).toLocaleString('id-ID');
const now = () => performance.now() / 1000;
const kOf = (p, n) => Math.min(n - 1, Math.floor(p * n * 0.999));
const sub = (p, n) => (p * n) % 1;

/* neutrofil: inti bersegmen; band = neutrofil muda (inti seperti tapal kuda) */
function neu(x, y, r, o) {
  o = o || {};
  cellBlob(x, y, r, o.fill || NEU, null, { phase: o.ph || 0, wob: 0.08, alpha: o.alpha, stroke: 'rgba(255,255,255,0.35)' });
  alpha(o.alpha == null ? 1 : o.alpha, () => {
    if (o.band) {
      ctx.beginPath(); ctx.arc(x, y, r * 0.45, Math.PI * 0.15, Math.PI * 0.85, true); ctx.strokeStyle = NUC; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineCap = 'butt';
    } else {
      circle(x - r * 0.38, y + r * 0.1, r * 0.22, NUC); circle(x, y - r * 0.22, r * 0.22, NUC); circle(x + r * 0.38, y + r * 0.1, r * 0.22, NUC);
    }
    if (o.tox) for (let i = 0; i < 6; i++) circle(x + Math.cos(i * 1.7) * r * 0.62, y + Math.sin(i * 2.3) * r * 0.55, 1.6, '#312E81');
  });
}
function bac(x, y, a, o) {
  o = o || {};
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  rr(-9, -4, 18, 8, 4); ctx.fillStyle = o.col || C.ok; ctx.fill(); ctx.restore();
}
function plt(x, y, r, o) {
  o = o || {};
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ellipse(x, y, r, r * 0.72, o.rot || 0, o.col || PLT, 'rgba(255,255,255,0.4)', 1);
  circle(x, y, r * 0.25, rgba('#6D28D9', 0.6));
  ctx.restore();
}
function card(x, y, w, h, title, body, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.on ? '#2A1A24' : C.panel, stroke: o.on ? (o.col || C.maroon2) : C.border, alpha: o.alpha });
  alpha(o.alpha == null ? 1 : o.alpha, () => {
    text(title, x + 16, y + 28, { size: o.ts || 16, weight: 700, color: o.col || C.rose });
    if (body) wrap(body, x + 16, y + 40, w - 32, { size: o.bs || 14, lh: (o.bs || 14) + 5 });
  });
}
function bullets(list, x, y, w, o) {
  o = o || {}; const size = o.size || 15, lh = o.lh || size + 5;
  list.forEach(l => { const c = Array.isArray(l) ? l[1] : (o.dot || C.maroon2); const s = Array.isArray(l) ? l[0] : l; circle(x + 5, y + size * 0.6, 4, c); y += wrap(s, x + 18, y, w - 18, { size, lh, color: o.color }) + (o.gap || 6); });
  return y;
}
function band(x, y, w, h, min, max, zones) {
  zones.forEach(z => { const a = x + (z[0] - min) / (max - min) * w, b = x + (Math.min(z[1], max) - min) / (max - min) * w; ctx.fillStyle = rgba(z[2], 0.6); ctx.fillRect(a, y, b - a, h); });
  rr(x, y, w, h, 4); ctx.strokeStyle = C.border; ctx.lineWidth = 1; ctx.stroke();
}
const NZ = [[0, 500, C.bad], [500, 1000, '#F97316'], [1000, 1500, C.warn], [1500, 7700, C.ok], [7700, 99999, '#F472B6']];
function neuCat(v) {
  if (v < 500) return ['Neutropenia berat', C.bad];
  if (v < 1000) return ['Neutropenia sedang', '#F97316'];
  if (v < 1500) return ['Neutropenia ringan', C.warn];
  if (v <= 7700) return ['Normal', C.ok];
  return ['Neutrofilia', '#F472B6'];
}
/* ikon sederhana */
function kidney(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(28, -34, 30, 30, 0, 30); ctx.bezierCurveTo(-14, 30, -12, 12, -4, 4); ctx.bezierCurveTo(4, -2, 4, -10, -4, -14); ctx.bezierCurveTo(-14, -22, -12, -30, 0, -30); ctx.fillStyle = col || '#9F4A54'; ctx.fill(); ctx.restore(); }
function liver(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-40, -10); ctx.quadraticCurveTo(-30, -30, 10, -26); ctx.quadraticCurveTo(44, -22, 40, -6); ctx.quadraticCurveTo(20, 24, -30, 18); ctx.quadraticCurveTo(-46, 8, -40, -10); ctx.fillStyle = col || '#8B3A3A'; ctx.fill(); ctx.restore(); }
function brain(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ellipse(0, 0, 36, 26, 0, col || '#D8A7B1'); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, 24); ctx.stroke(); for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(-14, i * 10, 8, -1, 1.4); ctx.stroke(); ctx.beginPath(); ctx.arc(14, i * 10, 8, 1.7, 4.2); ctx.stroke(); } ctx.restore(); }
function antibody(x, y, a, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = col || C.warn; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, 0); ctx.lineTo(-6, -8); ctx.moveTo(0, 0); ctx.lineTo(6, -8); ctx.stroke(); ctx.restore(); }

/* state interaktif */
const N4 = { long: false, bshow: 8 };
const SORT = { items: [], msg: '', msgCol: C.sub, done: 0 };
const BINS = [['Produksi turun', 'sumsum membuat terlalu sedikit'], ['Destruksi naik', 'trombosit dihancurkan / terpakai'], ['Sekuestrasi', 'trombosit tertahan (pooling)']];
const CHIPS = [
  ['Anemia aplastik', 0, 'Anemia aplastik: penyakit sumsum, produksi trombosit turun.'],
  ['ITP (autoimun)', 1, 'ITP: autoantibodi menghancurkan trombosit, jadi destruksi naik.'],
  ['Splenomegali', 2, 'Splenomegali (limpa membesar): trombosit tertimbun di limpa = sekuestrasi.'],
  ['Kemoterapi / radioterapi', 0, 'Kemoterapi dan radioterapi menekan sumsum, produksi turun.'],
  ['DIC', 1, 'DIC: trombosit habis terpakai di bekuan kecil di mana-mana, destruksi naik.'],
  ['Penyakit hati', 0, 'Penyakit hati: di gambar slide masuk kelompok produksi turun.'],
  ['Hemangioma', 2, 'Hemangioma (tumor pembuluh darah): trombosit tertimbun di sana = sekuestrasi.'],
  ['MDS', 0, 'MDS: sel punca sumsum displastik, produksi turun.'],
  ['HUS', 1, 'HUS: trombosit terpakai pada proses bekuan/trombosis, destruksi naik.'],
  ['Infeksi virus (HIV, EBV)', 0, 'Infeksi virus (HIV, CMV, rubela, parvovirus B19, EBV): produksi turun.']
];
const BX = i => 70 + i * 390, BY = 300, BW = 360, BH = 236;

defineModule({
  code: 'SK7-F', sk: 7, skName: 'Kelainan darah',
  title: 'Sel darah putih dan trombosit di luar leukemia akut',
  scenes: [
    /* 1 */
    {
      title: 'Neutrofil: kebanyakan atau kekurangan', dur: 14,
      caps: [
        'Neutrofil adalah sel darah putih penjaga garis depan melawan bakteri. Angkanya bisa kebanyakan (neutrofilia) atau kekurangan (neutropenia). Normalnya di antara 1.500 dan 7.700/µL.',
        'Neutrofilia: neutrofil > 7.700/µL. Biasanya bagian dari leukositosis (leukosit total/WBC > 11.000/µL), dan neutrofilia adalah bentuk leukositosis yang paling sering.',
        'Neutropenia: ANC (jumlah neutrofil absolut) < 1.500/µL. Derajat: ringan 1.000–1.500, sedang 500–1.000, berat < 500. Risiko infeksi naik bila ANC < 1.000.'
      ],
      ask: 'Berapa batas angka neutrofilia dan batas angka neutropenia?',
      draw(G, p) {
        let v = 4200; v = lerp(v, 9800, seg(p, 0.33, 0.45)); v = lerp(v, 380, seg(p, 0.67, 0.8));
        const x0 = 90, w = 1100, mx = 11000, X = val => x0 + clamp(val / mx, 0, 1) * w;
        text('Jumlah neutrofil /µL', x0 + w, 146, { size: 13, weight: 700, color: C.sub, align: 'right' });
        band(x0, 160, w, 22, 0, mx, NZ);
        [[500, '500'], [1000, '1.000'], [1500, '1.500'], [7700, '7.700'], [11000, '11.000']].forEach(tk => { line(X(tk[0]), 156, X(tk[0]), 186, C.text, 1); text(tk[1], X(tk[0]), 202, { size: 12, color: C.sub, align: tk[0] === 11000 ? 'right' : 'center' }); });
        text('neutropenia', X(750), 222, { size: 12, weight: 700, color: C.warn, align: 'center' });
        text('normal', X(4600), 202, { size: 13, weight: 700, color: C.ok, align: 'center' });
        text('neutrofilia', X(9350), 202, { size: 13, weight: 700, color: '#F472B6', align: 'center' });
        const cat = neuCat(v);
        ctx.beginPath(); ctx.moveTo(X(v), 156); ctx.lineTo(X(v) - 8, 142); ctx.lineTo(X(v) + 8, 142); ctx.closePath(); ctx.fillStyle = C.text; ctx.fill();
        // pembuluh darah
        panel(70, 236, 1140, 190, { fill: '#2A1218', stroke: rgba(C.maroon2, 0.5), shadow: false });
        const T = now(); const n = clamp(Math.round(v / 330), 1, 32);
        for (let i = 0; i < 18; i++) { const ph = (T * 0.05 + i / 18) % 1; G.rbc(80 + ph * 1120, 256 + ((i * 47) % 150), 9, { alpha: 0.45 }); }
        for (let i = 0; i < n; i++) { const ph = (T * 0.06 + (i * 0.618) % 1) % 1; neu(84 + ph * 1110, 262 + ((i * 53) % 140), 13, { ph: i }); }
        if (v < 1000) for (let i = 0; i < 10; i++) bac(500 + (i % 5) * 60 + Math.sin(T * 2 + i) * 8, 300 + Math.floor(i / 5) * 60 + Math.cos(T * 2 + i) * 6, i);
        text('di dalam pembuluh darah', 1196, 418, { size: 12, color: C.sub, align: 'right' });
        panel(70, 440, 1140, 92, { fill: C.panel, stroke: cat[1] });
        text(id(v) + ' /µL', 96, 494, { size: 30, weight: 800, color: cat[1] });
        text(cat[0], 300, 482, { size: 20, weight: 700, color: cat[1] });
        const d = v > 7700 ? 'Neutrofilia sering bagian dari leukositosis (WBC > 11.000/µL), bentuk tersering.' : v < 1500 ? (v < 1000 ? 'ANC < 1.000: risiko infeksi naik, bakteri lebih mudah berkembang.' : 'Neutropenia ringan.') : 'Pertahanan terhadap bakteri cukup.';
        text(d, 300, 512, { size: 15, color: C.text });
      }
    },
    /* 2 */
    {
      title: 'Neutrofilia: dari mana kelebihannya?', dur: 18,
      caps: [
        'Angka neutrofil tinggi? Pertama curigai artefak (kesalahan sampel). Ulang pemeriksaan dan cek apusan darah sebelum menyimpulkan neutrofilia.',
        'Primer: sumsum sendiri yang memproduksi berlebih. Contoh: MPN (neoplasma mieloproliferatif), CML, dan polisitemia vera.',
        'Reaktif, penyebab paling sering: tubuh bereaksi pada infeksi bakteri (tampak left shift dan granula toksik), inflamasi, obat (steroid, G-CSF), stres, merokok.',
        'Tatalaksana: atasi penyebabnya. Reaksi leukemoid (> 50.000) → leukapheresis (leukosit disaring keluar dari darah), hidrasi, hidroksiurea. CML → imatinib.'
      ],
      ask: 'Apa penyebab neutrofilia yang paling sering? Sebutkan contohnya.',
      draw(G, p) {
        const k = kOf(p, 4), q = sub(p, 4), T = now();
        const cards = [['Artefak', 'Kesalahan sampel. Ulang tes dan cek apusan darah.'], ['Primer', 'Sumsum memproduksi berlebih: MPN, CML, polisitemia vera.'], ['Reaktif (tersering)', 'Infeksi bakteri, inflamasi, obat (steroid, G-CSF), stres, merokok.'], ['Tatalaksana', 'Atasi penyebab. Leukemoid > 50.000: leukapheresis, hidrasi, hidroksiurea. CML: imatinib.']];
        cards.forEach((c, i) => card(70 + i * 290, 360, 270, 172, c[0], c[1], { on: i === k, alpha: i <= k ? 1 : 0.3 }));
        if (k === 0) {
          // tabung -> ulang -> apusan
          ctx.save(); ctx.translate(200, 240); rr(-22, -80, 44, 150, 18); ctx.fillStyle = '#334155'; ctx.fill(); rr(-18, -10, 36, 76, 14); ctx.fillStyle = '#9F1239'; ctx.fill(); rr(-26, -92, 52, 18, 5); ctx.fillStyle = '#7C3AED'; ctx.fill(); ctx.restore();
          text('hasil tinggi?', 200, 340, { size: 14, color: C.sub, align: 'center' });
          arrow(260, 240, 420, 240, { p: seg(q, 0.05, 0.3), color: C.maroon2, lw: 3 });
          alpha(seg(q, 0.2, 0.4), () => { circle(500, 240, 52, C.panel, C.maroon2, 2); ctx.save(); ctx.translate(500, 240); ctx.rotate(T * 2); ctx.beginPath(); ctx.arc(0, 0, 26, 0.3, 5.6); ctx.strokeStyle = C.rose; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); text('ulang tes', 500, 320, { size: 15, weight: 700, align: 'center' }); });
          arrow(570, 240, 730, 240, { p: seg(q, 0.4, 0.6), color: C.maroon2, lw: 3 });
          alpha(seg(q, 0.55, 0.75), () => {
            circle(860, 240, 90, '#F5E6E8', '#94A3B8', 3);
            for (let i = 0; i < 12; i++) G.rbc(860 + Math.cos(i * 2.1) * 60, 240 + Math.sin(i * 1.3) * 55, 10, { alpha: 0.8 });
            neu(840, 220, 18, {}); neu(895, 265, 18, {});
            text('apusan darah: lihat sel langsung', 860, 352, { size: 14, color: C.sub, align: 'center' });
          });
          return;
        }
        // sumsum -> pembuluh -> jaringan
        const hot = k === 1;
        panel(70, 140, 220, 200, { fill: hot ? '#4A1520' : '#2A1A24', stroke: hot ? C.bad : C.maroon2, shadow: false });
        text('Sumsum tulang', 180, 166, { size: 15, weight: 700, align: 'center', color: C.rose });
        for (let i = 0; i < 9; i++) neu(110 + (i % 3) * 70, 205 + Math.floor(i / 3) * 44, 13, { ph: T + i, band: k === 2 && i % 2 === 0 });
        rr(290, 205, 600, 70, 30); ctx.fillStyle = '#2A1218'; ctx.fill(); ctx.strokeStyle = rgba(C.maroon2, 0.6); ctx.lineWidth = 2; ctx.stroke();
        if (k !== 3) text('pembuluh darah', 590, 298, { size: 12, color: C.sub, align: 'center' });
        panel(910, 140, 300, 200, { fill: '#2B1B20', stroke: C.border, shadow: false });
        text(k === 2 ? 'Jaringan terinfeksi' : 'Jaringan', 1060, 166, { size: 15, weight: 700, align: 'center', color: C.rose });
        const N = k === 1 ? 18 : k === 2 ? 12 : 16, sp = k === 1 ? 0.35 : 0.22;
        for (let i = 0; i < N; i++) {
          const ph = (T * sp + i / N) % 1; const x = lerp(300, 880, ph), y = 240 + Math.sin(i * 2.3) * 18;
          if (k === 3 && x > 600 && i % 2) continue;
          neu(x, y, 12, { ph: i, band: k === 2 && i % 3 === 0, tox: k === 2 && i % 3 === 1 });
        }
        if (k === 1) { pill('sumsum berlebih', 180, 300, { align: 'center', fill: C.bad, size: 12 }); text('tanpa infeksi pun neutrofil membanjir', 1060, 250, { size: 14, color: C.sub, align: 'center' }); }
        if (k === 2) {
          for (let i = 0; i < 8; i++) bac(960 + (i % 4) * 60 + Math.sin(T * 2 + i) * 6, 215 + Math.floor(i / 4) * 60, i * 0.7, { alpha: 1 - seg(q, 0.5, 1) * (i % 2) });
          for (let i = 0; i < 3; i++) neu(990 + i * 80, 300, 13, { ph: i });
          ctx.save(); ctx.setLineDash([6, 6]); ctx.lineDashOffset = -T * 30; ctx.beginPath(); ctx.moveTo(1000, 140); ctx.quadraticCurveTo(600, 60, 250, 140); ctx.strokeStyle = C.warn; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
          text('sinyal infeksi → sumsum melepas neutrofil', 620, 130, { size: 13, color: C.warn, align: 'center' });
          pill('left shift', 470, 300, { align: 'center', size: 12 }); pill('granula toksik', 700, 300, { align: 'center', size: 12 });
          ui.tip(470, 330, 'Left shift: makin banyak neutrofil muda (bentuk batang, inti seperti tapal kuda) ikut dilepas ke darah.');
          ui.tip(700, 330, 'Granula toksik: butiran gelap kasar di sitoplasma neutrofil saat melawan infeksi.');
          ui.tip(820, 380, 'G-CSF: faktor yang merangsang sumsum membuat neutrofil; sebagai obat bisa menaikkan angka neutrofil.');
        }
        if (k === 3) {
          rr(560, 180, 120, 120, 12); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.strokeStyle = C.rose; ctx.lineWidth = 2; ctx.stroke();
          text('saring', 620, 236, { size: 14, weight: 700, align: 'center', color: C.rose }); text('leukosit', 620, 254, { size: 13, align: 'center', color: C.sub });
          arrow(620, 300, 620, 330, { color: C.rose }); text('leukapheresis', 620, 348, { size: 13, weight: 700, color: C.rose, align: 'center' });
          pill('hidrasi', 1060, 220, { align: 'center', size: 13 }); pill('hidroksiurea', 1060, 258, { align: 'center', size: 13 }); pill('CML → imatinib', 1060, 296, { align: 'center', size: 13, fill: '#4C1D95' });
          ui.tip(1150, 270, 'Hidroksiurea: obat yang menekan produksi sel di sumsum. Imatinib: obat penghambat BCR-ABL pada CML.');
        }
      }
    },
    /* 3 */
    {
      title: 'Neutropenia: penyebab dan tandanya di mulut', dur: 18,
      caps: [
        'Neutropenia kongenital (bawaan sejak lahir), contohnya sindrom Shwachman-Diamond dan severe congenital neutropenia (neutropenia bawaan berat).',
        'Neutropenia didapat: kemoterapi, obat (penisilin, sulfonamid), kurang vitamin B12/folat, dan infeksi seperti hepatitis, HIV, TBC, tifoid.',
        'Tanda bahaya kelainan darah kelompok infeksi dan ulser: sariawan berulang tanpa sebab, infeksi gigi sulit sembuh, demam, nyeri tenggorok.',
        'Tatalaksana: antibiotik sesuai infeksi dan kebersihan mulut optimal. Bila curiga: tunda tindakan invasif → minta darah lengkap (CBC) → rujuk ke dokter.'
      ],
      ask: 'Sebutkan dua penyebab neutropenia didapat.',
      draw(G, p) {
        const k = kOf(p, 4), q = sub(p, 4), T = now();
        // kiri: penyebab
        panel(70, 130, 540, 84, { fill: k === 0 ? '#2A1A24' : C.panel, stroke: k === 0 ? C.maroon2 : C.border });
        text('Kongenital', 90, 160, { size: 16, weight: 700, color: C.rose });
        alpha(seg(p, 0.02, 0.12), () => { pill('Shwachman-Diamond', 90, 174, { size: 13, fill: '#4C1D95' }); pill('Severe congenital neutropenia', 270, 174, { size: 13, fill: '#4C1D95' }); });
        panel(70, 226, 540, 200, { fill: k === 1 ? '#2A1A24' : C.panel, stroke: k === 1 ? C.maroon2 : C.border, alpha: k >= 1 ? 1 : 0.35 });
        alpha(k >= 1 ? 1 : 0.35, () => {
          text('Didapat', 90, 256, { size: 16, weight: 700, color: C.rose });
          const rows = [['Obat', ['Kemoterapi', 'Penisilin', 'Sulfonamid']], ['Gizi', ['Kurang B12/folat']], ['Infeksi', ['Hepatitis', 'HIV', 'TBC', 'Tifoid']]];
          rows.forEach((r, i) => { const y = 276 + i * 48; text(r[0], 90, y + 20, { size: 14, color: C.sub, weight: 700 }); let x = 160; r[1].forEach((s, j) => { const a = k >= 1 ? seg(q + (k > 1 ? 1 : 0), 0.05 + (i * 3 + j) * 0.06, 0.15 + (i * 3 + j) * 0.06) : 1; alpha(a, () => { x += pill(s, x, y + 2, { size: 13 }) + 8; }); if (a <= 0) x += measure(s, 13, 600) + 30; }); });
        });
        // kanan: mulut
        panel(640, 130, 570, 296, { fill: C.panel, stroke: k === 2 ? C.maroon2 : C.border });
        const P = mouth(925, 240, 0.6, {});
        const show = k >= 2 ? 1 : 0.0;
        alpha(show, () => {
          [[P.buccal[0] + 8, P.buccal[1] - 8], [P.lipL[0] + 30, P.lipL[1] - 10], [P.tongueL[0] + 20, P.tongueL[1] - 10], [P.buccalR[0] - 8, P.buccalR[1] + 12]].forEach((u, i) => { const a = k > 2 ? 1 : seg(q, 0.05 + i * 0.08, 0.2 + i * 0.08); ellipse(u[0], u[1], 11 * a + 0.1, 8 * a + 0.1, 0, '#F1E7C8', '#DC2626', 2.5); });
          for (let i = 0; i < 6; i++) bac(P.gingL[0] - 40 + i * 14 + Math.sin(T * 3 + i) * 3, P.gingL[1] - 8 + Math.cos(T * 2 + i) * 3, i);
          bullets([['Sariawan berulang tanpa sebab', C.bad], ['Infeksi gigi sulit sembuh', C.bad], ['Demam', C.warn], ['Nyeri tenggorok', C.warn]].slice(0, 4), 670, 334, 260, { size: 14, lh: 18, gap: 4 });
          text('neutrofil sedikit →', 1180, 352, { size: 14, color: C.sub, align: 'right' }); text('bakteri sulit dikendalikan', 1180, 374, { size: 14, color: C.sub, align: 'right' });
        });
        if (k < 2) text('tanda di mulut muncul di langkah berikutnya', 925, 380, { size: 14, color: C.dim, align: 'center' });
        // bawah: alur
        alpha(k === 3 ? 1 : 0.2, () => {
          const st = [['Tunda tindakan invasif', C.warn], ['Minta darah lengkap (CBC)', C.rose], ['Rujuk ke dokter', C.ok]];
          st.forEach((s, i) => { const a = k === 3 ? seg(q, 0.05 + i * 0.2, 0.25 + i * 0.2) : 1; const x = 70 + i * 300; panel(x, 442, 270, 88, { fill: C.panel, stroke: s[1], alpha: a }); alpha(a, () => { text(String(i + 1), x + 26, 494, { size: 26, weight: 800, color: s[1], align: 'center' }); wrap(s[0], x + 50, 468, 205, { size: 16, weight: 700, lh: 20 }); }); if (i < 2) arrow(x + 272, 486, x + 298, 486, { p: a, color: C.maroon2 }); });
          panel(970, 442, 240, 88, { fill: '#2A1A24', stroke: C.maroon2 });
          wrap('Antibiotik sesuai infeksi + kebersihan mulut optimal', 986, 458, 210, { size: 14, lh: 19, weight: 600 });
        });
      }
    },
    /* 4 */
    {
      title: 'Coba sendiri: geser hitung neutrofil', dur: 4, interactive: true,
      caps: 'Geser jumlah neutrofil. Lihat berapa bakteri yang lolos di jaringan gusi, kategorinya, dan artinya buat dokter gigi. Coba juga tombol "> 7 hari" saat ANC di bawah 1.000.',
      ask: 'Pada ANC berapa risiko infeksi mulai naik?',
      init() { N4.long = false; N4.bshow = 3; ui.set('anc', 4000); },
      draw(G, p) {
        const v = ui.slider('anc', 90, 128, 580, 0, 12000, 4000, { step: 100, label: 'Neutrofil / ANC', fmt: x => id(x) + ' /µL', bands: NZ.map(z => [z[0], Math.min(z[1], 12000), z[2]]) });
        [[500, '500', 178], [1000, '1.000', 188], [1500, '1.500', 178], [7700, '7.700', 178]].forEach(tk => text(tk[1], 90 + tk[0] / 12000 * 580, tk[2], { size: 11, color: C.sub, align: 'center' }));
        const cat = neuCat(v), T = now();
        // jaringan gusi
        panel(70, 192, 620, 340, { fill: '#3A1820', stroke: rgba(C.maroon2, 0.6), shadow: false });
        text('Jaringan gusi', 90, 218, { size: 14, weight: 700, color: C.rose });
        const nb = v < 500 ? 22 : v < 1000 ? 14 : v < 1500 ? 6 : 2;
        N4.bshow = lerp(N4.bshow, nb, 0.04);
        const B = [];
        for (let i = 0; i < Math.round(N4.bshow); i++) { const bx = 110 + ((i * 97) % 540), by = 240 + ((i * 61) % 270); B.push([bx, by]); bac(bx + Math.sin(T * 2 + i) * 5, by + Math.cos(T * 1.7 + i) * 4, i * 0.9); }
        const nn = clamp(Math.round(v / 400), 0, 30);
        for (let i = 0; i < nn; i++) {
          let hx = 110 + ((i * 131 + 40) % 540), hy = 250 + ((i * 83 + 20) % 260);
          if (B.length) { const b = B[i % B.length]; const f = 0.35 + 0.25 * Math.sin(T * 1.5 + i); hx = lerp(hx, b[0], f); hy = lerp(hy, b[1], f); }
          neu(hx, hy, 12, { ph: T + i });
        }
        text('bakteri: ' + Math.round(N4.bshow) + ' · neutrofil: ' + nn, 670, 522, { size: 13, color: C.sub, align: 'right' });
        // panel keputusan
        panel(720, 128, 490, 404, { fill: C.panel, stroke: cat[1], lw: 2 });
        text(cat[0], 744, 166, { size: 24, weight: 800, color: cat[1] });
        text(id(v) + ' /µL', 1186, 166, { size: 18, weight: 700, color: C.rose, align: 'right' });
        let L;
        if (v < 1000) {
          L = [['Risiko infeksi naik (ANC < 1.000)', C.bad], ['Waspada sariawan berulang, infeksi gigi sulit sembuh', C.warn], ['Bila curiga: tunda invasif → CBC → rujuk', C.rose], ['Antibiotik sesuai infeksi; kebersihan mulut optimal', C.ok]];
        } else if (v < 1500) {
          L = [['Sudah neutropenia (ANC < 1.500), derajat ringan', C.warn], ['Risiko infeksi naik bila turun di bawah 1.000', C.sub], ['Cari penyebab: obat, kemoterapi, B12/folat, infeksi', C.rose], ['Jaga kebersihan mulut optimal', C.ok]];
        } else if (v <= 7700) {
          L = [['Rentang normal 1.500–7.700/µL', C.ok], ['Neutrofil cukup untuk menahan bakteri', C.ok], ['Tidak ada tanda neutropenia maupun neutrofilia', C.sub]];
        } else {
          L = [['Neutrofilia (> 7.700/µL)', '#F472B6'], ['Ulang tes dan cek apusan: artefak?', C.warn], ['Tersering reaktif: cari infeksi bakteri, inflamasi, obat, stres, merokok', C.rose], ['Primer: sumsum berlebih (MPN, CML, polisitemia vera)', C.sub], ['Tatalaksana: atasi penyebabnya', C.ok]];
        }
        bullets(L, 744, 190, 446, { size: 15, lh: 20, gap: 9 });
        if (v < 1000) {
          if (ui.button('long', 744, 402, 200, 40, N4.long ? 'Sudah > 7 hari' : 'Belum > 7 hari', { active: N4.long, size: 14 })) N4.long = !N4.long;
          text('klik untuk ganti', 954, 427, { size: 12, color: C.dim });
          panel(744, 452, 442, 66, { fill: N4.long ? rgba(C.ok, 0.15) : '#0F172A', stroke: N4.long ? C.ok : C.border, shadow: false });
          wrap(N4.long ? 'ANC < 1.000/µL lebih dari 7 hari → beri antibiotik sebelum tindakan.' : 'Kriteria antibiotik (ANC < 1.000/µL lebih dari 7 hari) belum terpenuhi.', 760, 466, 410, { size: 14, lh: 19, weight: 600, color: N4.long ? C.ok : C.sub });
        } else {
          text('Turunkan ANC di bawah 1.000 untuk melihat aturan antibiotik.', 744, 500, { size: 13, color: C.dim });
        }
      }
    },
    /* 5 */
    {
      title: 'Limfoma: NHL, Hodgkin, Burkitt', dur: 20,
      caps: [
        'Non-Hodgkin lymphoma (NHL) punya tiga laju: indolen (lambat), agresif (DLBCL, sekitar 40%), dan sangat agresif. Gejala B: demam, keringat malam, berat badan turun.',
        'Di mulut, NHL bisa tampil sebagai massa gingiva, ulser tak sembuh, parestesia (baal/kesemutan), rarefaksi tulang (tulang menipis), atau tumor cepat tumbuh dari soket pasca cabut.',
        'Hodgkin: usia bimodal (dua puncak usia), sel Reed-Sternberg (penanda CD15, CD30), terapi ABVD. Radiasi servikal (leher) → xerostomia (mulut kering), maka beri fluoride.',
        'Burkitt: translokasi MYC + EBV. Rahang bengkak, gigi goyang, open bite anterior; radiografi "teeth floating in air" dan sun-ray; histopatologi "starry sky".'
      ],
      ask: 'Tanda radiografi Burkitt di rahang apa? Kenapa pasien Hodgkin pasca radiasi leher diberi fluoride?',
      draw(G, p) {
        const k = kOf(p, 4), q = sub(p, 4), T = now();
        const CR = [
          ['Non-Hodgkin (NHL)', ['Indolen, agresif (DLBCL ±40%), sangat agresif', 'Gejala B: demam, keringat malam, berat badan turun', 'Terapi: CHOP-R, radioterapi']],
          ['NHL di rongga mulut', ['Massa gingiva', 'Ulser tak sembuh', 'Parestesia', 'Rarefaksi tulang', 'Tumor cepat tumbuh dari soket pasca cabut']],
          ['Hodgkin', ['Usia bimodal', 'Sel Reed-Sternberg (CD15, CD30)', 'Terapi ABVD', 'Radiasi servikal → xerostomia → beri fluoride']],
          ['Burkitt', ['Translokasi MYC + EBV', 'Rahang bengkak, gigi goyang, open bite anterior', 'Radiografi: "teeth floating in air", sun-ray', 'Histopatologi: starry sky', 'Kemoterapi intensif']]
        ];
        panel(730, 130, 480, 402, { fill: '#2A1A24', stroke: C.maroon2 });
        text(CR[k][0], 754, 168, { size: 22, weight: 800, color: C.rose });
        bullets(CR[k][1], 754, 194, 430, { size: 16, lh: 22, gap: 12 });
        if (k === 0) {
          const R = [['Indolen', 0.25, C.ok], ['Agresif (DLBCL ±40%)', 0.6, C.warn], ['Sangat agresif', 1, C.bad]];
          text('Laju pertumbuhan', 80, 150, { size: 14, weight: 700, color: C.sub });
          R.forEach((r, i) => { const y = 170 + i * 58; const f = ((T * 0.25 * r[1]) % 1); text(r[0], 80, y + 18, { size: 15, weight: 700 }); rr(300, y + 4, 380, 20, 10); ctx.fillStyle = C.panel; ctx.fill(); rr(300, y + 4, 380 * Math.max(0.03, f), 20, 10); ctx.fillStyle = r[2]; ctx.fill(); });
          text('Gejala B', 80, 368, { size: 14, weight: 700, color: C.sub });
          const a = seg(q, 0.4, 0.7);
          alpha(a, () => {
            // termometer
            rr(130, 390, 16, 80, 8); ctx.fillStyle = '#E2E8F0'; ctx.fill(); circle(138, 478, 16, C.bad); rr(134, 420, 8, 54, 4); ctx.fillStyle = C.bad; ctx.fill();
            text('demam', 138, 520, { size: 14, align: 'center' });
            for (let i = 0; i < 4; i++) { const ph = (T * 0.8 + i * 0.25) % 1; ctx.beginPath(); const dx = 330 + (i - 1.5) * 26, dy = 400 + ph * 70; ctx.moveTo(dx, dy - 10); ctx.quadraticCurveTo(dx + 8, dy + 4, dx, dy + 6); ctx.quadraticCurveTo(dx - 8, dy + 4, dx, dy - 10); ctx.fillStyle = rgba('#7DD3FC', 1 - ph); ctx.fill(); }
            text('keringat malam', 330, 520, { size: 14, align: 'center' });
            rr(500, 440, 110, 40, 8); ctx.fillStyle = '#475569'; ctx.fill(); text(Math.round(lerp(60, 52, (T * 0.3) % 1)) + ' kg', 555, 467, { size: 16, weight: 700, align: 'center' });
            arrow(630, 420, 630, 480, { color: C.bad });
            text('berat badan turun', 560, 520, { size: 14, align: 'center' });
          });
        } else if (k === 1) {
          // potongan rahang bawah: tulang, gigi, soket
          panel(80, 140, 620, 384, { fill: '#1A1214', stroke: C.border, shadow: false });
          const rar = seg(q, 0.5, 0.9);
          rr(110, 300, 560, 200, 30); ctx.fillStyle = mix('#D6CBB5', '#6B5E55', rar * 0.6); ctx.fill();
          for (let i = 0; i < 70; i++) circle(130 + (i * 53) % 520, 320 + (i * 37) % 160, 3 + (i % 3), rgba('#1A1214', 0.15 + rar * 0.5));
          ctx.beginPath(); ctx.moveTo(110, 300); for (let x = 110; x <= 670; x += 20) ctx.lineTo(x, 286 + Math.sin(x / 40) * 4); ctx.lineTo(670, 300); ctx.closePath(); ctx.fillStyle = '#C9636E'; ctx.fill();
          [200, 290, 500, 590].forEach(x => tooth(x, 250, 64, 120, {}));
          // soket + massa tumbuh
          rr(370, 286, 60, 80, 20); ctx.fillStyle = '#3B0F17'; ctx.fill();
          const g = seg(q, 0.05, 0.6);
          cellBlob(400, 300 - 40 * g, 20 + 44 * g, '#9D3E73', null, { wob: 0.12, phase: T, stroke: '#F0ABFC' });
          text('tumor tumbuh dari soket pasca cabut', 400, 172, { size: 14, weight: 700, color: '#F0ABFC', align: 'center', alpha: g });
          ellipse(240, 292, 22, 7, 0, '#F1E7C8', '#DC2626', 2); text('ulser tak sembuh', 96, 166, { size: 13, color: C.text });
          line(150, 172, 236, 286, C.sub, 1);
          text('rarefaksi tulang', 560, 492, { size: 13, weight: 700, color: C.warn, alpha: rar });
          ui.tip(400, 230, 'Massa ini contoh "tumor cepat tumbuh dari soket pasca cabut", salah satu tanda NHL di mulut.');
        } else if (k === 2) {
          // sel Reed-Sternberg
          cellBlob(200, 240, 80, '#E9D5FF', null, { wob: 0.05, phase: T * 0.5 });
          ellipse(170, 240, 30, 40, 0.2, '#6D28D9'); ellipse(232, 240, 30, 40, -0.2, '#6D28D9'); circle(170, 236, 8, '#F472B6'); circle(232, 236, 8, '#F472B6');
          pill('CD15', 110, 336, { size: 13 }); pill('CD30', 220, 336, { size: 13 });
          text('sel Reed-Sternberg', 200, 150, { size: 15, weight: 700, align: 'center', color: C.rose });
          // kurva bimodal
          text('usia bimodal', 80, 400, { size: 14, weight: 700, color: C.sub });
          ctx.beginPath(); for (let i = 0; i <= 100; i++) { const x = 80 + i * 2.6, y = 510 - 70 * (Math.exp(-((i - 25) ** 2) / 120) + 0.75 * Math.exp(-((i - 75) ** 2) / 150)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = C.rose; ctx.lineWidth = 3; ctx.stroke();
          line(80, 512, 350, 512, C.border, 1); text('usia →', 350, 528, { size: 11, color: C.sub, align: 'right' });
          // radiasi leher → mulut kering → fluoride
          person(520, 330, 1.6, { color: '#475569' });
          const rd = seg(q, 0.1, 0.5);
          for (let i = 0; i < 5; i++) { const yy = 260 + i * 8; arrow(690, yy - 40 + i * 4, 545, yy, { p: rd, color: rgba(C.warn, 0.8), lw: 2, head: 7 }); }
          text('radiasi servikal', 640, 200, { size: 14, weight: 700, color: C.warn, align: 'center' });
          const dry = seg(q, 0.45, 0.75);
          for (let i = 0; i < 5; i++) { const ph = (T + i * 0.2) % 1; circle(470 + i * 10, 300 + ph * 30, 3, rgba('#7DD3FC', (1 - ph) * (1 - dry))); }
          alpha(dry, () => text('xerostomia', 520, 440, { size: 15, weight: 700, align: 'center', color: '#7DD3FC' }));
          alpha(seg(q, 0.7, 0.9), () => { rr(600, 440, 90, 40, 8); ctx.fillStyle = C.ok; ctx.fill(); text('F', 645, 467, { size: 22, weight: 800, align: 'center', color: '#0B1120' }); text('fluoride', 645, 500, { size: 14, align: 'center', color: C.ok }); });
          ui.tip(520, 420, 'Xerostomia: mulut kering karena kelenjar ludah terkena radiasi. Ludah sedikit membuat gigi rentan, maka diberi fluoride.');
        } else {
          // radiografi rahang Burkitt
          panel(80, 140, 620, 384, { fill: '#0B0F14', stroke: C.border, shadow: false });
          text('radiografi rahang', 100, 168, { size: 13, color: C.sub });
          const er = seg(q, 0.1, 0.6);
          ctx.save(); ctx.beginPath(); ctx.rect(120, 300, 540, 160); ctx.fillStyle = '#9CA3AF'; ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
          ellipse(390, 330, 200 * er + 1, 90 * er + 1, 0, '#0B0F14');
          ctx.restore();
          // spikula sun-ray
          const sr = seg(q, 0.45, 0.8);
          for (let i = 0; i < 18; i++) { const a = Math.PI * (0.15 + i * 0.04); const x1 = 390 + Math.cos(a) * 220, y1 = 410 + Math.sin(a) * 50; line(x1, y1, x1 + Math.cos(a) * 30 * sr, y1 + Math.sin(a) * 30 * sr, '#CBD5E1', 2); }
          [180, 260, 340, 420, 500, 580].forEach((x, i) => { const fl = Math.abs(x - 390) < 200 ? er : 0; ctx.save(); ctx.globalAlpha = 0.95; tooth(x, 262 - fl * 8 + Math.sin(T * 2 + i) * 2 * fl, 60, 130, { fill: '#F1F5F9' }); ctx.restore(); });
          alpha(er, () => { pill('teeth floating in air', 300, 196, { size: 14 }); });
          alpha(sr, () => { pill('sun-ray', 560, 476, { size: 14 }); });
          ui.tip(390, 340, '"Teeth floating in air": tulang di sekitar akar habis, gigi tampak melayang tanpa penyangga. Sun-ray: garis tulang tipis memancar seperti sinar matahari.');
        }
      }
    },
    /* 6 */
    {
      title: 'Sindrom mielodisplastik dan mieloma multipel', dur: 20,
      caps: [
        'MDS (sindrom mielodisplastik): sel punca sumsum displastik (bentuk dan pematangannya abnormal). Biasanya usia > 60 tahun dengan sitopenia (hitung sel darah rendah) kronis, dan bisa berubah menjadi AML.',
        'Patokan di materi: blas < 20% dan displasia ≥ 10%. Terapi: transfusi, azacitidine, dan HSCT (transplantasi sel punca hematopoietik) yang bersifat kuratif.',
        'Mieloma multipel: keganasan sel plasma di sumsum. Hafalkan CRAB: kalsium tinggi, gagal ginjal (renal), anemia, lesi tulang (bone).',
        'Di kepala: lesi punched-out (lubang bulat berbatas tegas) di tengkorak dan rahang, mandibula lebih sering daripada maksila. Waspada MRONJ dan perdarahan pasca bedah.'
      ],
      ask: 'Apa kepanjangan CRAB pada mieloma multipel?',
      draw(G, p) {
        const k = kOf(p, 4), q = sub(p, 4), T = now();
        const mds = k < 2;
        // sumsum
        panel(70, 130, 560, 250, { fill: 'rgba(127,29,29,0.14)', stroke: rgba(C.maroon2, 0.4), shadow: false });
        text(mds ? 'Sumsum pada MDS' : 'Sumsum pada mieloma multipel', 90, 156, { size: 15, weight: 700, color: C.rose });
        for (let i = 0; i < 24; i++) {
          const cx = 110 + (i % 8) * 68, cy = 200 + Math.floor(i / 8) * 62; const j = Math.sin(T + i) * 2;
          if (mds) { const dys = i % 3 !== 1; cellBlob(cx + j, cy, 18, dys ? '#A78BFA' : '#94A3B8', dys ? '#4C1D95' : '#475569', { wob: dys ? 0.22 : 0.06, phase: i * 1.3, nr: dys ? 0.5 : 0.4, nx: dys ? 5 : 0 }); }
          else { const pc = (i * 5) % 24 < Math.round(seg(q + (k > 2 ? 1 : 0), 0, 0.6) * 20) + 4; if (pc) { ellipse(cx + j, cy, 22, 16, 0.3, '#60A5FA'); circle(cx + j + 9, cy - 2, 8, '#1E3A8A'); } else cellBlob(cx + j, cy, 15, '#94A3B8', '#475569', { nr: 0.4, phase: i }); }
        }
        if (mds) {
          text('sel punca displastik (bentuk aneh)', 610, 372, { size: 13, color: '#C4B5FD', align: 'right' });
          ui.tip(380, 190, 'Displastik: sel tumbuh dengan bentuk dan pematangan yang tidak normal, sehingga sel darah matang yang keluar sedikit.');
        } else {
          text('sel plasma ganas (biru) memenuhi sumsum', 610, 372, { size: 13, color: '#93C5FD', align: 'right' });
        }
        if (k === 0) {
          panel(660, 130, 550, 250, { fill: C.panel });
          text('Sitopenia kronis', 684, 162, { size: 17, weight: 700, color: C.rose });
          [['Eritrosit', '#C2414B'], ['Leukosit', '#94A3B8'], ['Trombosit', PLT]].forEach((r, i) => { const y = 186 + i * 50; text(r[0], 684, y + 18, { size: 15 }); rr(800, y + 4, 380, 18, 9); ctx.fillStyle = C.border; ctx.fill(); rr(800, y + 4, 380 * lerp(0.8, 0.35, seg(q, 0.1, 0.6)), 18, 9); ctx.fillStyle = r[1]; ctx.fill(); });
          pill('usia > 60 tahun', 684, 340, { size: 13, fill: '#334155' });
          panel(70, 400, 1140, 130, { fill: '#2A1A24', stroke: C.maroon2, alpha: seg(q, 0.5, 0.8) });
          alpha(seg(q, 0.5, 0.8), () => { text('MDS', 200, 476, { size: 30, weight: 800, align: 'center', color: '#C4B5FD' }); arrow(280, 466, 560, 466, { p: seg(q, 0.6, 0.9), color: C.bad, lw: 4, head: 14 }); text('risiko berubah menjadi', 420, 448, { size: 14, color: C.sub, align: 'center' }); text('AML', 640, 478, { size: 30, weight: 800, align: 'center', color: C.bad }); text('(leukemia mieloid akut)', 940, 474, { size: 14, color: C.sub, align: 'center' }); });
        } else if (k === 1) {
          panel(660, 130, 550, 250, { fill: C.panel });
          text('Patokan MDS', 684, 162, { size: 17, weight: 700, color: C.rose });
          const bar = (y, lab, lo, hi, col, note) => { text(lab, 684, y, { size: 15, weight: 700 }); rr(684, y + 12, 500, 22, 6); ctx.fillStyle = C.border; ctx.fill(); ctx.fillStyle = rgba(col, 0.7); ctx.fillRect(684 + lo * 5, y + 12, (hi - lo) * 5, 22); text(note, 684, y + 64, { size: 13, color: col }); };
          bar(196, 'Blas', 0, 20, C.ok, 'MDS: blas < 20% (zona hijau)');
          bar(290, 'Displasia', 10, 100, C.warn, 'MDS: displasia ≥ 10% (zona kuning)');
          [0, 20, 100].forEach(v => text(v + '%', 684 + v * 5, 246, { size: 11, color: C.sub, align: v === 100 ? 'right' : 'center' }));
          const th = [['Transfusi', '#334155'], ['Azacitidine', '#4C1D95'], ['HSCT (kuratif)', C.maroon]];
          th.forEach((x, i) => { const a = seg(q, 0.2 + i * 0.15, 0.35 + i * 0.15); alpha(a, () => { panel(70 + i * 385, 404, 360, 120, { fill: i === 2 ? '#2A1A24' : C.panel, stroke: i === 2 ? C.maroon2 : C.border }); text(x[0], 250 + i * 385, 456, { size: 22, weight: 800, align: 'center', color: i === 2 ? C.rose : C.text }); text(['mengganti sel darah', 'obat', 'transplantasi sel punca: kuratif'][i], 250 + i * 385, 486, { size: 14, color: C.sub, align: 'center' }); }); });
        } else if (k === 2) {
          const L = [['C', 'Kalsium tinggi', C.warn], ['R', 'Gagal ginjal', '#60A5FA'], ['A', 'Anemia', '#C2414B'], ['B', 'Lesi tulang', '#E2E8F0']];
          L.forEach((l, i) => { const a = seg(q, 0.1 + i * 0.15, 0.25 + i * 0.15); alpha(a, () => { const x = 660 + (i % 2) * 280, y = 130 + Math.floor(i / 2) * 130; panel(x, y, 260, 116, { fill: C.panel, stroke: l[2] }); text(l[0], x + 46, y + 74, { size: 54, weight: 800, color: l[2], align: 'center' }); text(l[1], x + 90, y + 66, { size: 18, weight: 700 }); }); });
          panel(70, 400, 1140, 130, { fill: '#2A1A24', stroke: C.maroon2 });
          text('Mieloma multipel = keganasan sel plasma di sumsum', 640, 456, { size: 22, weight: 700, align: 'center', color: C.rose });
          text('Sel plasma ganas memenuhi sumsum dan merusak tulang', 640, 490, { size: 15, align: 'center', color: C.sub });
        } else {
          // tengkorak + rahang dengan lesi punched-out
          panel(660, 130, 550, 400, { fill: '#0B0F14', stroke: C.border, shadow: false });
          const cx = 935;
          ellipse(cx, 260, 150, 110, 0, '#9CA3AF');
          rr(cx - 110, 300, 220, 80, 30); ctx.fillStyle = '#9CA3AF'; ctx.fill();
          ellipse(cx - 50, 315, 30, 22, 0, '#0B0F14'); ellipse(cx + 50, 315, 30, 22, 0, '#0B0F14');
          ctx.beginPath(); ctx.moveTo(cx - 105, 395); ctx.quadraticCurveTo(cx - 100, 490, cx, 495); ctx.quadraticCurveTo(cx + 100, 490, cx + 105, 395); ctx.lineTo(cx + 80, 395); ctx.quadraticCurveTo(cx + 70, 460, cx, 465); ctx.quadraticCurveTo(cx - 70, 460, cx - 80, 395); ctx.closePath(); ctx.fillStyle = '#9CA3AF'; ctx.fill();
          const holes = [[cx - 80, 220, 12], [cx + 30, 190, 10], [cx + 90, 250, 9], [cx - 20, 260, 8], [cx - 90, 440, 9], [cx + 88, 440, 9], [cx - 60, 475, 7], [cx + 50, 478, 8], [cx, 486, 6], [cx + 60, 356, 6]];
          holes.forEach((h, i) => { const a = seg(q, 0.05 + i * 0.05, 0.12 + i * 0.05); if (a > 0) circle(h[0], h[1], h[2] * a, '#0B0F14', '#E5E7EB', 1.5); });
          text('punched-out', 700, 160, { size: 14, weight: 700, color: C.rose });
          text('mandibula > maksila', 1190, 520, { size: 13, color: C.rose, align: 'right' });
          panel(70, 400, 560, 130, { fill: '#2A1A24', stroke: C.bad });
          text('Waspada', 94, 432, { size: 16, weight: 700, color: C.bad });
          bullets(['MRONJ: tulang rahang mati terkait obat', 'Perdarahan pasca bedah'], 94, 446, 520, { size: 15, lh: 20, gap: 8 });
          ui.tip(600, 432, 'MRONJ: medication-related osteonecrosis of the jaw, yaitu kematian tulang rahang yang berkaitan dengan obat.');
        }
      }
    },
    /* 7 */
    {
      title: 'Trombosit: jumlah dan fungsinya', dur: 22,
      caps: [
        'Trombosit berasal dari megakariosit (sel raksasa di sumsum) dan hidup sekitar 1 minggu. Produksinya dipacu trombopoietin dari hati dan ginjal. Normal: 150.000–450.000/µL.',
        'Trombositopenia: jumlah rendah, sumbat trombosit tidak efektif. Trombositosis: jumlah tinggi. Trombositopati: jumlah normal tetapi fungsinya buruk.',
        'ITP: autoantibodi menyerang GPIIb-IIIa trombosit → petekie (bintik merah kecil) dan ekimosis (memar). HUS: akibat infeksi E. coli O157, menyerang ginjal. TTP: menyerang sistem saraf pusat.',
        'Contoh trombositopati: Glanzmann (defek GPIIb/IIIa, agregasi gagal), Bernard-Soulier (defek GPIb-IX-V, trombosit raksasa), gagal ginjal (urea menghambat fungsi), obat antiplatelet.'
      ],
      ask: 'Apa beda trombositopenia dan trombositopati?',
      draw(G, p) {
        const k = kOf(p, 4), q = sub(p, 4), T = now();
        if (k === 0) {
          cellBlob(210, 320, 95, '#A78BFA', null, { wob: 0.07, phase: T * 0.4 });
          for (let i = 0; i < 5; i++) ellipse(180 + (i % 3) * 30, 300 + Math.floor(i / 3) * 40, 26, 20, i, '#5B21B6');
          text('megakariosit', 210, 450, { size: 16, weight: 700, align: 'center', color: '#C4B5FD' });
          rr(300, 290, 420, 60, 28); ctx.fillStyle = '#2A1218'; ctx.fill();
          for (let i = 0; i < 12; i++) { const ph = (T * 0.25 + i / 12) % 1; plt(300 + ph * 420, 320 + Math.sin(i * 2) * 14, 9, { rot: i }); }
          text('trombosit = pecahan sitoplasma megakariosit', 510, 378, { size: 13, color: C.sub, align: 'center' });
          liver(400, 175, 1.1); kidney(580, 175, 1.1);
          text('hati', 400, 222, { size: 13, align: 'center', color: C.sub }); text('ginjal', 580, 222, { size: 13, align: 'center', color: C.sub });
          ctx.save(); ctx.setLineDash([6, 5]); ctx.lineDashOffset = -T * 30; ctx.strokeStyle = C.warn; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(400, 200); ctx.quadraticCurveTo(300, 210, 260, 240); ctx.moveTo(580, 200); ctx.quadraticCurveTo(400, 240, 280, 250); ctx.stroke(); ctx.restore();
          text('trombopoietin', 300, 196, { size: 13, weight: 700, color: C.warn, align: 'center' });
          // umur
          panel(770, 140, 440, 160, { fill: C.panel });
          text('Umur trombosit ±1 minggu', 794, 172, { size: 16, weight: 700, color: C.rose });
          const d = (T * 0.6) % 8;
          for (let i = 0; i < 7; i++) { rr(794 + i * 58, 200, 52, 30, 6); ctx.fillStyle = i < d ? rgba('#7C3AED', 0.5) : C.border; ctx.fill(); text('H' + (i + 1), 820 + i * 58, 220, { size: 12, align: 'center' }); }
          plt(794 + Math.min(d, 7) * 58, 260, 14, { alpha: 1 - clamp((d - 6) / 1.5, 0, 1) });
          panel(770, 320, 440, 110, { fill: '#2A1A24', stroke: C.ok });
          text('Normal', 794, 356, { size: 15, weight: 700, color: C.sub });
          text('150.000–450.000 /µL', 794, 400, { size: 28, weight: 800, color: C.ok });
        } else if (k === 1) {
          const P3 = [['Trombositopenia', 'jumlah rendah', 4, true, C.bad], ['Trombositopati', 'jumlah normal, fungsi buruk', 14, false, C.warn], ['Trombositosis', 'jumlah tinggi', 30, true, '#F472B6']];
          P3.forEach((c, i) => {
            const x = 70 + i * 390; panel(x, 130, 360, 400, { fill: C.panel, stroke: c[4] });
            text(c[0], x + 180, 164, { size: 20, weight: 800, align: 'center', color: c[4] }); text(c[1], x + 180, 188, { size: 14, align: 'center', color: C.sub });
            // pembuluh dengan luka di dinding bawah
            ctx.fillStyle = '#2A1218'; ctx.fillRect(x + 20, 220, 320, 160); ctx.fillStyle = '#7A2E3A'; ctx.fillRect(x + 20, 380, 140, 14); ctx.fillRect(x + 200, 380, 140, 14);
            const plug = c[3];
            for (let j = 0; j < c[2]; j++) {
              const ph = (T * 0.2 + j / c[2]) % 1; let px = x + 30 + ph * 300, py = 240 + (j * 37) % 120;
              const stick = plug && j < Math.min(c[2], 10) && ph > 0.4;
              if (stick) { px = x + 166 + (j % 4) * 9; py = 376 - Math.floor(j / 4) * 9; }
              if (!plug && ph > 0.4 && ph < 0.6) py = 360 + Math.sin(ph * 30) * 8;
              plt(px, py, 7, { rot: j });
            }
            const leak = i === 0 ? 1 : i === 1 ? 1 : 0;
            for (let j = 0; j < 4 * leak; j++) { const ph = (T + j * 0.25) % 1; circle(x + 180 + Math.sin(j) * 6, 396 + ph * 70, 6 * (1 - ph * 0.5), '#DC2626'); }
            text(i === 2 ? 'sumbat terbentuk, trombosit berlimpah' : i === 0 ? 'terlalu sedikit untuk menyumbat' : 'jumlah cukup, tapi tidak menempel', x + 180, 500, { size: 14, weight: 600, align: 'center', color: i === 2 ? C.text : C.rose });
          });
        } else if (k === 2) {
          // ITP
          panel(70, 130, 560, 400, { fill: C.panel, stroke: C.maroon2 });
          text('ITP (autoimun)', 94, 164, { size: 20, weight: 800, color: C.rose });
          const at = seg(q, 0.05, 0.4), pop = seg(q, 0.4, 0.6);
          plt(220, 280, 50 * (1 - pop * 0.6), { alpha: 1 - pop * 0.7 });
          for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; antibody(220 + Math.cos(a) * lerp(120, 52, at), 280 + Math.sin(a) * lerp(120, 40, at), a - Math.PI / 2); }
          text('autoantibodi → GPIIb-IIIa', 220, 380, { size: 14, weight: 700, align: 'center', color: C.warn });
          // kulit
          rr(380, 200, 220, 200, 16); ctx.fillStyle = '#E2B9A0'; ctx.fill();
          const sp = seg(q, 0.5, 0.95);
          for (let i = 0; i < Math.round(sp * 26); i++) circle(400 + (i * 47) % 180, 220 + (i * 29) % 110, 3, '#B91C1C');
          alpha(sp, () => ellipse(490, 360, 42, 26, 0.3, rgba('#6D28D9', 0.6)));
          text('petekie', 490, 428, { size: 14, align: 'center' }); text('ekimosis', 490, 448, { size: 14, align: 'center', color: '#C4B5FD' });
          // HUS
          panel(660, 130, 550, 190, { fill: C.panel });
          text('HUS', 684, 164, { size: 20, weight: 800, color: C.rose });
          for (let i = 0; i < 5; i++) bac(720 + i * 26, 230 + Math.sin(T * 3 + i) * 6, i, { col: C.ok });
          text('E. coli O157', 770, 270, { size: 13, align: 'center', color: C.ok });
          arrow(860, 230, 960, 230, { color: C.bad, lw: 3 });
          kidney(1030, 230, 1.4); text('menyerang ginjal', 1030, 290, { size: 14, align: 'center' });
          // TTP
          panel(660, 340, 550, 190, { fill: C.panel });
          text('TTP', 684, 374, { size: 20, weight: 800, color: C.rose });
          brain(1030, 440, 1.6); for (let i = 0; i < 3; i++) circle(1030 + Math.cos(T * 2 + i * 2) * 70, 440 + Math.sin(T * 2 + i * 2) * 50, 6, C.bad);
          text('menyerang sistem saraf pusat', 800, 446, { size: 15, align: 'center' });
        } else {
          const D = [['Glanzmann', 'defek GPIIb/IIIa: trombosit tidak saling mengikat, agregasi gagal'], ['Bernard-Soulier', 'defek GPIb-IX-V: trombosit raksasa'], ['Gagal ginjal', 'urea menghambat fungsi trombosit'], ['Obat antiplatelet', 'sengaja menekan fungsi trombosit']];
          D.forEach((d, i) => {
            const x = 70 + (i % 2) * 575, y = 130 + Math.floor(i / 2) * 205;
            panel(x, y, 565, 195, { fill: C.panel, stroke: C.border });
            text(d[0], x + 22, y + 34, { size: 19, weight: 800, color: C.rose });
            wrap(d[1], x + 22, y + 48, 250, { size: 14, lh: 19 });
            const ax = x + 400, ay = y + 110;
            if (i === 0) { const g = Math.sin(T * 2) * 0.5 + 0.5; plt(ax - 50 - g * 20, ay, 26); plt(ax + 50 + g * 20, ay, 26); line(ax - 20, ay, ax + 20, ay, C.bad, 3, [4, 4]); text('×', ax, ay - 14, { size: 26, weight: 800, align: 'center', color: C.bad }); }
            if (i === 1) { plt(ax - 80, ay, 16); plt(ax + 30, ay, 52); text('normal', ax - 80, ay + 46, { size: 12, align: 'center', color: C.sub }); text('raksasa', ax + 30, ay + 76, { size: 12, align: 'center', color: C.sub }); }
            if (i === 2) { kidney(ax - 80, ay, 1.1); plt(ax + 50, ay, 28); for (let j = 0; j < 8; j++) circle(ax + 50 + Math.cos(j + T) * 38, ay + Math.sin(j + T) * 30, 5, C.warn); text('urea', ax + 50, ay + 64, { size: 12, align: 'center', color: C.warn }); }
            if (i === 3) { ctx.save(); ctx.translate(ax - 40, ay); ctx.rotate(-0.5); rr(-40, -16, 80, 32, 16); ctx.fillStyle = '#E2E8F0'; ctx.fill(); ctx.fillStyle = '#F87171'; ctx.fillRect(0, -16, 40, 32); ctx.restore(); plt(ax + 70, ay, 26, { alpha: 0.5 + 0.3 * Math.sin(T * 3) }); }
          });
        }
      }
    },
    /* 8 */
    {
      title: 'Coba sendiri: kenapa trombositnya turun?', dur: 4, interactive: true,
      caps: 'Seret tiap penyebab trombositopenia ke kotak mekanismenya: produksi turun, destruksi (penghancuran) naik, atau sekuestrasi (tertimbun di limpa membesar atau hemangioma).',
      ask: 'Sebutkan tiga mekanisme trombositopenia, masing-masing dengan satu contoh.',
      init() {
        SORT.items = CHIPS.map((c, i) => { const x = 80 + (i % 5) * 226, y = 136 + Math.floor(i / 5) * 50; return { id: i, x, y, w: 214, h: 40, hx: x, hy: y, lab: c[0], bin: c[1], why: c[2], locked: false }; });
        SORT.msg = 'Seret kartu ke kotak di bawah.'; SORT.msgCol = C.sub; SORT.done = 0;
      },
      draw(G, p) {
        if (!SORT.items.length) this.init();
        BINS.forEach((b, i) => {
          const hov = SORT.items.some(it => it.dragging) && M.x > BX(i) && M.x < BX(i) + BW && M.y > BY && M.y < BY + BH;
          panel(BX(i), BY, BW, BH, { fill: hov ? '#2A1A24' : C.panel, stroke: hov ? C.maroon2 : C.border });
          text(b[0], BX(i) + 18, BY + 28, { size: 18, weight: 800, color: C.rose }); text(b[1], BX(i) + 18, BY + 48, { size: 13, color: C.sub });
        });
        const rel = ui.drag(SORT.items);
        if (rel) {
          let bi = -1; BINS.forEach((b, i) => { if (M.x > BX(i) && M.x < BX(i) + BW && M.y > BY && M.y < BY + BH) bi = i; });
          if (bi < 0) { rel.x = rel.hx; rel.y = rel.hy; }
          else if (bi === rel.bin) {
            const n = SORT.items.filter(it => it.locked && it.bin === bi).length;
            rel.locked = true; rel.w = BW - 30; rel.h = 30; rel.x = BX(bi) + 15; rel.y = BY + 60 + n * 34;
            SORT.msg = 'Benar. ' + rel.why; SORT.msgCol = C.ok; SORT.done++;
          } else { SORT.msg = 'Belum tepat. ' + rel.why; SORT.msgCol = C.bad; rel.x = rel.hx; rel.y = rel.hy; }
        }
        SORT.items.slice().sort((a, b) => (a.dragging ? 1 : 0) - (b.dragging ? 1 : 0)).forEach(it => {
          ctx.save(); if (it.dragging) { ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 14; }
          rr(it.x, it.y, it.w, it.h, 10); ctx.fillStyle = it.locked ? rgba(C.ok, 0.16) : '#334155'; ctx.fill(); ctx.restore();
          rr(it.x, it.y, it.w, it.h, 10); ctx.strokeStyle = it.locked ? C.ok : C.maroon2; ctx.lineWidth = 1.2; ctx.stroke();
          text(it.lab, it.x + it.w / 2, it.y + it.h / 2 + 1, { size: 14, weight: 600, align: 'center', base: 'middle' });
        });
        if (SORT.done === SORT.items.length) { SORT.msg = 'Semua tepat. Ingat: produksi turun, destruksi naik, sekuestrasi. Bila curiga: tunda invasif → CBC → rujuk.'; SORT.msgCol = C.ok; }
        text(SORT.msg, 80, 268, { size: 15, weight: 600, color: SORT.msgCol });
        text(SORT.done + ' / ' + SORT.items.length, 1080, 284, { size: 15, weight: 700, color: C.rose, align: 'right' });
        if (ui.button('rst', 1094, 258, 110, 34, 'Ulangi', { size: 13 })) this.init();
      }
    }
  ],
  quiz: [
    { q: 'Batas angka neutrofilia dan neutropenia adalah…', o: ['Neutrofilia > 7.700/µL; neutropenia (ANC) < 1.500/µL', 'Neutrofilia > 11.000/µL; neutropenia < 4.000/µL', 'Neutrofilia > 4.500/µL; neutropenia < 1.000/µL', 'Neutrofilia > 50.000/µL; neutropenia < 500/µL', 'Neutrofilia > 7.700/µL; neutropenia < 500/µL'], a: 0, keep: true,
      ex: ['Neutrofilia > 7.700/µL, neutropenia bila ANC < 1.500/µL.', '11.000 itu batas leukositosis (WBC total), bukan neutrofil.', 'Angka ini tidak dipakai; batasnya 7.700 dan 1.500.', '> 50.000 itu reaksi leukemoid; < 500 itu neutropenia berat.', '< 500 hanya derajat berat; neutropenia sudah mulai di < 1.500.'] },
    { q: 'Penyebab neutrofilia yang paling sering adalah…', o: ['Reaktif, misalnya infeksi bakteri, inflamasi, obat, stres, merokok', 'Artefak kesalahan sampel', 'Primer, misalnya MPN dan polisitemia vera', 'Sindrom Shwachman-Diamond', 'Kekurangan vitamin B12/folat'], a: 0,
      ex: ['Reaktif adalah penyebab tersering, contohnya infeksi bakteri dengan left shift.', 'Artefak memang dicurigai dulu (ulang tes), tapi bukan penyebab tersering.', 'Primer (sumsum berlebih) ada, tapi bukan yang tersering.', 'Shwachman-Diamond justru penyebab neutropenia kongenital.', 'Kurang B12/folat justru penyebab neutropenia didapat.'] },
    { q: 'Manakah yang termasuk penyebab neutropenia didapat?', o: ['Kemoterapi dan sulfonamid', 'Steroid dan G-CSF', 'Merokok dan stres', 'Polisitemia vera', 'Severe congenital neutropenia'], a: 0,
      ex: ['Kemoterapi, penisilin, sulfonamid, B12/folat, hepatitis, HIV, TBC, tifoid: penyebab didapat.', 'Steroid dan G-CSF justru memicu neutrofilia reaktif.', 'Merokok dan stres memicu neutrofilia reaktif.', 'Polisitemia vera penyebab neutrofilia primer.', 'Ini bawaan sejak lahir (kongenital), bukan didapat.'] },
    { q: 'Pada ANC berapa risiko infeksi mulai naik?', o: ['< 500/µL', '< 1.000/µL', '< 1.500/µL', '< 7.700/µL', '< 11.000/µL'], a: 1,
      ex: ['< 500 adalah neutropenia berat; risiko sudah naik sejak < 1.000.', 'Risiko infeksi naik bila ANC < 1.000/µL.', '< 1.500 itu batas neutropenia (ringan), risiko belum naik bermakna.', '7.700 batas atas normal, bukan batas risiko infeksi.', '11.000 batas leukositosis, tidak terkait risiko infeksi.'] },
    { q: 'Tanda radiografi khas limfoma Burkitt di rahang adalah…', o: ['Lesi punched-out', '"Teeth floating in air" dan sun-ray', 'Starry sky', 'Sel Reed-Sternberg', 'Chipmunk facies'], a: 1,
      ex: ['Punched-out adalah lesi tulang mieloma multipel.', 'Burkitt: tulang sekitar akar habis (gigi melayang) dan gambaran sun-ray.', 'Starry sky adalah gambaran histopatologi Burkitt, bukan radiografi.', 'Reed-Sternberg adalah sel khas Hodgkin dari pemeriksaan jaringan.', 'Chipmunk facies adalah tanda thalassemia.'] },
    { q: 'Pasien Hodgkin pasca radiasi servikal (leher) perlu diberi fluoride karena…', o: ['Radiasi menyebabkan xerostomia (mulut kering)', 'Hodgkin menyebabkan lesi punched-out', 'ABVD merusak email secara langsung', 'Fluoride membunuh sel Reed-Sternberg', 'Fluoride mencegah gejala B'], a: 0,
      ex: ['Radiasi leher → xerostomia, jadi gigi dilindungi dengan fluoride.', 'Punched-out milik mieloma multipel, bukan Hodgkin.', 'Materi tidak menyebut ABVD merusak email; alasannya xerostomia.', 'Fluoride tidak menyerang sel kanker.', 'Gejala B (demam, keringat malam, BB turun) tidak dicegah fluoride.'] },
    { q: 'Pernyataan yang benar tentang sindrom mielodisplastik (MDS) adalah…', o: ['Sel punca displastik dan berisiko berubah menjadi AML', 'Keganasan sel plasma dengan lesi punched-out', 'Tersering pada anak dan sembuh ±90%', 'Ditandai sel Reed-Sternberg (CD15, CD30)', 'Ditandai translokasi MYC + EBV'], a: 0,
      ex: ['MDS: sel punca displastik, usia > 60 th, sitopenia kronis, bisa menjadi AML.', 'Itu mieloma multipel.', 'Itu ciri ALL, bukan MDS.', 'Itu ciri limfoma Hodgkin.', 'Itu ciri limfoma Burkitt.'] },
    { q: 'CRAB pada mieloma multipel adalah…', o: ['Kalsium tinggi, gagal ginjal, anemia, lesi tulang', 'Kalsium rendah, gagal ginjal, anemia, lesi tulang', 'Kalsium tinggi, gagal hati, anemia, perdarahan', 'Kanker, radiasi, anemia, biopsi', 'Kalsium tinggi, ruam, artritis, lesi tulang'], a: 0,
      ex: ['C kalsium tinggi, R gagal ginjal (renal), A anemia, B lesi tulang (bone).', 'Kalsiumnya tinggi, bukan rendah.', 'R adalah ginjal (renal), dan B adalah lesi tulang.', 'Bukan singkatan yang dipakai di materi.', 'R bukan ruam dan A bukan artritis.'] },
    { q: 'Apa beda trombositopenia dan trombositopati?', o: ['Trombositopenia jumlah rendah; trombositopati jumlah normal tetapi fungsi buruk', 'Trombositopenia jumlah tinggi; trombositopati jumlah rendah', 'Keduanya sama-sama jumlah rendah', 'Trombositopati selalu karena ITP', 'Trombositopenia jumlah normal tetapi fungsi buruk'], a: 0,
      ex: ['Penia = jumlah kurang; pati = jumlah normal, fungsi buruk (mis. Glanzmann).', 'Jumlah tinggi adalah trombositosis.', 'Pada trombositopati jumlahnya normal.', 'ITP menurunkan jumlah (destruksi), bukan contoh trombositopati.', 'Itu definisi trombositopati, terbalik.'] },
    { q: 'Pasangan mekanisme trombositopenia dan contohnya yang benar adalah…', o: ['Produksi turun: anemia aplastik', 'Destruksi naik: kemoterapi', 'Sekuestrasi: ITP', 'Produksi turun: splenomegali', 'Sekuestrasi: DIC'], a: 0,
      ex: ['Anemia aplastik adalah penyakit sumsum, produksi trombosit turun.', 'Kemoterapi menekan sumsum, jadi produksi turun.', 'ITP: autoantibodi menghancurkan trombosit (destruksi naik).', 'Splenomegali menimbun trombosit (sekuestrasi).', 'DIC menghabiskan trombosit dalam bekuan (destruksi naik).'] }
  ]
});
