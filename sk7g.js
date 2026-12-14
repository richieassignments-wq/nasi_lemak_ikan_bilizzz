const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, mouth, person } = G;

function card(x, y, w, h, title, body, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.fill || (o.on ? '#2A1A24' : C.panel), stroke: o.stroke || (o.on ? (o.col || C.maroon2) : C.border) });
  text(title, x + 16, y + 26, { size: o.ts || 15, weight: 700, color: o.col || C.rose });
  if (body) wrap(body, x + 16, y + 36, w - 32, { size: o.bs || 13, lh: (o.bs || 13) + 4, color: o.bc || C.text });
}
function bullets(list, x, y, w, o) {
  o = o || {}; const size = o.size || 15, lh = o.lh || size + 5;
  list.forEach(l => { circle(x + 5, y + size * 0.6, 4, o.dot || C.maroon2); y += wrap(l, x + 18, y, w - 18, { size, lh, color: o.color }) + (o.gap || 6); });
  return y;
}
function sw(x, y, r) { ctx.save(); ctx.translate(x, y); circle(0, 0, r, '#0F172A', C.sub, 2.5); const a = performance.now() / 600; line(0, 0, Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, C.warn, 3); circle(0, 0, 3, C.warn); rr(-5, -r - 8, 10, 7, 2); ctx.fillStyle = C.sub; ctx.fill(); ctx.restore(); }
function rnd(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

/* ---------- radiografi skematik ---------- */
function trab(x, y, w, h, kind, bright) {
  const cell = kind === 'fine' ? 11 : kind === 'sparse' ? 26 : 22;
  const lw = kind === 'fine' ? 1.2 : kind === 'sparse' ? 3.2 : 4;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = mix('#0A0A0A', '#9CA3AF', 0.25 * bright); ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = mix('#0A0A0A', '#E5E7EB', 0.75 * bright); ctx.lineWidth = lw;
  let n = 0;
  for (let yy = y - cell; yy < y + h + cell; yy += cell) for (let xx = x - cell; xx < x + w + cell; xx += cell) {
    n++; if (kind === 'sparse' && rnd(n) < 0.45) continue;
    const r = cell * (0.38 + rnd(n + 7) * 0.2);
    ellipse(xx + rnd(n + 3) * cell * 0.5, yy + rnd(n + 5) * cell * 0.5, r, r * (0.7 + rnd(n) * 0.4), rnd(n + 9) * 3, null, ctx.strokeStyle, lw);
  }
  ctx.restore();
}
function rootPath(cx, top, wTop, len, dx) {
  dx = dx || 0;
  ctx.beginPath(); ctx.moveTo(cx - wTop / 2 + dx, top); ctx.lineTo(cx - wTop * 0.18 + dx, top + len); ctx.quadraticCurveTo(cx + dx, top + len + 8, cx + wTop * 0.18 + dx, top + len); ctx.lineTo(cx + wTop / 2 + dx, top); ctx.closePath();
}
/* m: {root, ld, trab, crest, lucent, pdl, float, scl, bright} */
function periapical(x, y, w, h, m) {
  ctx.save(); rr(x, y, w, h, 10); ctx.clip();
  ctx.fillStyle = '#050505'; ctx.fillRect(x, y, w, h);
  const crest = y + h * (m.crest || 0.34);
  trab(x, crest, w, h - (crest - y), m.trab || 'fine', m.bright == null ? 1 : m.bright);
  if (m.lucent) for (let i = 0; i < 5; i++) ellipse(x + w * (0.12 + i * 0.2), y + h * (0.6 + rnd(i) * 0.25), w * (0.08 + rnd(i + 2) * 0.05), h * 0.09, rnd(i) * 2, 'rgba(5,5,5,0.85)');
  if (m.scl) ellipse(x + w * 0.5, y + h * 0.82, w * 0.08, h * 0.06, 0, 'rgba(240,240,240,0.85)');
  [0.3, 0.7].forEach((fx, i) => {
    const cx = x + w * fx, tw = w * 0.26, top = y + h * 0.3, len = h * 0.5 * (m.root || 1);
    const dxp = m.pdl ? (i ? -4 : 5) : 0;
    if (m.ld) { rootPath(cx, top, tw, len); ctx.strokeStyle = '#F3F4F6'; ctx.lineWidth = 6 + m.ld * 2; ctx.stroke(); }
    rootPath(cx, top, tw, len, dxp); ctx.strokeStyle = '#070707'; ctx.lineWidth = m.pdl ? 14 : 5; ctx.stroke();
    rootPath(cx, top, tw, len); ctx.fillStyle = '#B8BCC4'; ctx.fill();
    rr(cx - tw * 0.6, y + h * 0.06, tw * 1.2, h * 0.27, 10); ctx.fillStyle = '#E5E7EB'; ctx.fill();
    rr(cx - tw * 0.35, y + h * 0.12, tw * 0.7, h * 0.16, 6); ctx.fillStyle = '#6B7280'; ctx.fill();
  });
  ctx.restore();
}
function skull(cx, cy, r, d, hair) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.8, 0, Math.PI, 0); ctx.lineTo(cx + r - d, cy); ctx.ellipse(cx, cy, r - d, (r - d) * 0.8, 0, 0, Math.PI, true); ctx.closePath();
  ctx.fillStyle = '#6B7280'; ctx.fill();
  if (hair) for (let i = 4; i < 77; i++) { const a = Math.PI + i / 80 * Math.PI; const c = Math.cos(a), s = Math.sin(a); line(cx + c * (r - d + 2), cy + s * (r - d + 2) * 0.8, cx + c * (r - 3), cy + s * (r - 3) * 0.8, '#F3F4F6', 2); }
  ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.8, 0, Math.PI, 0); ctx.strokeStyle = '#F3F4F6'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy, r - d, (r - d) * 0.8, 0, Math.PI, 0); ctx.strokeStyle = '#E5E7EB'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
function sinusView(x, y, w, h, thal) {
  ctx.save(); rr(x, y, w, h, 10); ctx.clip(); ctx.fillStyle = '#050505'; ctx.fillRect(x, y, w, h);
  const bw = thal ? w * 0.86 : w * 0.7, bx = x + (w - bw) / 2;
  ctx.save(); rr(bx, y + h * 0.15, bw, h * 0.72, 30); ctx.clip();
  trab(bx, y + h * 0.15, bw, h * 0.72, thal ? 'coarse' : 'fine', 1); ctx.restore();
  rr(bx, y + h * 0.15, bw, h * 0.72, 30); ctx.strokeStyle = '#E5E7EB'; ctx.lineWidth = thal ? 2 : 4; ctx.stroke();
  [-1, 1].forEach(s => {
    const sx = x + w / 2 + s * w * 0.18, sy = y + h * 0.47;
    if (!thal) ellipse(sx, sy, w * 0.13, h * 0.24, 0, '#0A0A0A', '#E5E7EB', 2);
    else { ctx.save(); ctx.setLineDash([5, 5]); ellipse(sx, sy, w * 0.06, h * 0.12, 0, 'rgba(10,10,10,0.6)', C.warn, 1.5); ctx.restore(); }
  });
  ctx.restore();
}

/* ---------- data ---------- */
const LAB = [
  ['Hitung trombosit', 'Jumlah trombosit', '150.000–450.000/mm³', 0],
  ['Bleeding time', 'Fungsi trombosit (hemostasis primer)', 'Simple <7 menit; Ivy 1–6 menit', 0],
  ['PFA-100', 'Fungsi trombosit (closure time)', 'CT-EPI <164 dtk; CT-ADP <116 dtk', 0],
  ['PT / INR', 'Jalur ekstrinsik dan common', 'PT 11–13 dtk; INR 1,0', 1],
  ['aPTT', 'Jalur intrinsik dan common', '15–35 dtk', 1],
  ['Thrombin time', 'Fibrinogen → fibrin', '9–13 dtk (kontrol +3)', 1],
  ['FDP', 'Produk pemecahan fibrin', '<10 µg/dL', 2],
  ['Fibrinogen', 'Kadar fibrinogen', '200–400 mg/dL', 2],
  ['vWF antigen / faktor VIII', 'Kelainan vWD / hemofilia A', 'vWF 60–150%; F VIII 60–100%', 3],
  ['Inhibitor faktor', 'Penghambat faktor koagulasi', '0,0 Bethesda units', 3]
];
const PAS = [
  { n: 'Pasien A', k: 'Gusi berdarah spontan, petekie di lengan.', r: [['Hitung trombosit', '32.000/mm³', '150.000–450.000/mm³', 0], ['Bleeding time (Ivy)', '9 menit', '1–6 menit', 0], ['PT', '12 dtk', '11–13 dtk', 1], ['aPTT', '30 dtk', '15–35 dtk', 1]],
    c: 'Trombosit rendah dan bleeding time memanjang, sedangkan PT dan aPTT normal: masalahnya di hemostasis primer (trombosit). Trombosit <50.000/µL: hindari tindakan invasif.' },
  { n: 'Pasien B', k: 'Laki-laki, perdarahan lama setelah cabut gigi, pernah hemartrosis (darah di sendi).', r: [['Hitung trombosit', '260.000/mm³', '150.000–450.000/mm³', 1], ['PT', '12 dtk', '11–13 dtk', 1], ['aPTT', '62 dtk', '15–35 dtk', 0], ['Faktor VIII', '4%', '60–100%', 0], ['Inhibitor faktor', '0,0 Bethesda units', '0,0 Bethesda units', 1]],
    c: 'Hanya aPTT (jalur intrinsik) yang memanjang dan faktor VIII rendah: mengarah ke hemofilia A. Inhibitor 0,0. Rencanakan perawatan bersama unit hemofilia.' },
  { n: 'Pasien C', k: 'Minum warfarin, mau cabut sederhana. Darah diambil pagi ini.', r: [['Hitung trombosit', '230.000/mm³', '150.000–450.000/mm³', 1], ['PT', '24 dtk', '11–13 dtk', 0], ['INR', '2,6', '1,0', 0], ['aPTT', '32 dtk', '15–35 dtk', 1], ['Fibrinogen', '300 mg/dL', '200–400 mg/dL', 1]],
    c: 'PT dan INR di atas normal (normal INR 1,0). Tapi untuk pasien warfarin patokan cabut sederhana adalah INR <3,5–4 yang dicek ≤24 jam: INR 2,6 masih boleh, tanpa hentikan obat.' }
];
const DIS = [
  { n: 'Anemia umum', s: ['Mukosa pucat', 'Atrophic glossitis (lidah atrofi, licin)', 'Angular cheilitis', 'Rasa terbakar', 'Kandidiasis'], m: 'Kelompok sel darah merah: tunda perawatan rutin bila Hb <11 g/dL, sesak, atau SpO₂ <91%. Epinefrin maks 1:100.000.', f: { pale: 1, smooth: 1, ch: 1 } },
  { n: 'Defisiensi besi', s: ['Glositis (radang lidah)', 'Angular cheilitis', 'Plummer-Vinson: disfagia (sulit menelan)', 'Plummer-Vinson: risiko karsinoma'], m: 'Ingat Plummer-Vinson: disfagia + risiko karsinoma. Modifikasi ikut kelompok sel darah merah (Hb <11 g/dL: tunda rutin).', f: { ch: 1, smooth: 1 } },
  { n: 'Defisiensi B12 / folat', s: ['Lidah merah menyala', 'Lidah licin', 'Rasa terbakar', 'Rasa berubah'], m: 'Kelompok sel darah merah: tunda rutin bila Hb <11 g/dL, sesak, atau SpO₂ <91%.', f: { red: 1, smooth: 1 } },
  { n: 'Thalassemia', s: ['Chipmunk facies (wajah tupai, maksila melebar)', 'Diastema (celah antar gigi)', 'Palatum tinggi', 'Akar gigi pendek'], m: 'Kelompok sel darah merah. Di radiografi: akar pendek, lamina dura tipis, trabekula kasar.', f: { gap: 1, pale: 1 } },
  { n: 'Sickle cell', s: ['Pucat, erupsi gigi lambat', 'Periodontitis', 'Nyeri orofasial', 'Pulpa nekrosis', 'Parestesia (kesemutan/baal)'], m: 'SCD: hidrasi, oksigenasi, janji singkat, hindari bedah elektif.', f: { pale: 1 } },
  { n: 'Anemia aplastik', s: ['Petekie', 'Gusi berdarah spontan', 'Herpes', 'Gingivitis nekrotik'], m: 'Trombosit <50.000/µL: hindari invasif; <40.000 pertimbangkan transfusi (konsul).', f: { pet: 1, bleed: 1, pale: 1 } },
  { n: 'Leukemia akut', s: ['Gusi berdarah (AML 43%, ALL 29%)', 'Gingiva membesar (M4/M5)', 'Ulser', 'Petekie'], m: 'Eliminasi fokus infeksi sebelum kemo; ekstraksi ≥10–14 hari (ideal 3 minggu) sebelum kemo.', f: { big: 1, bleed: 1, ulc: 1, pet: 1 } },
  { n: 'Limfoma / mieloma', s: ['Massa gingiva', 'Massa tumbuh dari soket', 'Radiolusen di akar', 'Nyeri dan parestesia', 'Lesi punched-out (lubang bulat berbatas tegas di tulang)'], m: 'Kelompok sel darah putih: eliminasi fokus infeksi sebelum kemo/radioterapi.', f: { mass: 1 } }
];
const CASE_ORDER = [6, 2, 7, 4, 0, 5, 3, 1];

function oralMouth(cx, cy, s, f, tt) {
  const P = mouth(cx, cy, s, {
    mucosa: f.pale ? '#B98A90' : '#7A2E3A', buccal: f.pale ? '#B98A90' : null, palate: f.pale ? '#C59AA0' : null,
    tongue: f.red ? '#E8314B' : f.pale ? '#D9A3A8' : '#C9636E', gingiva: f.pale ? '#E2B3B8' : '#D07C84'
  });
  if (f.smooth) { ellipse(P.tongue[0] - 30 * s, P.tongue[1] - 4 * s, 60 * s, 22 * s, 0, 'rgba(255,255,255,0.13)'); }
  if (f.ch) [P.corner, P.cornerR].forEach((c, j) => { const d = j ? -1 : 1; for (let i = -1; i <= 1; i++) line(c[0] + d * 2, c[1] + i * 6, c[0] + d * 18, c[1] + i * 8, '#5B0F1A', 2.5); });
  if (f.pet) for (let i = 0; i < 16; i++) circle(P.palate[0] + (rnd(i) - 0.5) * 170 * s, P.palate[1] + (rnd(i + 3) - 0.5) * 34 * s, 2.6, '#7F1D1D');
  if (f.big) for (let i = -5; i <= 5; i++) ellipse(cx + i * 24 * s, cy + (-48 + Math.abs(i) * 2) * s, 13 * s, 9 * s, 0, '#E0707C', '#B4535E', 1);
  if (f.bleed) for (let i = 0; i < 3; i++) { const ph = (tt * 0.6 + i / 3) % 1; circle(cx + (-48 + i * 48) * s, cy + (-44 + ph * 40) * s, 3.5 * s, rgba('#B91C1C', 1 - ph)); }
  if (f.ulc) { circle(P.buccal[0] + 6, P.buccal[1] + 10, 11 * s, '#F5F0D0', '#DC2626', 3); }
  if (f.gap) { rr(cx - 4 * s, cy - 76 * s, 8 * s, 28 * s, 2); ctx.fillStyle = '#3B0F17'; ctx.fill(); }
  if (f.mass) { ellipse(cx + 75 * s, cy + 56 * s, 30 * s, 20 * s, 0.2, '#C2687A', '#8B2E45', 2); }
  return P;
}

defineModule({
  code: 'SK7-G', sk: 7, skName: 'Kelainan darah',
  title: 'Memeriksa pasien kelainan darah dan pengencer darah',
  scenes: [
    {
      title: 'Tanda bahaya di kursi gigi', dur: 20,
      caps: [
        'Kelainan darah sering pertama kali kelihatan di mulut. Kelompok tanda bahaya pertama: perdarahan. Gusi berdarah spontan, petekie, ekimosis, memar, dan perdarahan lama setelah cabut gigi.',
        'Kedua, infeksi dan ulser: sariawan berulang tanpa sebab, infeksi gigi sulit sembuh, demam, nyeri tenggorok. Ketiga, pucat dan lidah: mukosa pucat, lidah licin merah dan terbakar, sudut mulut pecah.',
        'Keempat, gusi dan kelenjar: pembesaran gingiva, limfadenopati (kelenjar getah bening membesar), pasien lemah dan berat badan turun.',
        'Bila curiga: tunda tindakan invasif → minta pemeriksaan darah lengkap (CBC, complete blood count) → rujuk ke dokter.'
      ],
      ask: 'Bila curiga kelainan darah, apa tiga langkah yang dilakukan dokter gigi?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const f = { pet: 1, bleed: 1 };
        if (k >= 1) Object.assign(f, { pale: 1, smooth: 1, red: 1, ch: 1, ulc: 1 });
        if (k >= 2) f.big = 1;
        oralMouth(290, 300, 1.05, f, tt);
        if (k >= 2) { circle(200, 500, 14, '#E0707C', '#B4535E', 2); circle(230, 510, 11, '#E0707C', '#B4535E', 2); text('kelenjar membesar', 252, 512, { size: 14, color: C.sub }); }
        const lab = ['petekie + gusi berdarah', 'pucat, lidah licin merah, ulser, sudut pecah', 'gingiva membesar', 'semua tanda: curiga kelainan darah'][k];
        pill(lab, 290, 440, { align: 'center', size: 13, fill: '#1E293B', stroke: C.maroon2 });
        const GR = [['Perdarahan', ['Gusi berdarah spontan', 'Petekie, ekimosis, memar', 'Perdarahan lama pasca cabut'], [0]],
          ['Infeksi dan ulser', ['Sariawan berulang tanpa sebab', 'Infeksi gigi sulit sembuh', 'Demam, nyeri tenggorok'], [1]],
          ['Pucat dan lidah', ['Mukosa pucat', 'Lidah licin, merah, terbakar', 'Sudut mulut pecah'], [1]],
          ['Gusi dan kelenjar', ['Pembesaran gingiva', 'Limfadenopati', 'Lemah, berat badan turun'], [2]]];
        const showUpTo = [0, 2, 3, 3][k];
        GR.forEach((g, i) => {
          if (i > showUpTo) return;
          const x = 570 + (i % 2) * 330, y = 126 + Math.floor(i / 2) * 150, on = g[2].includes(k);
          panel(x, y, 315, 136, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border });
          text(g[0], x + 16, y + 28, { size: 16, weight: 700, color: C.rose });
          bullets(g[1], x + 16, y + 42, 285, { size: 15, lh: 19, gap: 9 });
        });
        if (k === 3) {
          const B = ['Tunda tindakan invasif', 'Minta darah lengkap (CBC)', 'Rujuk ke dokter'];
          B.forEach((b, i) => alpha(seg(p, 0.78 + i * 0.05, 0.84 + i * 0.05), () => {
            const x = 570 + i * 222;
            panel(x, 438, 196, 82, { fill: '#3B0D18', stroke: C.rose });
            wrap(b, x + 12, 458, 172, { size: 16, weight: 700, align: 'center', lh: 21 });
            if (i < 2) arrow(x + 198, 479, x + 220, 479, { color: C.rose });
          }));
        }
      }
    },
    {
      title: 'Anamnesis dan pemeriksaan fisik', dur: 24,
      caps: [
        'Tanyakan perdarahan tak biasa setelah operasi atau cedera: lebih dari 12 jam, sampai perlu ke gawat darurat, timbul hematoma, atau perlu transfusi. Tanya juga mudah memar, perdarahan spontan, riwayat keluarga.',
        'Khusus gigi: perdarahan lama setelah tindakan gigi, gusi berdarah spontan, mimisan. Catat SEMUA obat: obat bebas, resep, suplemen, antikoagulan/antiplatelet. Tanya alkohol, penyakit hati dan ginjal.',
        'Kulit: petekie = bintik 1–2 mm yang tidak memucat saat ditekan, tanda trombositopenia (trombosit sangat rendah) berat. Ekimosis = memar subkutan. Hematoma = kumpulan darah; hemartrosis (darah di sendi) pada defisiensi faktor.',
        'Lihat juga pucat, ikterus (kuning), sianosis (kebiruan), ulkus kaki pada SCD (sickle cell disease). Periksa mata, mulut, kelenjar getah bening dan limpa, serta sendi yang berubah bentuk karena perdarahan berulang.'
      ],
      ask: 'Petekie berukuran berapa, dan tanda kondisi apa?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k === 0) {
          panel(40, 130, 560, 400, { fill: C.panel2 });
          text('Lama perdarahan setelah cabut / cedera', 64, 166, { size: 16, weight: 700, color: C.rose });
          const a = seg(p, 0.02, 0.18);
          const mk = 64 + 480 * 0.5;
          rr(64, 200, 480, 26, 13); ctx.fillStyle = C.border; ctx.fill();
          rr(64, 200, 480 * a, 26, 13); ctx.fillStyle = a > 0.5 ? C.bad : C.ok; ctx.fill();
          line(mk, 190, mk, 238, C.warn, 2, [4, 4]); text('12 jam', mk, 256, { size: 14, weight: 700, color: C.warn, align: 'center' });
          text(a > 0.5 ? 'lewat 12 jam: TIDAK BIASA' : 'masih berdarah…', 64, 290, { size: 16, weight: 700, color: a > 0.5 ? C.bad : C.sub });
          for (let i = 0; i < 4; i++) { const ph = (tt * 0.8 + i / 4) % 1; circle(320, 330 + ph * 120, 6, rgba('#B91C1C', 1 - ph)); }
          ellipse(320, 470, 60 * (0.4 + a * 0.6), 14, 0, rgba('#7F1D1D', 0.8));
          const R = [['> 12 jam', C.bad], ['Perlu ke gawat darurat', C.bad], ['Timbul hematoma', C.bad], ['Perlu transfusi', C.bad], ['Mudah memar', C.warn], ['Perdarahan spontan', C.warn], ['Riwayat keluarga', C.warn]];
          text('Perdarahan "tak biasa" bila…', 630, 152, { size: 16, weight: 700, color: C.rose });
          text('Tanya juga…', 630, 356, { size: 16, weight: 700, color: C.rose });
          R.forEach((r, i) => alpha(seg(p, 0.04 + i * 0.025, 0.08 + i * 0.025), () => {
            const x = i < 4 ? 630 + (i % 2) * 295 : 630 + (i - 4) * 197, y = i < 4 ? 166 + Math.floor(i / 2) * 82 : 370;
            const w = i < 4 ? 280 : 185;
            panel(x, y, w, 68, { fill: C.panel, stroke: r[1] });
            wrap(r[0], x + 12, y + 24, w - 24, { size: 16, weight: 700, align: 'center', lh: 20 });
          }));
        }
        if (k === 1) {
          const Q = [['Pernah berdarah lama setelah cabut gigi?', 'Perdarahan lama pasca tindakan gigi'], ['Gusi sering berdarah sendiri? Sering mimisan?', 'Gusi berdarah spontan, mimisan'], ['Minum obat apa saja? Termasuk obat bebas, suplemen, pengencer darah?', 'Obat bebas, resep, suplemen, antikoagulan/antiplatelet'], ['Minum alkohol? Ada penyakit hati atau ginjal?', 'Alkohol; penyakit hati dan ginjal']];
          person(110, 260, 1.2, { color: '#64748B' }); text('dokter gigi', 110, 310, { size: 13, color: C.sub, align: 'center' });
          person(110, 470, 1.2, { color: '#7F1D1D' }); text('pasien', 110, 520, { size: 13, color: C.sub, align: 'center' });
          Q.forEach((q, i) => alpha(seg(p, 0.26 + i * 0.04, 0.3 + i * 0.04), () => {
            const y = 132 + i * 100;
            panel(190, y, 560, 84, { fill: C.panel });
            wrap('“' + q[0] + '”', 208, y + 14, 524, { size: 16, lh: 21 });
            arrow(760, y + 42, 800, y + 42, { color: C.maroon2 });
            panel(810, y, 410, 84, { fill: '#2A1A24', stroke: C.maroon2 });
            wrap(q[1], 828, y + 14, 374, { size: 15, lh: 20, weight: 600, color: C.rose });
          }));
        }
        if (k === 2) {
          const press = (Math.sin(tt * 1.6) + 1) / 2;
          const sk = (x, y, w, h, lbl, sub) => { panel(x, y, w, h, { fill: '#E8B9A0', stroke: C.border }); text(lbl, x + w / 2, y + h + 26, { size: 17, weight: 700, color: C.rose, align: 'center' }); wrap(sub, x, y + h + 36, w, { size: 13, lh: 17, color: C.sub, align: 'center' }); };
          sk(60, 140, 260, 230, 'Petekie', 'Bintik 1–2 mm, tidak memucat; trombositopenia berat');
          for (let i = 0; i < 40; i++) circle(80 + rnd(i) * 220, 160 + rnd(i + 40) * 190, 2.4, '#991B1B');
          alpha(press, () => { rr(120, 200, 140, 110, 10); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(); ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2; ctx.stroke(); });
          if (press > 0.5) text('ditekan: tetap merah', 190, 330, { size: 13, weight: 700, color: '#0B1120', align: 'center' });
          sk(360, 140, 260, 230, 'Ekimosis', 'Memar di bawah kulit (subkutan)');
          ellipse(490, 255, 80, 55, 0.3, rgba('#6D28D9', 0.55)); ellipse(500, 250, 50, 32, 0.3, rgba('#4C1D95', 0.5));
          sk(660, 140, 260, 230, 'Hematoma', 'Kumpulan darah');
          const g = ctx.createRadialGradient(780, 245, 5, 790, 255, 70); g.addColorStop(0, '#3B0764'); g.addColorStop(1, 'rgba(91,33,182,0.15)'); ellipse(790, 255, 70, 50, 0, g);
          ellipse(775, 238, 20, 10, -0.4, 'rgba(255,255,255,0.25)');
          panel(960, 140, 260, 230, { fill: C.panel2 });
          line(1050, 160, 1080, 250, '#E8B9A0', 26); line(1080, 250, 1060, 350, '#E8B9A0', 22);
          circle(1080, 252, 30 + press * 4, rgba('#7F1D1D', 0.75), C.bad, 2);
          text('Hemartrosis', 1090, 396, { size: 17, weight: 700, color: C.rose, align: 'center' });
          wrap('Darah di sendi; pada defisiensi faktor', 960, 406, 260, { size: 13, lh: 17, color: C.sub, align: 'center' });
        }
        if (k === 3) {
          const bx = 300, by = 300;
          circle(bx, by - 120, 46, '#475569'); rr(bx - 60, by - 68, 120, 170, 30); ctx.fillStyle = '#475569'; ctx.fill();
          line(bx - 60, by - 50, bx - 110, by + 70, '#475569', 22); line(bx + 60, by - 50, bx + 110, by + 70, '#475569', 22);
          line(bx - 30, by + 100, bx - 40, by + 220, '#475569', 26); line(bx + 30, by + 100, bx + 40, by + 220, '#475569', 26);
          const H = [['Mata', 'Ikterus, perdarahan retina', bx - 14, by - 128], ['Mulut', 'Gingiva bengkak/merah/berdarah, lidah licin', bx, by - 98], ['Kelenjar getah bening', 'Cari limfadenopati (pembesaran kelenjar)', bx + 26, by - 72], ['Limpa', 'Diperiksa bersama kelenjar getah bening', bx + 34, by + 10], ['Sendi', 'Deformitas akibat perdarahan berulang', bx + 35, by + 160], ['Kulit dan kaki', 'Pucat, ikterus, sianosis; ulkus kaki (SCD)', bx - 40, by + 210]];
          H.forEach((h, i) => alpha(seg(p, 0.76 + i * 0.025, 0.8 + i * 0.025), () => {
            const ty = 140 + i * 66;
            circle(h[2], h[3], 7, C.maroon2, C.rose, 2);
            line(h[2], h[3], 600, ty + 24, rgba(C.rose, 0.6), 1.5);
            panel(600, ty, 620, 56, { fill: C.panel });
            text(h[0], 618, ty + 24, { size: 16, weight: 700, color: C.rose });
            text(h[1], 618, ty + 45, { size: 14 });
          }));
        }
      }
    },
    {
      title: 'Panel lab perdarahan dan nilai normalnya', dur: 24,
      caps: [
        'Hemostasis primer (trombosit): hitung trombosit 150.000–450.000/mm³. Bleeding time menilai fungsi trombosit: simple <7 menit, Ivy 1–6 menit. PFA-100 mengukur closure time: CT-EPI <164 dtk, CT-ADP <116 dtk.',
        'Jalur koagulasi (sudah dibahas di SK7-B): PT 11–13 dtk dan INR 1,0, aPTT 15–35 dtk. Tambahannya thrombin time, yang menilai langkah fibrinogen → fibrin: 9–13 dtk (kontrol +3).',
        'Fibrin: kadar fibrinogen normal 200–400 mg/dL. FDP (fibrin degradation products, potongan fibrin yang sudah dipecah) normalnya <10 µg/dL.',
        'Tes spesifik: vWF antigen 60–150% dan faktor VIII 60–100%, untuk vWD (von Willebrand disease) dan hemofilia A. Inhibitor faktor (zat penghambat faktor koagulasi) normalnya 0,0 Bethesda units.'
      ],
      ask: 'Berapa nilai normal bleeding time cara Ivy dan kadar fibrinogen?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        panel(40, 126, 480, 404, { fill: C.panel2 });
        if (k === 0) {
          text('Trombosit menyumbat luka', 64, 160, { size: 16, weight: 700, color: C.rose });
          rr(64, 290, 300, 40, 8); ctx.fillStyle = '#7F1D1D'; ctx.fill(); ctx.fillStyle = '#0B1120'; ctx.fillRect(200, 290, 26, 40);
          for (let i = 0; i < 12; i++) { const ph = (tt * 0.4 + i / 12) % 1; const x = lerp(80 + i * 22, 213, ph), y = lerp(220 + (i % 3) * 20, 304 + (i % 3) * 8, ph); ellipse(x, y, 9, 5, i, '#C4B5FD', '#7C3AED', 1); }
          sw(440, 300, 42); text('bleeding time', 440, 372, { size: 14, color: C.sub, align: 'center' });
          text('PFA-100: closure time', 64, 420, { size: 15, weight: 700, color: C.warn });
          wrap('Juga menilai fungsi trombosit, lewat closure time. Ada dua nilai: CT-EPI dan CT-ADP.', 64, 432, 430, { size: 14, lh: 19, color: C.sub });
        }
        if (k === 1) {
          text('Dari faktor sampai fibrin', 64, 160, { size: 16, weight: 700, color: C.rose });
          const st = [['Jalur ekstrinsik', 'PT / INR', 64, 200], ['Jalur intrinsik', 'aPTT', 64, 300]];
          st.forEach(s => { panel(s[2], s[3], 170, 62, { fill: C.panel }); text(s[0], s[2] + 12, s[3] + 26, { size: 14, weight: 700 }); text(s[1], s[2] + 12, s[3] + 48, { size: 13, color: C.warn }); arrow(s[2] + 172, s[3] + 31, 270, 282, { color: C.sub }); });
          panel(270, 250, 110, 62, { fill: C.panel }); text('Common', 325, 287, { size: 14, weight: 700, align: 'center' });
          arrow(325, 314, 325, 380, { color: C.ok, lw: 3 });
          panel(210, 384, 230, 70, { fill: '#2A1A24', stroke: C.ok }); text('Fibrinogen → fibrin', 325, 412, { size: 15, weight: 700, align: 'center' }); text('thrombin time', 325, 436, { size: 13, color: C.ok, align: 'center' });
          sw(460, 200, 30);
        }
        if (k === 2) {
          text('Fibrin dibentuk, lalu dipecah', 64, 160, { size: 16, weight: 700, color: C.rose });
          const form = seg(p, 0.52, 0.62), cut = seg(p, 0.64, 0.72);
          for (let i = 0; i < 9; i++) { const y = 210 + i * 18; line(90, y, lerp(90, 480, form), y + Math.sin(i) * 10, '#FDE68A', 3); }
          for (let i = 0; i < 9; i++) { const x = 110 + i * 42; line(x, 200, x + 10, lerp(200, 370, form), '#FDE68A', 3); }
          text('jaring fibrin (dari fibrinogen)', 90, 400, { size: 14, color: C.sub });
          alpha(cut, () => { for (let i = 0; i < 16; i++) { const x = 90 + rnd(i) * 380, y = 430 + rnd(i + 9) * 60; ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(i) * 3); rr(-10, -2, 20, 4, 2); ctx.fillStyle = '#FDE68A'; ctx.fill(); ctx.restore(); } text('FDP = potongan fibrin', 330, 420, { size: 14, weight: 700, color: C.warn }); });
        }
        if (k === 3) {
          text('Kadar faktor spesifik', 64, 160, { size: 16, weight: 700, color: C.rose });
          const bar = (y, lbl, lo, hi, max) => { text(lbl, 64, y, { size: 15, weight: 700 }); rr(64, y + 12, 420, 18, 9); ctx.fillStyle = C.border; ctx.fill(); rr(64 + 420 * lo / max, y + 12, 420 * (hi - lo) / max, 18, 9); ctx.fillStyle = rgba(C.ok, 0.6); ctx.fill(); text(lo + '%', 64 + 420 * lo / max, y + 48, { size: 12, color: C.sub, align: 'center' }); text(hi + '%', 64 + 420 * hi / max, y + 48, { size: 12, color: C.sub, align: 'center' }); };
          bar(200, 'vWF antigen (normal 60–150%)', 60, 150, 160);
          bar(290, 'Faktor VIII (normal 60–100%)', 60, 100, 160);
          panel(64, 380, 420, 120, { fill: C.panel });
          text('Inhibitor faktor', 82, 408, { size: 15, weight: 700, color: C.warn });
          circle(140, 456, 22, '#60A5FA'); text('VIII', 140, 461, { size: 13, weight: 700, align: 'center', color: '#0B1120' });
          const b = (Math.sin(tt * 2) + 1) / 2; alpha(b, () => { line(118, 434, 162, 478, C.bad, 5); text('inhibitor', 180, 462, { size: 13, color: C.bad }); });
          text('normal: 0,0 Bethesda units', 470, 470, { size: 13, color: C.sub, align: 'right' });
        }
        // tabel
        text('Tes', 556, 144, { size: 12, weight: 700, color: C.sub }); text('Menilai', 736, 144, { size: 12, weight: 700, color: C.sub }); text('Nilai normal', 986, 144, { size: 12, weight: 700, color: C.sub });
        LAB.forEach((r, i) => {
          const y = 152 + i * 37.5, on = r[3] === k;
          ctx.save(); ctx.globalAlpha *= on ? 1 : 0.35;
          rr(540, y, 680, 34, 8); ctx.fillStyle = on ? '#2A1A24' : C.panel; ctx.fill(); if (on) { ctx.strokeStyle = C.maroon2; ctx.lineWidth = 1; ctx.stroke(); }
          const v = (s, x, w, o) => { const ls = wrapLines(s, w, 13, o.weight); ls.forEach((l, j) => text(l, x, y + 17 + (j - (ls.length - 1) / 2) * 15, Object.assign({ size: 13, base: 'middle' }, o))); };
          v(r[0], 556, 170, { weight: 700 }); v(r[1], 736, 240, {}); v(r[2], 986, 226, { color: on ? C.ok : C.text, weight: 600 });
          ctx.restore();
        });
      }
    },
    {
      title: 'Coba sendiri: baca hasil lab pasien', dur: 8, interactive: true,
      caps: 'Pilih pasien, lalu tandai tiap hasil: Normal atau Tidak normal, berdasarkan nilai normal yang barusan. Tekan "Cek" untuk lihat rentang normal dan kesimpulannya. Nilai pasien di sini contoh latihan.',
      ask: 'aPTT 62 dtk dengan PT normal dan faktor VIII 4%: mengarah ke kelainan apa?',
      init(S) { S.lp = S.lp || 0; S.ans = S.ans || {}; S.chk = S.chk || {}; },
      draw(G, p, t, S) {
        panel(40, 126, 360, 404, { fill: C.panel2 });
        PAS.forEach((pa, i) => { if (ui.button('lp' + i, 60 + i * 110, 142, 100, 36, pa.n, { active: S.lp === i, size: 13 })) S.lp = i; });
        const pa = PAS[S.lp];
        text('Keluhan', 60, 210, { size: 13, weight: 700, color: C.rose });
        wrap(pa.k, 60, 220, 320, { size: 15, lh: 20 });
        const done = S.chk[S.lp];
        let right = 0, filled = 0;
        pa.r.forEach((r, i) => {
          const y = 140 + i * 66, key = S.lp + '-' + i, a = S.ans[key];
          const ok = a != null && (a === 'n') === !!r[3];
          if (a != null) filled++; if (ok) right++;
          panel(420, y, 800, 58, { fill: C.panel, stroke: done ? (ok ? C.ok : C.bad) : C.border });
          text(r[0], 440, y + 25, { size: 15, weight: 700 });
          text(r[1], 640, y + 25, { size: 18, weight: 800, color: C.warn });
          if (done) text('normal: ' + r[2], 440, y + 47, { size: 13, color: ok ? C.ok : C.bad });
          else text('hasil pasien →', 440, y + 47, { size: 12, color: C.dim });
          if (ui.button('n' + i, 900, y + 10, 140, 38, 'Normal', { active: a === 'n', disabled: done, size: 14 })) S.ans[key] = 'n';
          if (ui.button('t' + i, 1056, y + 10, 148, 38, 'Tidak normal', { active: a === 't', disabled: done, size: 14 })) S.ans[key] = 't';
        });
        const by = 140 + pa.r.length * 66 + 4;
        if (!done) {
          if (ui.button('cek', 420, Math.min(by, 476), 200, 44, filled < pa.r.length ? 'Isi semua dulu' : 'Cek', { active: filled === pa.r.length, disabled: filled < pa.r.length, size: 15 })) S.chk[S.lp] = true;
        } else {
          text('Benar ' + right + ' dari ' + pa.r.length, 60, 330, { size: 22, weight: 800, color: right === pa.r.length ? C.ok : C.warn });
          text('Kesimpulan', 60, 364, { size: 13, weight: 700, color: C.rose });
          wrap(pa.c, 60, 374, 320, { size: 14, lh: 18 });
          if (ui.button('ul', 1020, Math.min(by, 476), 200, 44, 'Ulangi pasien ini', { size: 14 })) { pa.r.forEach((r, i) => delete S.ans[S.lp + '-' + i]); S.chk[S.lp] = false; }
        }
      }
    },
    {
      title: 'Radiografi: sumsum yang berubah terlihat di tulang', dur: 24,
      caps: [
        'Kelainan darah bisa terlihat di radiografi tulang rahang dan tengkorak. Tiga yang dibahas: thalassemia, sickle cell, dan leukemia. Tiap penyakit dibandingkan dengan gambaran normal.',
        'Thalassemia: ruang sumsum melebar, korteks menipis, trabekula besar dan kasar. Akar gigi pendek, lamina dura (garis tulang putih di sekitar akar) tipis. Sinus maksila terhambat dan maksila ekspansi (melebar).',
        'Sickle cell: osteopenia umum (tulang kurang padat), trabekula sedikit tapi kasar, sklerosis lokal bekas infark tulang. Tengkorak: diploe (lapisan spons tulang kepala) melebar dengan gambaran hair-on-end.',
        'Leukemia: radiolusen bilateral tak berbatas jelas (destruksi tulang), krista alveolar dan lamina dura hilang, PDL (ruang ligamen periodontal) melebar tidak konsentris, sampai gigi tampak melayang: floating teeth.'
      ],
      ask: 'Gambaran hair-on-end di tengkorak dan floating teeth khas penyakit apa?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lb = (s, x, y, c) => pill(s, x, y, { size: 12, fill: 'rgba(11,17,32,0.85)', stroke: c || C.warn, color: c || C.warn });
        if (k === 0) {
          const D = [['Thalassemia', { root: 0.65, ld: 0, trab: 'coarse' }, '#B91C3C'], ['Sickle cell', { root: 1, ld: 1, trab: 'sparse', bright: 0.7, scl: 1 }, '#60A5FA'], ['Leukemia', { root: 1, ld: 0, trab: 'fine', crest: 0.5, lucent: 1, pdl: 1 }, '#FBBF24']];
          D.forEach((d, i) => alpha(seg(p, 0.02 + i * 0.05, 0.08 + i * 0.05), () => {
            const x = 60 + i * 395;
            periapical(x, 140, 360, 300, d[1]);
            panel(x, 452, 360, 66, { fill: C.panel, stroke: d[2] });
            text(d[0], x + 180, 492, { size: 20, weight: 700, align: 'center', color: d[2] });
          }));
          return;
        }
        text('Normal', 220, 146, { size: 15, weight: 700, color: C.ok, align: 'center' });
        const nm = ['', 'Thalassemia', 'Sickle cell', 'Leukemia'][k];
        text(nm, 620, 146, { size: 15, weight: 700, color: C.bad, align: 'center' });
        if (k === 1) {
          periapical(60, 156, 320, 200, { root: 1, ld: 1, trab: 'fine' });
          periapical(460, 156, 320, 200, { root: 0.6, ld: 0, trab: 'coarse' });
          sinusView(60, 366, 320, 160, false); sinusView(460, 366, 320, 160, true);
          lb('akar pendek', 470, 166); lb('lamina dura tipis', 640, 166); lb('trabekula besar, kasar', 500, 318);
          lb('sinus terhambat', 470, 376); lb('maksila ekspansi', 640, 494);
          text('sinus maksila', 220, 520, { size: 12, color: C.sub, align: 'center' });
        }
        if (k === 2) {
          ctx.save(); rr(60, 156, 320, 200, 10); ctx.clip(); ctx.fillStyle = '#050505'; ctx.fillRect(60, 156, 320, 200); skull(220, 330, 140, 14, false); ctx.restore();
          ctx.save(); rr(460, 156, 320, 200, 10); ctx.clip(); ctx.fillStyle = '#050505'; ctx.fillRect(460, 156, 320, 200); skull(620, 330, 140, 38, true); ctx.restore();
          periapical(60, 366, 320, 160, { root: 1, ld: 1, trab: 'fine' });
          periapical(460, 366, 320, 160, { root: 1, ld: 1, trab: 'sparse', bright: 0.65, scl: 1 });
          lb('diploe melebar, hair-on-end', 520, 166);
          lb('osteopenia, trabekula sedikit tapi kasar', 466, 376); lb('sklerosis (infark tulang)', 560, 494);
        }
        if (k === 3) {
          periapical(60, 156, 320, 370, { root: 1, ld: 1, trab: 'fine' });
          periapical(460, 156, 320, 370, { root: 1, ld: 0, trab: 'fine', crest: 0.52, lucent: 1, pdl: 1 });
          lb('krista alveolar hilang', 470, 166); lb('PDL melebar tak konsentris', 520, 360); lb('radiolusen tak berbatas', 520, 490);
          alpha(0.6 + 0.4 * Math.sin(performance.now() / 300), () => pill('floating teeth', 560, 410, { size: 15, fill: 'rgba(11,17,32,0.92)', stroke: C.warn, color: C.warn }));
        }
        const L = [null,
          ['Akar pendek, lamina dura tipis', 'Ruang sumsum melebar, korteks menipis', 'Trabekula besar dan kasar', 'Sinus maksila terhambat; maksila ekspansi'],
          ['Osteopenia umum', 'Trabekula sedikit tapi kasar', 'Diploe melebar, hair-on-end', 'Sklerosis lokal (infark tulang)'],
          ['Radiolusen bilateral tak berbatas jelas', 'Floating teeth', 'Hilang krista alveolar dan lamina dura', 'PDL melebar tidak konsentris']][k];
        panel(810, 140, 410, 386, { fill: C.panel, stroke: C.maroon2 });
        text(nm, 832, 174, { size: 20, weight: 700, color: C.rose });
        bullets(L, 832, 196, 370, { size: 16, lh: 21, gap: 16 });
      }
    },
    {
      title: 'Coba sendiri: tebak penyakit dari mulutnya', dur: 8, interactive: true,
      caps: 'Baca tanda di mulut pasien, lalu klik penyakit yang paling cocok di kanan. Setelah benar, lihat juga modifikasi perawatannya. Tekan "Kasus berikutnya" untuk lanjut ke delapan kasus.',
      ask: 'Massa gingiva dari soket dan lesi punched-out khas kelainan darah apa?',
      init(S) { S.ci = S.ci || 0; S.pk = null; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        const d = DIS[CASE_ORDER[S.ci]];
        const ok = S.pk === CASE_ORDER[S.ci];
        oralMouth(250, 260, 0.95, d.f, tt);
        text('Kasus ' + (S.ci + 1) + ' / 8', 250, 400, { size: 14, color: C.sub, align: 'center' });
        if (ui.button('nx', 150, 420, 200, 40, 'Kasus berikutnya', { size: 14, active: ok })) { S.ci = (S.ci + 1) % 8; S.pk = null; }
        panel(470, 126, 360, 404, { fill: C.panel2 });
        text('Tanda di mulut', 490, 156, { size: 15, weight: 700, color: C.rose });
        let yy = bullets(d.s, 490, 172, 320, { size: 15, lh: 19, gap: 8 });
        if (S.pk != null) {
          yy = Math.max(yy + 8, 330);
          line(490, yy, 810, yy, C.border, 1);
          text(ok ? 'Benar: ' + d.n : 'Belum tepat, coba lagi', 490, yy + 26, { size: 16, weight: 800, color: ok ? C.ok : C.bad });
          if (ok) wrap(d.m, 490, yy + 38, 320, { size: 14, lh: 18 });
          else wrap(DIS[S.pk].n + ' punya tanda lain: ' + DIS[S.pk].s.slice(0, 2).join(', ').toLowerCase() + '.', 490, yy + 38, 320, { size: 14, lh: 18, color: C.sub });
        }
        DIS.forEach((x, i) => {
          const bx = 850 + (i % 2) * 188, by = 130 + Math.floor(i / 2) * 100;
          const st = S.pk === i ? (ok ? { fill: rgba(C.ok, 0.25), stroke: C.ok } : { fill: rgba(C.bad, 0.25), stroke: C.bad }) : {};
          if (ui.button('d' + i, bx, by, 178, 88, x.n, Object.assign({ size: 15 }, st))) S.pk = i;
        });
      }
    },
    {
      title: 'Coba sendiri: pasien antikoagulan, boleh cabut?', dur: 8, interactive: true,
      caps: 'Aturannya sudah disebut di SK7-B; sekarang praktikkan. Pilih obat pasien. Untuk warfarin, geser INR dan kapan INR dicek. Panel kanan menyusun keputusan untuk cabut sederhana.',
      ask: 'Pasien warfarin dengan INR 4,8 (dicek pagi ini): boleh langsung cabut?',
      init(S) { S.dr = S.dr || 0; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        panel(40, 126, 420, 404, { fill: C.panel2 });
        text('Obat pasien', 60, 156, { size: 15, weight: 700, color: C.rose });
        ['Warfarin', 'Aspirin', 'Clopidogrel', 'DOAC'].forEach((n, i) => { if (ui.button('dr' + i, 60 + (i % 2) * 192, 168 + Math.floor(i / 2) * 50, 182, 42, n, { active: S.dr === i, size: 15 })) S.dr = i; });
        let dec, col, steps;
        const inr = S.dr === 0 ? ui.slider('inr', 70, 290, 360, 1, 6, 2.5, { step: 0.1, label: 'INR pasien', fmt: v => v.toFixed(1).replace('.', ','), bands: [[1, 3.5, C.ok], [3.5, 4, C.warn], [4, 6, C.bad]] }) : 0;
        const hr = S.dr === 0 ? ui.slider('hr', 70, 370, 360, 0, 72, 3, { step: 1, label: 'INR dicek … jam sebelum tindakan', fmt: v => Math.round(v) + ' jam', bands: [[0, 24, C.ok], [24, 72, C.bad]] }) : 0;
        if (S.dr === 0) {
          text('3,5', 70 + 360 * 2.5 / 5, 340, { size: 12, color: C.sub, align: 'center' }); text('4', 70 + 360 * 3 / 5, 340, { size: 12, color: C.sub, align: 'center' });
          text('24 jam', 70 + 360 / 3, 420, { size: 12, color: C.sub, align: 'center' });
          if (hr > 24) { dec = 'Cek ulang INR dulu'; col = C.warn; steps = ['INR harus dicek ≤24 jam sebelum tindakan', 'Hasil lama belum bisa dipakai memutuskan', 'Jangan hentikan warfarin sendiri']; }
          else if (inr < 3.5) { dec = 'Boleh cabut sederhana'; col = C.ok; steps = ['Tanpa menghentikan warfarin', 'Kontrol lokal: tekan kasa, jahit', 'Oxidized cellulose / fibrin glue, asam traneksamat topikal', 'Analgesik: parasetamol, hindari NSAID']; }
          else if (inr <= 4) { dec = 'Zona batas (<3,5–4)'; col = C.warn; steps = ['Batas di materi tertulis <3,5–4', 'Di atas 3,5 makin dekat batas: konsul dokter', 'Jangan hentikan warfarin sendiri']; }
          else { dec = 'Tunda atau rujuk'; col = C.bad; steps = ['INR lebih tinggi dari batas <3,5–4', 'Tunda tindakan atau rujuk', 'Jangan hentikan warfarin sendiri: konsul dokter']; }
        } else if (S.dr < 3) {
          wrap('Antiplatelet: menghambat kerja trombosit. Tidak dipantau dengan INR.', 60, 290, 380, { size: 15, lh: 20, color: C.sub });
          dec = 'Umumnya obat dilanjutkan'; col = C.ok; steps = ['Aspirin / clopidogrel umumnya dilanjutkan', 'Jangan hentikan obat tanpa konsultasi', 'Kontrol lokal: kasa, jahit, oxidized cellulose, fibrin glue, asam traneksamat topikal', 'Analgesik: parasetamol, hindari NSAID'];
        } else {
          wrap('DOAC: antikoagulan oral langsung. Tidak dipantau dengan INR.', 60, 290, 380, { size: 15, lh: 20, color: C.sub });
          dec = 'Atur waktu dosis dengan dokter'; col = C.warn; steps = ['Waktu dosis DOAC diatur bersama dokter', 'Jangan hentikan obat tanpa konsultasi', 'Kontrol lokal dan analgesik parasetamol, hindari NSAID'];
        }
        // soket
        const bleed = S.dr === 0 ? clamp((inr - 1) / 5, 0, 1) : 0.25;
        panel(480, 126, 300, 404, { fill: C.panel2 });
        text('Soket setelah cabut', 630, 156, { size: 14, weight: 700, color: C.sub, align: 'center' });
        rr(500, 300, 260, 150, 20); ctx.fillStyle = '#D07C84'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(590, 300); ctx.quadraticCurveTo(630, 420, 670, 300); ctx.fillStyle = '#3B0F17'; ctx.fill();
        const nd = 2 + Math.round(bleed * 8);
        for (let i = 0; i < nd; i++) { const ph = (tt * (0.5 + bleed) + i / nd) % 1; circle(612 + (i % 3) * 18, 320 + ph * 160, 4 + bleed * 3, rgba('#B91C1C', 1 - ph)); }
        if (col === C.ok) { rr(585, 262, 90, 40, 8); ctx.fillStyle = 'rgba(241,245,249,0.9)'; ctx.fill(); text('kasa', 630, 287, { size: 13, weight: 700, color: '#0B1120', align: 'center' }); }
        text(S.dr === 0 ? 'makin tinggi INR, makin lama berdarah' : 'kontrol lokal tetap penting', 630, 500, { size: 12, color: C.sub, align: 'center' });
        // keputusan
        panel(800, 126, 420, 404, { fill: C.panel, stroke: col });
        circle(836, 166, 14, col);
        text(dec, 862, 173, { size: 19, weight: 800, color: col });
        bullets(steps, 822, 210, 380, { size: 15, lh: 20, gap: 12, dot: col });
        panel(820, 440, 380, 72, { fill: '#3B0D18', stroke: C.rose });
        wrap('Jangan hentikan antikoagulan sendiri: cek INR, kontrol perdarahan lokal, konsul dokter.', 836, 452, 350, { size: 14, lh: 18, weight: 600 });
      }
    },
    {
      title: 'Coba sendiri: perdarahan tidak berhenti', dur: 8, interactive: true,
      caps: 'Pasien kelainan darah terus berdarah di kursi gigi. Klik keempat langkah sesuai urutan yang benar (alurnya juga ada di SK7-D). Setelah lengkap, lihat alat kontrol perdarahan lokal.',
      ask: 'Apa langkah pertama saat kegawatdaruratan pada pasien kelainan darah?',
      init(S) { S.seq = []; S.wrong = -1; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        const ST = [['Primary survey', 'ABCDE: airway, breathing, circulation, disability, exposure'], ['Evaluasi', 'Periksa tanda vital, anamnesis singkat'], ['Stabilisasi', 'Periksa darah: penyebab dan derajat gangguan hemostasis'], ['Konsul dan rujuk', 'Dokter hematologi-onkologi untuk penatalaksanaan definitif']];
        const POS = [2, 0, 3, 1];
        text('Pilihan (acak)', 60, 148, { size: 14, weight: 700, color: C.sub });
        POS.forEach((si2, j) => {
          const x = 60 + j * 292, used = S.seq.includes(si2);
          const st = S.wrong === si2 ? { fill: rgba(C.bad, 0.25), stroke: C.bad } : {};
          if (ui.button('st' + j, x, 160, 276, 96, '', Object.assign({ disabled: used, alpha: used ? 0.35 : 1 }, st))) {
            if (si2 === S.seq.length) { S.seq.push(si2); S.wrong = -1; } else S.wrong = si2;
          }
          alpha(used ? 0.35 : 1, () => { text(ST[si2][0], x + 14, 188, { size: 16, weight: 700, color: C.rose }); wrap(ST[si2][1], x + 14, 200, 250, { size: 13, lh: 17 }); });
        });
        if (S.wrong >= 0) text('Belum, itu bukan langkah ke-' + (S.seq.length + 1) + '.', 60, 282, { size: 14, weight: 700, color: C.bad });
        text('Urutanmu', 60, 310, { size: 14, weight: 700, color: C.sub });
        for (let i = 0; i < 4; i++) {
          const x = 60 + i * 292, s2 = S.seq[i];
          panel(x, 322, 260, 62, { fill: s2 != null ? '#2A1A24' : 'rgba(30,41,59,0.4)', stroke: s2 != null ? C.ok : C.border });
          text((i + 1) + '. ' + (s2 != null ? ST[s2][0] : '…'), x + 16, 360, { size: 16, weight: 700, color: s2 != null ? C.text : C.dim });
          if (i < 3) arrow(x + 262, 353, x + 288, 353, { color: s2 != null ? C.ok : C.border });
        }
        if (S.seq.length === 4) {
          const T = ['Tekan kasa', 'Jahit', 'Oxidized cellulose / fibrin glue', 'Periodontal dressing', 'Asam traneksamat topikal/oral'];
          T.forEach((x, i) => { panel(60 + i * 232, 400, 216, 60, { fill: C.panel, stroke: C.ok }); wrap(x, 72 + i * 232, 412, 192, { size: 14, weight: 700, align: 'center', lh: 18 }); });
          text('Kontrol perdarahan lokal berjalan sambil langkah di atas. Rujuk bila tidak terkontrol.', 640, 494, { size: 15, weight: 700, color: C.warn, align: 'center' });
          if (ui.button('rs', 1060, 480, 160, 38, 'Ulangi', { size: 14 })) { S.seq = []; S.wrong = -1; }
        } else text('Langkah ke-' + (S.seq.length + 1) + ': klik kartu yang tepat di atas.', 60, 440, { size: 15, color: C.sub });
      }
    }
  ],
  quiz: [
    { q: 'Dokter gigi curiga pasiennya punya kelainan darah. Urutan langkah yang tepat adalah…', o: ['Tunda tindakan invasif → minta darah lengkap (CBC) → rujuk ke dokter', 'Langsung cabut gigi lalu rujuk', 'Beri aspirin lalu observasi', 'Kuretase dulu supaya gusi berhenti berdarah', 'Minta foto panoramik saja tanpa rujukan'], a: 0, ex: ['Sesuai alur tanda bahaya: tunda invasif, CBC, rujuk.', 'Tindakan invasif justru ditunda dulu saat curiga.', 'Aspirin dihindari karena mengganggu hemostasis.', 'Kuretase itu invasif, jadi ditunda dulu.', 'Yang diminta darah lengkap (CBC) lalu rujuk, bukan foto saja.'] },
    { q: 'Perdarahan setelah operasi/cedera disebut "tak biasa" pada anamnesis bila…', o: ['Berlangsung lebih dari 12 jam atau perlu ke gawat darurat', 'Berhenti dalam beberapa menit dengan tekan kasa', 'Hanya terjadi saat sikat gigi keras', 'Tidak ada riwayat keluarga', 'Berwarna merah terang'], a: 0, ex: ['Tak biasa: >12 jam, perlu ke gawat darurat, timbul hematoma, atau perlu transfusi.', 'Berhenti cepat dengan kasa itu wajar.', 'Ini tidak termasuk kriteria perdarahan tak biasa di materi.', 'Riwayat keluarga justru ditanyakan karena bermakna.', 'Warna darah bukan kriteria di materi.'] },
    { q: 'Petekie adalah…', o: ['Bintik 1–2 mm yang tidak memucat, tanda trombositopenia berat', 'Memar besar di bawah kulit', 'Kumpulan darah di sendi', 'Bintik putih di mukosa pipi', 'Pembesaran kelenjar getah bening'], a: 0, ex: ['Petekie: bintik 1–2 mm, tetap merah saat ditekan, trombositopenia berat.', 'Memar subkutan itu ekimosis.', 'Darah di sendi itu hemartrosis, pada defisiensi faktor.', 'Petekie berwarna merah, bukan putih.', 'Itu limfadenopati, bukan petekie.'] },
    { q: 'Nilai normal bleeding time cara Ivy dan kadar fibrinogen adalah…', o: ['Ivy 1–6 menit; fibrinogen 200–400 mg/dL', 'Ivy 11–13 menit; fibrinogen 60–150 mg/dL', 'Ivy 15–35 menit; fibrinogen <10 mg/dL', 'Ivy <164 detik; fibrinogen 150.000–450.000', 'Ivy 9–13 menit; fibrinogen 60–100 mg/dL'], a: 0, keep: true, ex: ['Bleeding time Ivy 1–6 menit (simple <7 menit); fibrinogen 200–400 mg/dL.', '11–13 itu PT (detik); 60–150% itu vWF.', '15–35 detik itu aPTT; <10 µg/dL itu FDP.', '<164 dtk itu CT-EPI PFA-100; 150.000–450.000 itu trombosit.', '9–13 dtk itu thrombin time; 60–100% itu faktor VIII.'] },
    { q: 'Laki-laki dengan trombosit dan PT normal, aPTT 62 detik, faktor VIII 4%. Hasil ini mengarah ke…', o: ['Hemofilia A', 'Trombositopenia', 'Efek warfarin', 'Hasil normal', 'Kekurangan fibrinogen'], a: 0, ex: ['aPTT (intrinsik) memanjang + faktor VIII rendah (normal 60–100%) → hemofilia A.', 'Trombositnya normal, jadi bukan trombositopenia.', 'Warfarin dipantau dengan INR; di sini PT normal.', 'aPTT >35 dtk dan faktor VIII 4% jelas tidak normal.', 'Fibrinogen tidak diperiksa abnormal; yang rendah faktor VIII.'] },
    { q: 'Gambaran diploe melebar dengan hair-on-end di tengkorak khas pada…', o: ['Sickle cell', 'Leukemia', 'Hemofilia', 'Anemia aplastik', 'Limfoma'], a: 0, ex: ['SCD: osteopenia, trabekula sedikit tapi kasar, diploe melebar hair-on-end.', 'Leukemia: radiolusen tak berbatas, floating teeth.', 'Gambaran radiografi hemofilia tidak dibahas di sini.', 'Aplastik dibahas lewat tanda mulut, bukan hair-on-end.', 'Limfoma/mieloma: radiolusen akar, lesi punched-out.'] },
    { q: 'Radiografi pasien menunjukkan radiolusen bilateral tak berbatas jelas, lamina dura hilang, dan floating teeth. Paling mungkin…', o: ['Leukemia', 'Thalassemia', 'Sickle cell', 'Defisiensi besi', 'Pasien warfarin'], a: 0, ex: ['Leukemia: destruksi tulang, krista & lamina dura hilang, PDL melebar, floating teeth.', 'Thalassemia: trabekula kasar, akar pendek, sinus terhambat.', 'SCD: osteopenia, hair-on-end, sklerosis lokal.', 'Defisiensi besi dibahas lewat tanda mulut (glositis, cheilitis).', 'Warfarin tidak mengubah gambaran tulang seperti ini.'] },
    { q: 'Massa gingiva yang tumbuh dari soket, radiolusen di akar, dan lesi punched-out mengarah ke…', o: ['Limfoma / mieloma', 'Defisiensi B12', 'Anemia umum', 'Thalassemia', 'Sickle cell'], a: 0, ex: ['Limfoma/mieloma: massa gingiva/dari soket, radiolusen akar, nyeri, parestesia, punched-out.', 'B12/folat: lidah merah menyala, licin, terbakar.', 'Anemia umum: mukosa pucat, glositis atrofik, cheilitis.', 'Thalassemia: chipmunk facies, diastema, akar pendek.', 'SCD: pucat, erupsi lambat, pulpa nekrosis, parestesia, tanpa massa.'] },
    { q: 'Pasien warfarin, INR 4,8 dicek pagi ini, butuh cabut sederhana. Sikap yang tepat?', o: ['Tunda atau rujuk', 'Cabut tanpa menghentikan warfarin', 'Hentikan warfarin sendiri 3 hari lalu cabut', 'Cabut, lalu beri NSAID untuk nyeri', 'Abaikan INR karena dicek pagi ini'], a: 0, ex: ['INR di atas batas <3,5–4 → tunda atau rujuk.', 'Cabut tanpa hentikan obat hanya bila INR <3,5–4.', 'Antikoagulan tidak boleh dihentikan sendiri; konsul dokter.', 'NSAID dihindari; analgesik pilihan parasetamol.', 'Waktu cek sudah benar (≤24 jam), tapi nilainya terlalu tinggi.'] },
    { q: 'Pasien kelainan darah mengalami kegawatdaruratan di kursi gigi. Langkah pertama adalah…', o: ['Primary survey ABCDE', 'Rujuk ke hematologi-onkologi', 'Periksa darah untuk derajat gangguan hemostasis', 'Anamnesis lengkap', 'Langsung cabut gigi penyebab'], a: 0, ex: ['Mulai dari ABCDE: airway, breathing, circulation, disability, exposure.', 'Konsul dan rujuk adalah langkah keempat.', 'Pemeriksaan darah ada di tahap stabilisasi (ketiga).', 'Evaluasi (kedua) cukup anamnesis singkat + tanda vital.', 'Tindakan invasif tidak menolong kegawatdaruratan.'] }
  ]
});
