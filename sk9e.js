const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, measure } = G;

/* ---------- helper ---------- */
const f1 = v => v.toFixed(1).replace('.', ',');
const f2 = v => v.toFixed(2).replace('.', ',');
function bean(x, y, s, fill, stroke, lw) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -60);
  ctx.bezierCurveTo(50, -62, 62, -20, 58, 10); ctx.bezierCurveTo(54, 50, 20, 66, -6, 58);
  ctx.bezierCurveTo(-30, 50, -40, 30, -22, 14); ctx.bezierCurveTo(-12, 4, -12, -8, -22, -16);
  ctx.bezierCurveTo(-42, -34, -30, -58, 0, -60); ctx.closePath();
  ctx.fillStyle = fill || '#9F2B47'; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = (lw || 2) / s; ctx.stroke(); }
  ctx.restore();
}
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
function node(x, y, w, h, s, col, a) {
  alpha(a, () => {
    panel(x, y, w, h, { fill: rgba(col, 0.14), stroke: col, r: 10, shadow: false });
    const ls = wrapLines(s, w - 20, 14, 600); const y0 = y + h / 2 - (ls.length - 1) * 9;
    ls.forEach((l, i) => text(l, x + w / 2, y0 + i * 18 + 1, { size: 14, weight: 600, align: 'center', base: 'middle' }));
  });
}
/* tubuh sederhana; o: edema, lungs, heart, bone, bruise, mouth, pale, kid */
function body(cx, cy, s, o) {
  o = o || {}; const tt = performance.now() / 1000;
  const skin = o.pale ? mix('#64748B', '#CBD5E1', o.pale * 0.5) : '#64748B';
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  // kaki
  const ed = o.edema || 0;
  [[-50, 0], [8, 0]].forEach(l => { ctx.beginPath(); ctx.moveTo(l[0], 52); ctx.lineTo(l[0] + 42, 52); ctx.lineTo(l[0] + 40 + ed * 10, 178); ctx.lineTo(l[0] + 2 - ed * 10, 178); ctx.closePath(); ctx.fillStyle = ed ? mix('#64748B', '#7DD3FC', ed * 0.6) : skin; ctx.fill(); });
  if (o.bone) { [[-29], [29]].forEach(b => { line(b[0], 62, b[0], 168, rgba('#F8FAFC', 0.85), 6); if (o.bone > 0.4) { line(b[0] - 6, 100, b[0] + 5, 108, '#EF4444', 2.5); line(b[0] + 5, 108, b[0] - 4, 116, '#EF4444', 2.5); } }); }
  // lengan
  ctx.lineCap = 'round';
  [[-1], [1]].forEach(d => { ctx.beginPath(); ctx.moveTo(d[0] * 56, -100); ctx.lineTo(d[0] * 84, 30); ctx.strokeStyle = skin; ctx.lineWidth = 22; ctx.stroke(); });
  // badan
  rr(-60, -116, 120, 176, 30); ctx.fillStyle = skin; ctx.fill();
  // kepala
  rr(-12, -132, 24, 20, 4); ctx.fill();
  circle(0, -160, 34, skin);
  // paru
  [[-1], [1]].forEach(d => ellipse(d[0] * 26, -68, 20, 34, 0, o.lungs ? mix('#334155', '#38BDF8', o.lungs * 0.7) : '#334155'));
  // jantung
  circle(10, -48, 12 + (o.heart ? Math.sin(tt * 6) * 2 : 0), o.heart ? '#EF4444' : '#7F1D1D');
  // ginjal
  bean(-26, 14, 0.24, o.kid || '#9F2B47'); ctx.save(); ctx.scale(-1, 1); bean(-26, 14, 0.24, o.kid || '#9F2B47'); ctx.restore();
  // memar
  if (o.bruise) { [[-80, -10], [74, 0], [24, 120]].forEach(b => ellipse(b[0], b[1], 9 * o.bruise, 6 * o.bruise, 0.4, rgba('#7C3AED', 0.75))); }
  // mulut
  ellipse(0, -146, 10, 4, 0, o.mouth ? '#FDE68A' : '#1E293B');
  ctx.restore();
  if (o.mouth) for (let i = 0; i < 4; i++) { const ph = (tt * 0.5 + i / 4) % 1; alpha((1 - ph) * o.mouth, () => text('~', cx + 30 * s + ph * 40, cy - 150 * s - ph * 30, { size: 22, color: '#FDE68A' })); }
}

/* ---------- data staging ---------- */
const CKD_ROWS = [
  ['1', 'Kerusakan ginjal, GFR normal', '≥ 90'],
  ['2', 'Kerusakan ginjal, GFR turun ringan', '60–89'],
  ['3A', 'GFR turun ringan sampai sedang', '45–59'],
  ['3B', 'GFR turun sedang sampai berat', '30–44'],
  ['4', 'GFR turun berat', '15–29'],
  ['5', 'End-stage renal disease (ESRD)', '< 15'],
  ['6', 'ESRD dengan terapi dialisis', '< 15 + gejala, butuh dialisis']
];
const STAGE_COL = { '1': C.ok, '2': '#A3E635', '3A': C.warn, '3B': '#FB923C', '4': '#F97316', '5': C.bad, '6': '#DC2626' };

const SYS = {
  cair: { name: 'Cairan & elektrolit', col: '#38BDF8', rows: [['Fungsi ginjal turun', 'Kalium naik (hiperkalemia)'], ['Fungsi ginjal turun', 'Asidosis metabolik (darah terlalu asam)'], ['Retensi cairan (cairan tertahan)', 'Edema (bengkak)', 'Hipertensi']], note: 'Terapi konservatif: atur diet garam dan cairan; B di BEANS = tekanan darah terkontrol.' },
  tulang: { name: 'Tulang & mineral', col: '#E2E8F0', rows: [['Fosfat naik, kalsium turun', 'Hiperparatiroid sekunder (kelenjar paratiroid kerja berlebih)', 'Tulang rapuh = osteodistrofi renal']], note: 'Terapi konservatif: atur diet fosfat; kalsium karbonat untuk mengikat fosfat.' },
  darah: { name: 'Darah', col: '#F87171', rows: [['Eritropoietin turun (hormon pemicu pembentukan sel darah merah)', 'Anemia'], ['Trombosit tidak berfungsi baik', 'Mudah memar']], note: 'E di BEANS = erythropoietin untuk mencegah anemia.' },
  uremia: { name: 'Uremia', col: '#FDE68A', rows: [['Racun tubuh menumpuk dalam darah (uremia)', 'Mual, lemah, gatal'], ['Napas amonia'], ['Stomatitis uremik (radang mulut karena uremia)']], note: 'Gagal ginjal memengaruhi cairan, tulang, darah, dan racun tubuh → semuanya terlihat di mulut.' }
};

const NEF = {
  ht: { name: 'Nefrosklerosis hipertensi', col: '#F87171' },
  ikat: { name: 'Jaringan ikat', col: '#C084FC' },
  meta: { name: 'Metabolik', col: '#FBBF24' },
  toks: { name: 'Toksik', col: '#34D399' }
};

defineModule({
  code: 'SK9-E', sk: 9, skName: 'Kelainan ginjal',
  title: 'CKD lebih dalam: stadium, komplikasi, ESRD, dan nefropati',
  scenes: [
    /* 1 */
    {
      title: 'CKD: nefron hilang satu per satu', dur: 15,
      caps: [
        'Chronic kidney disease (CKD) = penurunan fungsi ginjal yang perlahan, irreversibel (tidak bisa balik), dan progresif (terus memburuk). Nefron yang rusak tidak tumbuh lagi. Beda dengan AKI yang bisa pulih (modul SK9-B).',
        'Penyebab utama: diabetes dan hipertensi. Penyebab lain: glomerulonefritis (radang glomerulus), penyakit kista ginjal, dan nefritis tubulointerstisial (radang tubulus dan jaringan di sekitarnya).',
        'Faktor risiko yang mempercepat: obesitas, merokok, dan konsumsi garam tinggi. Makin banyak nefron hilang, makin turun GFR, dan stadium CKD naik.'
      ],
      ask: 'Selain "perlahan", apa dua sifat lain penurunan fungsi ginjal pada CKD?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        panel(40, 130, 560, 400, { fill: C.panel });
        text('Nefron di ginjal', 64, 162, { size: 16, weight: 700, color: C.rose });
        const dead = seg(p, 0.04, 0.96) * 0.82; const N = 70;
        let alive = 0;
        for (let i = 0; i < N; i++) {
          const r = ((i * 37) % N) / N; const isDead = r < dead; if (!isDead) alive++;
          const x = 80 + (i % 10) * 50, y = 196 + Math.floor(i / 10) * 40;
          const fade = isDead ? clamp((dead - r) * 12, 0, 1) : 0;
          circle(x, y, 11, mix('#E11D48', '#334155', fade), isDead ? '#475569' : '#FDA4AF', 1.5);
          line(x, y + 11, x, y + 24, mix('#FDE68A', '#334155', fade), 3);
        }
        const pct = Math.round(alive / N * 100);
        text('Nefron berfungsi: ' + pct + '%', 64, 508, { size: 16, weight: 700, color: pct > 60 ? C.ok : pct > 30 ? C.warn : C.bad });
        text('yang mati tidak kembali', 580, 508, { size: 13, color: C.sub, align: 'right' });
        if (k === 0) {
          ['Perlahan', 'Irreversibel', 'Progresif'].forEach((s, i) => alpha(seg(p, 0.03 + i * 0.07, 0.1 + i * 0.07), () => {
            card(640, 140 + i * 128, 580, 112, s, ['Terjadi bertahap, bukan mendadak seperti AKI.', 'Tidak bisa balik: nefron yang rusak hilang permanen.', 'Terus memburuk menuju tahap akhir (ESRD).'][i], { on: true, ts: 22, bs: 16 });
          }));
        }
        if (k === 1) {
          card(640, 140, 580, 170, 'Penyebab utama', null, { on: true, ts: 18 });
          [['Diabetes', '#FBBF24'], ['Hipertensi', '#F87171']].forEach((d, i) => { panel(664 + i * 270, 186, 250, 100, { fill: rgba(d[1], 0.15), stroke: d[1], shadow: false }); text(d[0], 789 + i * 270, 246, { size: 26, weight: 800, align: 'center', color: d[1] }); });
          card(640, 326, 580, 200, 'Penyebab lain', null, { ts: 18 });
          bullets(['Glomerulonefritis (radang glomerulus)', 'Penyakit kista ginjal', 'Nefritis tubulointerstisial'], 664, 370, 540, { size: 17, lh: 23, gap: 14 });
        }
        if (k === 2) {
          card(640, 140, 580, 220, 'Faktor risiko', null, { on: true, ts: 18 });
          ['Obesitas', 'Merokok', 'Garam tinggi'].forEach((s, i) => { const X = 664 + i * 182; panel(X, 186, 168, 150, { fill: C.panel2, shadow: false }); text(s, X + 84, 326, { size: 16, weight: 700, align: 'center' });
            if (i === 0) { circle(X + 84, 240, 40, '#64748B'); }
            if (i === 1) { rr(X + 30, 250, 100, 14, 4); ctx.fillStyle = '#E2E8F0'; ctx.fill(); rr(X + 112, 250, 18, 14, 3); ctx.fillStyle = '#F97316'; ctx.fill(); for (let j = 0; j < 3; j++) { const ph = (performance.now() / 1500 + j / 3) % 1; alpha(1 - ph, () => circle(X + 128 + Math.sin(ph * 6) * 6, 240 - ph * 50, 5 + ph * 6, rgba('#CBD5E1', 0.6))); } }
            if (i === 2) { rr(X + 62, 212, 44, 70, 10); ctx.fillStyle = '#E2E8F0'; ctx.fill(); for (let j = 0; j < 6; j++) circle(X + 70 + j * 6, 206 - (j % 2) * 4, 2, '#F8FAFC'); text('NaCl', X + 84, 256, { size: 13, weight: 700, color: '#0B1120', align: 'center' }); }
          });
          panel(640, 380, 580, 146, { fill: C.panel });
          wrap('Nefron hilang → GFR turun → stadium CKD naik. Stadiumnya ditentukan dari angka GFR; coba sendiri di scene berikutnya.', 664, 404, 532, { size: 17, lh: 24 });
        }
      }
    },
    /* 2 */
    {
      title: 'Coba sendiri: eGFR → stadium CKD', dur: 5, interactive: true,
      caps: 'Geser eGFR (mL/menit/1,73 m²) atau pilih contoh. Stadium 1 dan 2 butuh tanda kerusakan ginjal; stadium 6 = ESRD yang bergejala dan butuh dialisis. Baris tabel yang cocok akan menyala.',
      ask: 'Berapa rentang GFR untuk CKD stadium 3A dan stadium 3B?',
      init(S) { S.dmg = true; S.dial = false; ui.set('egfr', 95); },
      draw(G, p, t, S) {
        const g = Math.round(ui.slider('egfr', 64, 128, 520, 0, 120, 95, { step: 1, label: 'eGFR (mL/menit/1,73 m²)', fmt: v => String(Math.round(v)), bands: [[0, 15, C.bad], [15, 30, '#F97316'], [30, 45, '#FB923C'], [45, 60, C.warn], [60, 90, '#A3E635'], [90, 120, C.ok]] }));
        [95, 72, 50, 38, 22, 10].forEach((v, i) => { if (ui.button('pre' + i, 64 + i * 88, 178, 80, 30, String(v), { size: 13, active: g === v })) ui.set('egfr', v); });
        if (ui.button('dmg', 64, 218, 256, 40, 'Tanda kerusakan ginjal: ' + (S.dmg ? 'Ada' : 'Tidak'), { active: S.dmg, size: 13 })) S.dmg = !S.dmg;
        if (ui.button('dial', 328, 218, 256, 40, 'Gejala + butuh dialisis: ' + (S.dial ? 'Ya' : 'Tidak'), { active: S.dial, size: 13 })) S.dial = !S.dial;
        let st = null;
        if (g >= 90) st = S.dmg ? '1' : null; else if (g >= 60) st = S.dmg ? '2' : null;
        else if (g >= 45) st = '3A'; else if (g >= 30) st = '3B'; else if (g >= 15) st = '4'; else st = S.dial ? '6' : '5';
        // ginjal + filtrasi
        const f = g / 120, tt = performance.now() / 1000;
        panel(40, 272, 560, 258, { fill: C.panel });
        bean(150, 400, 1.35, mix('#475569', '#B91C3C', clamp(f * 1.1, 0, 1)), '#FDA4AF', 2);
        const nd = Math.round(f * 12);
        for (let i = 0; i < nd; i++) { const ph = (tt * 0.5 + i / Math.max(1, nd)) % 1; circle(lerp(240, 330, ph), 380 + (i % 4) * 14, 4, '#FDE68A'); }
        text('filtrat per menit', 285, 450, { size: 12, color: C.sub, align: 'center' });
        const col = st ? STAGE_COL[st] : C.sub;
        text(st ? 'CKD stadium ' + st : 'Tidak masuk stadium CKD', 470, 330, { size: st ? 26 : 18, weight: 800, color: col, align: 'center' });
        const row = st ? CKD_ROWS.find(r => r[0] === st) : null;
        wrap(row ? row[1] : 'Di tabel, GFR setinggi ini masuk stadium 1–2 hanya bila ada tanda kerusakan ginjal.', 360, 350, 222, { size: 14, lh: 19, align: 'center', color: C.text });
        if (st === '5' || st === '6') wrap(st === '5' ? 'GFR < 15 = ESRD, indikasi dialisis atau transplantasi.' : 'Sudah menjalani dialisis (detail di modul SK9-D).', 360, 440, 222, { size: 13, lh: 17, align: 'center', color: C.bad });
        // tabel
        const X = 624, Y = 128, Wt = 606;
        panel(X, Y, Wt, 402, { fill: C.panel });
        text('Stadium', X + 18, Y + 28, { size: 13, weight: 700, color: C.sub }); text('Definisi', X + 106, Y + 28, { size: 13, weight: 700, color: C.sub }); text('GFR (mL/menit/1,73 m²)', X + 410, Y + 28, { size: 13, weight: 700, color: C.sub });
        CKD_ROWS.forEach((r, i) => {
          const y = Y + 42 + i * 51; const on = r[0] === st;
          rr(X + 10, y, Wt - 20, 46, 8); ctx.fillStyle = on ? rgba(STAGE_COL[r[0]], 0.22) : (i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)'); ctx.fill();
          if (on) { ctx.strokeStyle = STAGE_COL[r[0]]; ctx.lineWidth = 2; ctx.stroke(); }
          text(r[0], X + 44, y + 30, { size: 20, weight: 800, align: 'center', color: STAGE_COL[r[0]] });
          wrap(r[1], X + 106, y + (wrapLines(r[1], 290, 14).length > 1 ? 5 : 14), 290, { size: 14, lh: 18, color: on ? C.text : C.sub });
          wrap(r[2], X + 410, y + (wrapLines(r[2], 180, 14, 700).length > 1 ? 5 : 14), 180, { size: 14, lh: 18, weight: 700, color: on ? C.text : C.sub });
        });
      }
    },
    /* 3 */
    {
      title: 'Coba sendiri: hitung stadium AKI', dur: 5, interactive: true,
      caps: 'AKI tidak dinilai dari angka GFR, tapi dari kenaikan kreatinin serum dibanding baseline (nilai awal) dan dari jumlah urin. Geser nilainya; stadium = kriteria paling berat yang terpenuhi.',
      ask: 'Kreatinin naik 2 kali baseline = AKI stadium berapa? Kriteria kreatinin apa yang langsung stadium 3?',
      init(S) { S.rrt = false; ui.set('cb', 1.0); ui.set('cn', 1.4); ui.set('ur', 0.8); ui.set('ud', 6); },
      draw(G, p, t, S) {
        panel(40, 128, 540, 402, { fill: C.panel });
        const cb = Math.round(ui.slider('cb', 64, 140, 490, 0.5, 2, 1, { step: 0.1, label: 'Kreatinin baseline (mg/dL)', fmt: f1 }) * 10) / 10;
        const cn = Math.round(ui.slider('cn', 64, 196, 490, 0.5, 6, 1.4, { step: 0.1, label: 'Kreatinin sekarang (mg/dL)', fmt: f1 }) * 10) / 10;
        const ratio = Math.round(cn / cb * 100) / 100, dif = Math.round((cn - cb) * 10) / 10;
        text('= ' + f2(ratio) + '× baseline · naik ' + f1(Math.max(0, dif)) + ' mg/dL', 64, 262, { size: 15, weight: 700, color: C.rose });
        const ur = Math.round(ui.slider('ur', 64, 276, 490, 0, 1, 0.8, { step: 0.05, label: 'Urin (mL/kg/jam)', fmt: v => v < 0.001 ? '0 (anuria)' : f2(v) }) * 100) / 100;
        const ud = Math.round(ui.slider('ud', 64, 332, 490, 0, 36, 6, { step: 1, label: 'Bertahan selama (jam)', fmt: v => Math.round(v) + ' jam' }));
        if (ui.button('rrt', 64, 396, 490, 40, 'Terapi pengganti ginjal dimulai: ' + (S.rrt ? 'Ya' : 'Tidak'), { active: S.rrt, size: 14 })) S.rrt = !S.rrt;
        // kriteria
        let cr = 0, crWhy = '';
        if (S.rrt) { cr = 3; crWhy = 'rrt'; }
        else if (cn >= 4.0 && dif > 0) { cr = 3; crWhy = '4'; }
        else if (ratio >= 3) { cr = 3; crWhy = 'x3'; }
        else if (ratio >= 2) { cr = 2; crWhy = 'x2'; }
        else if (ratio >= 1.5 || dif >= 0.3) { cr = 1; crWhy = 'x1'; }
        let uo = 0;
        if ((ur === 0 && ud >= 12) || (ur < 0.3 && ud >= 24)) uo = 3; else if (ur < 0.5 && ud >= 12) uo = 2; else if (ur < 0.5 && ud >= 6) uo = 1;
        const stg = Math.max(cr, uo);
        const sc = ['Belum memenuhi kriteria AKI', 'AKI stadium 1', 'AKI stadium 2', 'AKI stadium 3'][stg];
        const scol = [C.ok, C.warn, '#F97316', C.bad][stg];
        panel(64, 450, 490, 66, { fill: rgba(scol, 0.15), stroke: scol, shadow: false });
        text(sc, 309, 482, { size: 22, weight: 800, color: scol, align: 'center', base: 'middle' });
        if (stg) text('dari ' + (cr >= uo ? 'kreatinin' : 'urin') + (cr === uo ? ' dan urin' : ''), 309, 506, { size: 12, color: C.sub, align: 'center' });
        // tabel
        const X = 604, Y = 128, Wt = 626;
        panel(X, Y, Wt, 402, { fill: C.panel });
        text('Stadium', X + 14, Y + 26, { size: 13, weight: 700, color: C.sub }); text('Kreatinin serum', X + 90, Y + 26, { size: 13, weight: 700, color: C.sub }); text('Produksi urin', X + 400, Y + 26, { size: 13, weight: 700, color: C.sub });
        const R = [
          { s: 1, h: 78, c: ['1,5–1,9× baseline, atau', 'naik ≥ 0,3 mg/dL'], u: ['< 0,5 mL/kg/jam', 'selama 6–12 jam'] },
          { s: 2, h: 64, c: ['2,0–2,9× baseline'], u: ['< 0,5 mL/kg/jam', 'selama ≥ 12 jam'] },
          { s: 3, h: 208, c: ['3,0× baseline, atau', 'kreatinin naik sampai ≥ 4,0 mg/dL, atau', 'mulai terapi pengganti ginjal, atau', 'usia < 18 th: eGFR turun ke', '< 35 mL/menit/1,73 m²'], u: ['< 0,3 mL/kg/jam', 'selama ≥ 24 jam, atau', 'anuria (tidak ada urin)', 'selama ≥ 12 jam'] }
        ];
        let y = Y + 40;
        R.forEach(r => {
          const col = [0, C.warn, '#F97316', C.bad][r.s]; const on = stg === r.s;
          rr(X + 10, y, Wt - 20, r.h, 8); ctx.fillStyle = on ? rgba(col, 0.16) : 'rgba(255,255,255,0.04)'; ctx.fill();
          text(String(r.s), X + 40, y + 34, { size: 24, weight: 800, align: 'center', color: col });
          const cOn = cr === r.s, uOn = uo === r.s;
          rr(X + 80, y + 6, 300, r.h - 12, 6); ctx.strokeStyle = cOn ? col : 'rgba(0,0,0,0)'; ctx.lineWidth = 2.5; ctx.stroke();
          rr(X + 390, y + 6, 216, r.h - 12, 6); ctx.strokeStyle = uOn ? col : 'rgba(0,0,0,0)'; ctx.stroke();
          r.c.forEach((s, i) => text(s, X + 92, y + 26 + i * 20, { size: 14, color: cOn ? C.text : C.sub, weight: cOn ? 600 : 400 }));
          r.u.forEach((s, i) => text(s, X + 402, y + 26 + i * 20, { size: 14, color: uOn ? C.text : C.sub, weight: uOn ? 600 : 400 }));
          y += r.h + 8;
        });
        wrap('Kotak yang menyala = kriteria yang terpenuhi.', X + 14, Y + 378, 600, { size: 12, color: C.dim });
      }
    },
    /* 4 */
    {
      title: 'Coba sendiri: komplikasi CKD di seluruh tubuh', dur: 5, interactive: true,
      caps: 'Klik tiap sistem. Ikuti rantainya dari ginjal sampai gejala, dan lihat bagian tubuh mana yang terkena. Bagian bawah menyambungkan tiap komplikasi dengan terapi konservatif atau dengan mulut.',
      ask: 'Komplikasi CKD apa saja yang masuk kelompok cairan dan elektrolit?',
      init(S) { S.sys = 'cair'; S.t0 = 0; },
      draw(G, p, t, S) {
        Object.keys(SYS).forEach((k, i) => { if (ui.button('sys' + k, 40 + i * 300, 128, 288, 40, SYS[k].name, { active: S.sys === k, size: 15 })) { S.sys = k; S.t0 = t; } });
        const e = t - S.t0, sy = SYS[S.sys];
        const a = clamp(e / 2.5, 0, 1);
        panel(40, 182, 330, 348, { fill: C.panel });
        body(205, 345, 0.86, { edema: S.sys === 'cair' ? a : 0, heart: S.sys === 'cair' && a > 0.5, lungs: 0, bone: S.sys === 'tulang' ? a : 0, bruise: S.sys === 'darah' ? a : 0, pale: S.sys === 'darah' ? a : 0, mouth: S.sys === 'uremia' ? a : 0, kid: '#475569' });
        const lab = { cair: 'kaki bengkak, tekanan darah naik', tulang: 'tulang rapuh', darah: 'pucat, memar', uremia: 'napas amonia, mulut' }[S.sys];
        text(lab, 205, 520, { size: 13, color: sy.col, align: 'center', weight: 600 });
        panel(388, 182, 842, 348, { fill: C.panel });
        text(sy.name, 410, 212, { size: 18, weight: 800, color: sy.col });
        let n = 0;
        sy.rows.forEach((r, ri) => {
          const y = 230 + ri * 72;
          r.forEach((s, ci) => {
            const x = 410 + ci * 270, w = 240;
            const ap = clamp((e - n * 0.45) / 0.4, 0, 1); n++;
            if (ci > 0) arrow(x - 28, y + 29, x - 4, y + 29, { color: sy.col, p: ap, alpha: ap });
            node(x, y, w, 58, s, sy.col, ap);
          });
        });
        const ap = clamp((e - n * 0.45) / 0.4, 0, 1);
        alpha(ap, () => { panel(410, 448, 798, 68, { fill: '#2A1A24', stroke: C.maroon2, shadow: false }); wrap(sy.note, 428, 462, 762, { size: 15, lh: 20 }); });
      }
    },
    /* 5 */
    {
      title: 'Terapi konservatif dan BEANS', dur: 16,
      caps: [
        'Terapi konservatif = menjaga ginjal yang tersisa tanpa dialisis. Atur diet: protein, garam, cairan, fosfat. Kalsium karbonat dipakai untuk mengikat fosfat dari makanan.',
        'Tujuannya mencegah komplikasi: tulang, jantung, anemia, dan asidosis. Pegangannya disingkat BEANS: Blood pressure, Erythropoietin, Access, Nutrition, Specialty.',
        'Albuminuria (albumin bocor ke urin) > 300 mg/g = tanda risiko ESRD. Karena itu S di BEANS: konsul nefrolog (dokter spesialis ginjal) sedini mungkin.'
      ],
      ask: 'Apa arti huruf A di BEANS? Albuminuria berapa yang menandai risiko ESRD?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999)); const tt = performance.now() / 1000;
        if (k === 0) {
          panel(40, 130, 560, 400, { fill: C.panel });
          text('Atur diet', 64, 164, { size: 18, weight: 700, color: C.rose });
          ['Protein', 'Garam', 'Cairan', 'Fosfat'].forEach((s, i) => {
            const y = 196 + i * 76, d = seg(p, 0.04 + i * 0.04, 0.14 + i * 0.04);
            text(s, 64, y + 26, { size: 17, weight: 600 });
            rr(180, y + 10, 380, 22, 11); ctx.fillStyle = C.border; ctx.fill();
            rr(180, y + 10, 380 * lerp(0.9, 0.45, d), 22, 11); ctx.fillStyle = mix('#F87171', '#34D399', d); ctx.fill();
            text(d > 0.9 ? 'diatur' : '', 570, y + 52, { size: 12, color: C.ok, align: 'right' });
          });
          panel(624, 130, 606, 400, { fill: C.panel });
          text('Kalsium karbonat mengikat fosfat', 648, 164, { size: 18, weight: 700, color: C.rose });
          const b = seg(p, 0.12, 0.3);
          for (let i = 0; i < 5; i++) {
            const px = 700 + i * 105, py = 260 + Math.sin(tt * 2 + i) * 6;
            const cx = lerp(px + 30, px, b), cy = lerp(420, py + 28, b);
            circle(px, py, 18, '#FBBF24'); text('P', px, py + 6, { size: 15, weight: 800, align: 'center', color: '#0B1120' });
            circle(cx, cy, 16, '#E2E8F0'); text('Ca', cx, cy + 5, { size: 13, weight: 800, align: 'center', color: '#0B1120' });
            if (b > 0.95) line(px, py + 18, cx, cy - 16, '#94A3B8', 3);
          }
          text('fosfat dari makanan', 648, 220, { size: 13, color: C.sub });
          wrap(b > 0.95 ? 'Fosfat terikat → tidak menumpuk. Ingat: pada CKD fosfat cenderung naik dan memicu masalah tulang.' : 'kalsium karbonat', 648, 460, 560, { size: 15, lh: 20, color: b > 0.95 ? C.text : C.sub });
        }
        if (k === 1) {
          const B = [['B', 'Blood pressure', 'Tekanan darah terkontrol'], ['E', 'Erythropoietin', 'Cegah anemia'], ['A', 'Access', 'Akses untuk dialisis/transplantasi'], ['N', 'Nutrition', 'Nutrisi (diet diatur)'], ['S', 'Specialty', 'Konsul nefrolog dini']];
          B.forEach((b, i) => alpha(seg(p, 0.36 + i * 0.05, 0.43 + i * 0.05), () => {
            const X = 52 + i * 238; panel(X, 140, 222, 260, { fill: '#2A1A24', stroke: C.maroon2 });
            text(b[0], X + 111, 236, { size: 72, weight: 800, align: 'center', color: C.rose });
            text(b[1], X + 111, 290, { size: 17, weight: 700, align: 'center' });
            wrap(b[2], X + 16, 314, 190, { size: 14, lh: 19, align: 'center', color: C.sub });
          }));
          alpha(seg(p, 0.5, 0.6), () => { panel(52, 420, 1176, 100, { fill: C.panel }); text('Komplikasi yang dicegah', 76, 452, { size: 14, weight: 700, color: C.sub }); ['Tulang', 'Jantung', 'Anemia', 'Asidosis'].forEach((s, i) => pill(s, 76 + i * 180, 468, { size: 15, fill: C.panel2, stroke: C.maroon2 })); });
        }
        if (k === 2) {
          panel(40, 130, 560, 400, { fill: C.panel });
          text('Albumin di urin', 64, 164, { size: 18, weight: 700, color: C.rose });
          const lv = seg(p, 0.7, 0.9) * 420;
          const X0 = 100, Y0 = 470, Hh = 260;
          rr(X0, Y0 - Hh, 60, Hh, 10); ctx.fillStyle = C.panel2; ctx.fill();
          const hy = Y0 - Hh * lv / 450; rr(X0, hy, 60, Y0 - hy, 10); ctx.fillStyle = lv > 300 ? C.bad : C.warn; ctx.fill();
          const ty = Y0 - Hh * 300 / 450; line(X0 - 10, ty, X0 + 300, ty, C.bad, 2, [6, 5]);
          text('300 mg/g', X0 + 310, ty + 5, { size: 15, weight: 700, color: C.bad });
          text(Math.round(lv) + ' mg/g', X0 + 30, Y0 + 26, { size: 14, align: 'center', weight: 700 });
          alpha(lv > 300 ? 1 : 0, () => { pill('Risiko ESRD', X0 + 90, ty - 50, { size: 15, fill: '#3B0D0D', stroke: C.bad }); });
          for (let i = 0; i < 8; i++) { const ph = (tt * 0.4 + i / 8) % 1; alpha(lv / 450, () => circle(380 + (i % 3) * 30, 220 + ph * 220, 5, '#FDE68A')); }
          text('albumin bocor', 410, 470, { size: 12, color: C.sub, align: 'center' });
          card(624, 130, 606, 190, 'Kenapa penting?', 'Albuminuria > 300 mg/g menandai pasien yang berisiko jatuh ke ESRD (tahap akhir). Jadi jangan ditunda: S di BEANS = konsul nefrolog dini.', { on: true, ts: 18, bs: 17 });
          card(624, 336, 606, 194, 'Ringkas terapi konservatif', 'Diet (protein, garam, cairan, fosfat) · kalsium karbonat ikat fosfat · cegah komplikasi tulang, jantung, anemia, asidosis · BEANS.', { ts: 18, bs: 17 });
        }
      }
    },
    /* 6 */
    {
      title: 'ESRD: ujung jalan CKD', dur: 15,
      caps: [
        'End stage renal disease (ESRD) = tahap akhir CKD, GFR < 15 mL/menit. Ini indikasi dialisis atau transplantasi. Pada lansia bisa sampai 38% di usia > 85 tahun, dan pria lebih sering.',
        'Komplikasi ESRD: hiperkalemia, asidosis, penyakit tulang (kalsium), anemia, dan gangguan keseimbangan osmolaritas (keseimbangan kadar zat terlarut dalam cairan tubuh).',
        'Gambaran klinis: uremia, malnutrisi protein-energi, edema perifer dan paru, hipertensi, lelah, kognitif turun, gagal jantung. Cara dialisis dan perawatan giginya dibahas di modul SK9-D.'
      ],
      ask: 'Siapa yang lebih sering kena ESRD, dan berapa persen pada usia > 85 tahun?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        if (k === 0) {
          panel(40, 130, 600, 400, { fill: C.panel });
          text('GFR sepanjang CKD', 64, 164, { size: 18, weight: 700, color: C.rose });
          const X0 = 90, X1 = 600, Y0 = 470, Yt = 200, gy = v => Y0 - (Y0 - Yt) * v / 120;
          rr(X0, gy(15), X1 - X0, Y0 - gy(15), 4); ctx.fillStyle = rgba(C.bad, 0.2); ctx.fill();
          text('ESRD: GFR < 15', X1 - 8, gy(15) + 22, { size: 14, weight: 700, color: C.bad, align: 'right' });
          line(X0, Yt, X0, Y0, C.sub); line(X0, Y0, X1, Y0, C.sub);
          const a = seg(p, 0.02, 0.25);
          ctx.beginPath(); for (let i = 0; i <= 100 * a; i++) { const u = i / 100; const v = 105 - 97 * Math.pow(u, 1.2); const X = X0 + u * (X1 - X0); i ? ctx.lineTo(X, gy(v)) : ctx.moveTo(X, gy(v)); } ctx.strokeStyle = C.warn; ctx.lineWidth = 3; ctx.stroke();
          text('waktu →', X1, Y0 + 22, { size: 12, color: C.sub, align: 'right' }); text('GFR', X0 - 8, Yt - 8, { size: 12, color: C.sub });
          alpha(seg(p, 0.2, 0.28), () => pill('Indikasi dialisis / transplantasi', X1 - 10, gy(15) - 48, { align: 'right', size: 13 }));
          panel(660, 130, 570, 400, { fill: C.panel });
          text('Siapa yang paling sering?', 684, 164, { size: 18, weight: 700, color: C.rose });
          text('Lansia usia > 85 tahun', 684, 200, { size: 15, color: C.sub });
          const fill38 = seg(p, 0.12, 0.28);
          for (let i = 0; i < 50; i++) { const x = 700 + (i % 10) * 50, y = 236 + Math.floor(i / 10) * 44; const on = i < Math.round(38 / 2 * fill38); G.person(x, y + 30, 0.36, { color: on ? C.bad : '#475569' }); }
          text('hingga 38%', 940, 476, { size: 24, weight: 800, color: C.bad, align: 'center' });
          alpha(seg(p, 0.25, 0.32), () => text('Pria lebih sering daripada wanita', 940, 510, { size: 15, weight: 600, align: 'center' }));
        }
        if (k === 1) {
          const tt = performance.now() / 1000;
          bean(640, 340, 1.4, '#475569', C.bad, 3);
          text('ESRD', 664, 346, { size: 20, weight: 800, color: C.text, align: 'center' });
          const K = [['Hiperkalemia', 'kalium terlalu tinggi', 390, 190], ['Asidosis', 'darah terlalu asam', 890, 190], ['Penyakit tulang (Ca)', 'gangguan kalsium, tulang', 300, 360], ['Anemia', 'sel darah merah kurang', 980, 360], ['Gangguan osmolaritas', 'keseimbangan zat terlarut terganggu', 640, 490]];
          K.forEach((c, i) => alpha(seg(p, 0.36 + i * 0.05, 0.42 + i * 0.05), () => {
            arrow(640, 340, lerp(640, c[2], 0.72), lerp(340, c[3], 0.72), { color: C.maroon2, lw: 2 });
            panel(c[2] - 140, c[3] - 34, 280, 66, { fill: '#2A1A24', stroke: C.maroon2, shadow: false });
            text(c[0], c[2], c[3] - 6, { size: 17, weight: 700, align: 'center', color: C.rose });
            text(c[1], c[2], c[3] + 18, { size: 13, align: 'center', color: C.sub });
          }));
          circle(640, 340, 104 + Math.sin(tt * 3) * 3, null, rgba(C.bad, 0.3), 2);
        }
        if (k === 2) {
          panel(40, 130, 420, 400, { fill: C.panel });
          const a = seg(p, 0.7, 0.85);
          body(250, 350, 0.9, { edema: a, lungs: a, heart: a > 0.5, mouth: a, pale: a, kid: '#475569' });
          const L = [['Uremia', 120, 200], ['Edema paru', 400, 270], ['Gagal jantung', 400, 320], ['Edema perifer', 120, 470]];
          L.forEach(l => alpha(a, () => text(l[0], l[1], l[2], { size: 13, weight: 700, color: C.rose, align: 'center' })));
          panel(480, 130, 750, 400, { fill: C.panel });
          text('Gambaran klinis ESRD', 504, 166, { size: 18, weight: 700, color: C.rose });
          const R = [['Uremia', 'racun tubuh menumpuk; di mulut bisa stomatitis uremik dan napas amonia'], ['Malnutrisi protein-energi', 'kekurangan protein dan energi'], ['Edema perifer dan paru, hipertensi', 'cairan tertahan di kaki dan paru, tekanan darah naik'], ['Lelah, kognitif turun', 'kemampuan berpikir menurun'], ['Gagal jantung', 'jantung kewalahan']];
          R.forEach((r, i) => alpha(seg(p, 0.7 + i * 0.04, 0.76 + i * 0.04), () => { const y = 190 + i * 66; circle(512, y + 12, 5, C.maroon2); text(r[0], 528, y + 18, { size: 17, weight: 700 }); text(r[1], 528, y + 42, { size: 14, color: C.sub }); }));
        }
      }
    },
    /* 7 */
    {
      title: 'Pielonefritis dan ginjal polikistik', dur: 18,
      caps: [
        'Pielonefritis = infeksi bakteri pada ginjal. E. coli tersering, jalurnya asenden (naik): dari uretra ke kandung kemih, lalu naik lewat ureter sampai ginjal.',
        'Gejala: demam, menggigil, nyeri pinggang. Risiko: batu, ISK (infeksi saluran kemih) berulang, kateter, hamil, DM. Terapi antibiotik 10–14 hari; bila ada sumbatan (obstruktif) perlu drainase darurat.',
        'ADPKD (autosomal dominant polycystic kidney disease): ginjal membesar (> 15 cm) penuh kista. Diturunkan secara autosomal dominan lewat gen PKD1 dan PKD2.',
        'Sekitar 50% pasien ADPKD gagal ginjal di usia 70 tahun. Terapi: ACEi/ARB, diet rendah garam, banyak minum; tolvaptan bila progresinya cepat.'
      ],
      ask: 'ADPKD diturunkan dengan pola apa, dan lewat gen apa saja?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999)); const tt = performance.now() / 1000;
        if (k <= 1) {
          panel(40, 130, 560, 400, { fill: C.panel });
          const kx = [210, 430];
          kx.forEach((x, i) => { bean(x, 210, 0.75, i === 0 ? mix('#9F2B47', '#DC2626', 0.5 + 0.5 * Math.sin(tt * 3)) : '#9F2B47'); });
          ctx.save(); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(200, 250); ctx.quadraticCurveTo(230, 340, 300, 400); ctx.strokeStyle = '#CA8A04'; ctx.lineWidth = 7; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(420, 250); ctx.quadraticCurveTo(390, 340, 340, 400); ctx.stroke();
          ctx.restore();
          ellipse(320, 425, 62, 38, 0, '#FDE68A', '#CA8A04', 2); text('kandung kemih', 320, 430, { size: 12, color: '#0B1120', align: 'center', weight: 700 });
          line(320, 463, 320, 515, '#CA8A04', 7); text('uretra', 336, 505, { size: 12, color: C.sub });
          text('ginjal', 210, 160, { size: 12, color: C.sub, align: 'center' }); text('ureter', 248, 330, { size: 12, color: C.sub });
          // bakteri naik
          const path = u => { if (u < 0.25) return [320, lerp(515, 463, u / 0.25)]; if (u < 0.5) return [lerp(320, 270, (u - 0.25) / 0.25), lerp(430, 405, (u - 0.25) / 0.25)]; const v = (u - 0.5) / 0.5; const x = (1 - v) * (1 - v) * 300 + 2 * (1 - v) * v * 230 + v * v * 200, y = (1 - v) * (1 - v) * 400 + 2 * (1 - v) * v * 340 + v * v * 250; return [x, y]; };
          for (let i = 0; i < 6; i++) { const u = (tt * 0.12 + i / 6) % 1; const q = path(u); ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(-1.2); rr(-8, -3.5, 16, 7, 3.5); ctx.fillStyle = '#22C55E'; ctx.fill(); ctx.restore(); }
          arrow(560, 500, 560, 190, { color: '#22C55E', lw: 3 }); text('asenden', 548, 350, { size: 13, color: '#22C55E', align: 'right', weight: 700 });
          text('E. coli', 470, 506, { size: 13, color: '#22C55E', weight: 700 });
          if (k === 1) { circle(lerp(420, 390, 0.4) - 6, 300, 12, '#A8A29E', '#57534E', 2); text('batu (sumbatan)', 384, 304, { size: 12, color: C.warn, align: 'right' }); }
          panel(624, 130, 606, 400, { fill: C.panel });
          if (k === 0) {
            text('Pielonefritis', 648, 168, { size: 22, weight: 800, color: C.rose });
            bullets(['Infeksi bakteri pada ginjal', 'E. coli penyebab tersering', 'Rute asenden: uretra → kandung kemih → ureter → ginjal'], 648, 196, 560, { size: 17, lh: 23, gap: 16 });
          } else {
            text('Gejala', 648, 168, { size: 16, weight: 700, color: C.rose });
            ['Demam', 'Menggigil', 'Nyeri pinggang'].forEach((s, i) => pill(s, 648 + i * 150, 182, { size: 14 }));
            text('Faktor risiko', 648, 248, { size: 16, weight: 700, color: C.rose });
            ['Batu', 'ISK berulang', 'Kateter', 'Hamil', 'DM'].forEach((s, i) => pill(s, 648 + i * 112, 262, { size: 14, fill: C.panel2, stroke: C.maroon2 }));
            card(648, 318, 270, 190, 'Biasa', 'Antibiotik 10–14 hari.', { bs: 17, ts: 17 });
            card(934, 318, 272, 190, 'Obstruktif', 'Ada sumbatan (misalnya batu) → drainase darurat.', { on: true, col: C.bad, bs: 17, ts: 17 });
          }
        } else {
          panel(40, 130, 560, 400, { fill: C.panel });
          bean(160, 320, 0.95, '#9F2B47'); text('ginjal normal', 160, 420, { size: 13, color: C.sub, align: 'center' });
          const gr = seg(p, 0.5, 0.7);
          const s2 = lerp(0.95, 1.7, gr);
          bean(420, 320, s2, '#9F2B47');
          for (let i = 0; i < 16; i++) { const ang = i * 2.4, rad = (0.2 + ((i * 7) % 10) / 14) * 46 * s2; const r = (6 + (i % 4) * 3) * s2 * gr; circle(420 + 12 * s2 + Math.cos(ang) * rad * 0.8, 320 + Math.sin(ang) * rad, r, rgba('#FEF3C7', 0.9), '#CA8A04', 1); }
          text('ginjal polikistik', 420, 440 + 30 * gr, { size: 13, color: C.sub, align: 'center' });
          alpha(gr, () => { line(420 + 70 * s2, 320 - 60 * s2, 420 + 70 * s2, 320 + 58 * s2, C.warn, 2); text('> 15 cm', 420 + 70 * s2 + 8, 325, { size: 14, weight: 700, color: C.warn }); });
          panel(624, 130, 606, 400, { fill: C.panel });
          if (k === 2) {
            text('ADPKD', 648, 168, { size: 22, weight: 800, color: C.rose });
            bullets(['Ginjal besar (> 15 cm) dengan banyak kista', 'Autosomal dominan', 'Gen: PKD1, PKD2'], 648, 196, 560, { size: 17, lh: 23, gap: 16 });
            ['PKD1', 'PKD2'].forEach((g, i) => { const X = 720 + i * 200; for (let j = 0; j < 7; j++) { const y = 380 + j * 16; line(X + Math.sin(j + tt) * 18, y, X - Math.sin(j + tt) * 18, y, '#64748B', 3); } pill(g, X, 360, { align: 'center', size: 15 }); });
          } else {
            text('Perjalanan dan terapi', 648, 168, { size: 22, weight: 800, color: C.rose });
            const X0 = 668, X1 = 1180, ya = 230;
            line(X0, ya, X1, ya, C.sub, 3);
            [0, 70].forEach(v => { const x = lerp(X0, X1, v / 80); line(x, ya - 8, x, ya + 8, C.sub, 2); text(v + ' th', x, ya + 28, { size: 13, color: C.sub, align: 'center' }); });
            const x70 = lerp(X0, X1, 70 / 80); circle(x70, ya, 10, C.bad); text('±50% gagal ginjal', x70, ya - 20, { size: 15, weight: 700, color: C.bad, align: 'center' });
            bullets(['ACEi/ARB (obat penurun tekanan darah)', 'Diet rendah garam', 'Banyak minum', 'Tolvaptan pada progresi cepat'], 648, 290, 560, { size: 17, lh: 23, gap: 14 });
          }
        }
      }
    },
    /* 8 */
    {
      title: 'Coba sendiri: empat jalur nefropati', dur: 5, interactive: true,
      caps: 'Nefropati = kerusakan ginjal akibat penyakit lain. Klik tiap jalur: hipertensi, jaringan ikat, metabolik, toksik. Animasi kiri menunjukkan cara ginjal dirusak, panel kanan angkanya.',
      ask: 'Pada nefritis lupus, kompleks imun mengendap di mana?',
      init(S) { S.nf = 'ht'; S.n0 = 0; },
      draw(G, p, t, S) {
        Object.keys(NEF).forEach((k, i) => { if (ui.button('nf' + k, 40 + i * 300, 128, 288, 40, NEF[k].name, { active: S.nf === k, size: 15 })) { S.nf = k; S.n0 = t; } });
        const e = t - S.n0, a = clamp(e / 3, 0, 1), nf = NEF[S.nf], tt = performance.now() / 1000;
        panel(40, 182, 600, 348, { fill: C.panel });
        panel(656, 182, 574, 348, { fill: C.panel });
        text(nf.name, 680, 214, { size: 20, weight: 800, color: nf.col });
        if (S.nf === 'ht') {
          // arteriol penampang
          const cx = 170, cy = 330, wall = lerp(14, 46, a);
          circle(cx, cy, 80, '#9F1239'); circle(cx, cy, 80 - wall, '#1E293B');
          for (let i = 0; i < 6; i++) { const ang = i + tt * 0.3; line(cx + Math.cos(ang) * (80 - wall + 4), cy + Math.sin(ang) * (80 - wall + 4), cx + Math.cos(ang) * 76, cy + Math.sin(ang) * 76, '#FDA4AF', 2); }
          for (let i = 0; i < Math.round(lerp(6, 1, a)); i++) circle(cx + Math.cos(i * 1.1 + tt) * (60 - wall) * 0.5, cy + Math.sin(i * 1.1 + tt) * (60 - wall) * 0.5, 6, '#DC2626');
          text('arteriol', cx, 440, { size: 13, color: C.sub, align: 'center' });
          text('dinding menebal', cx, 462, { size: 13, color: C.rose, align: 'center' });
          arrow(270, 330, 340, 330, { color: nf.col, lw: 3, p: seg(a, 0.3, 0.6) });
          // glomerulus + tubulus
          const g = seg(a, 0.5, 1);
          circle(450, 300, 46, mix('#BE123C', '#475569', g), '#FDA4AF', 2);
          for (let i = 0; i < 5; i++) circle(450 + Math.cos(i * 1.3) * 22, 300 + Math.sin(i * 1.3) * 18, 10, mix('#E11D48', '#64748B', g));
          ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(490, 320); ctx.quadraticCurveTo(560, 360, 520, 420); ctx.quadraticCurveTo(470, 470, 560, 490); ctx.strokeStyle = mix('#F59E0B', '#475569', g); ctx.lineWidth = lerp(16, 6, g); ctx.stroke(); ctx.restore();
          alpha(g, () => { text('glomerulus rusak', 450, 240, { size: 13, color: C.bad, align: 'center' }); text('tubulus atrofi', 540, 430, { size: 13, color: C.bad }); });
          bullets(['Fibrosis dan sklerosis arteriol (dinding pembuluh kecil mengeras dan menebal)', 'Akibatnya: iskemia (kurang darah), atrofi tubulus, destruksi glomerulus', 'Ada dua bentuk: benigna dan maligna'], 680, 240, 526, { size: 16, lh: 22, gap: 14 });
        }
        if (S.nf === 'ikat') {
          const y0 = 350;
          rr(70, y0, 540, 26, 6); ctx.fillStyle = '#7C3AED'; ctx.fill(); text('membran basal glomerulus', 340, y0 + 50, { size: 14, color: C.sub, align: 'center' });
          for (let i = 0; i < 9; i++) {
            const x = 100 + i * 60, d = clamp(a * 1.6 - i * 0.07, 0, 1); const y = lerp(220, y0 - 14, d);
            ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 0); ctx.lineTo(-8, -10); ctx.moveTo(0, 0); ctx.lineTo(8, -10); ctx.stroke(); circle(0, -14, 6, '#F472B6'); ctx.restore();
          }
          text('kompleks imun (antibodi + antigen)', 340, 210, { size: 14, color: '#FDE68A', align: 'center' });
          alpha(seg(a, 0.6, 1), () => text('mengendap → nefritis lupus', 340, 460, { size: 16, weight: 700, color: C.bad, align: 'center' }));
          text('±2/3', 760, 290, { size: 40, weight: 800, color: nf.col, align: 'center' });
          wrap('SLE (lupus) dan skleroderma: ginjal terlibat', 690, 306, 150, { size: 13, lh: 17, color: C.sub, align: 'center' });
          text('±25%', 1000, 290, { size: 40, weight: 800, color: nf.col, align: 'center' });
          wrap('pasien SLE berakhir gagal ginjal tahap akhir', 920, 306, 160, { size: 13, lh: 17, color: C.sub, align: 'center' });
          bullets(['Nefritis lupus: kompleks imun mengendap di membran basal glomerulus'], 680, 410, 526, { size: 16, lh: 22 });
        }
        if (S.nf === 'meta') {
          // pie hampir separuh
          const cx = 190, cy = 330, r = 100, fr = 0.47 * a;
          circle(cx, cy, r, '#334155');
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + fr * Math.PI * 2); ctx.closePath(); ctx.fillStyle = nf.col; ctx.fill();
          text('pasien baru ESRD', cx, cy + r + 30, { size: 14, color: C.sub, align: 'center' });
          alpha(a, () => text('hampir separuh: diabetes', cx, cy - r - 16, { size: 15, weight: 700, color: nf.col, align: 'center' }));
          // tangga 5 tahap
          for (let i = 0; i < 5; i++) { const sh = seg(a, i * 0.15, i * 0.15 + 0.3); alpha(sh, () => { rr(350 + i * 52, 440 - (i + 1) * 40, 46, (i + 1) * 40, 4); ctx.fillStyle = mix('#FBBF24', '#DC2626', i / 4); ctx.fill(); text(String(i + 1), 373 + i * 52, 432, { size: 15, weight: 800, align: 'center', color: '#0B1120' }); }); }
          text('nefropati diabetik: 5 tahap', 480, 466, { size: 14, color: C.sub, align: 'center' });
          bullets(['Diabetes: penyebab hampir separuh pasien baru ESRD', 'Nefropati diabetik berjalan dalam 5 tahap', 'Penyebab metabolik lain: amiloidosis, gout, hiperparatiroid primer (berbeda dengan hiperparatiroid sekunder yang merupakan komplikasi CKD)'], 680, 240, 526, { size: 16, lh: 22, gap: 14 });
        }
        if (S.nf === 'toks') {
          bean(340, 330, 1.2, mix('#9F2B47', '#475569', seg(a, 0.4, 1)), C.rose, 2);
          const T = ['Obat', 'Kontras', 'Herbal', 'Logam berat'];
          T.forEach((s, i) => { const x = 90 + i * 0, y = 220 + i * 70; const d = seg(a, i * 0.1, i * 0.1 + 0.4); pill(s, 70, y, { size: 13, fill: '#064E3B', stroke: nf.col }); arrow(180, y + 12, lerp(180, 300, d), lerp(y + 12, 330, d), { color: nf.col, alpha: d }); });
          alpha(seg(a, 0.6, 1), () => { pill('Hipotensi', 470, 250, { size: 14, fill: '#3B0D0D', stroke: C.bad }); arrow(530, 280, 530, 340, { color: C.bad }); pill('Gagal multiorgan', 470, 350, { size: 14, fill: '#3B0D0D', stroke: C.bad }); });
          text('tanda awal → lanjut', 530, 420, { size: 13, color: C.sub, align: 'center' });
          bullets(['Pemicu: obat, kontras, herbal, logam berat', 'Risiko: usia ekstrem (sangat muda/sangat tua), dehidrasi, sepsis, DM', 'Tanda awal: hipotensi, lalu gagal multiorgan'], 680, 240, 526, { size: 16, lh: 22, gap: 14 });
        }
      }
    }
  ],
  quiz: [
    { q: 'Penurunan fungsi ginjal pada CKD bersifat…', o: ['Perlahan, irreversibel, progresif', 'Mendadak dan selalu pulih', 'Perlahan tapi selalu pulih sendiri', 'Mendadak, hanya pada pasien ICU', 'Hilang-timbul tanpa kerusakan nefron'],
      a: 0, ex: ['Benar: CKD turun perlahan, tidak bisa balik (irreversibel), dan terus memburuk (progresif).', 'Mendadak dan bisa pulih itu ciri AKI, bukan CKD.', 'CKD justru irreversibel; nefron yang rusak tidak kembali.', 'Angka ICU (>50%) milik AKI; CKD bukan penyakit mendadak.', 'CKD terjadi karena nefron hilang permanen, tidak hilang-timbul.'] },
    { q: 'Pasien dengan eGFR 40 mL/menit/1,73 m² masuk CKD stadium…', o: ['2', '3A', '3B', '4', '5'],
      a: 2, ex: ['Stadium 2 = 60–89, dengan tanda kerusakan ginjal.', 'Stadium 3A = 45–59; angka 40 sudah di bawahnya.', 'Benar: stadium 3B = 30–44, GFR turun sedang sampai berat.', 'Stadium 4 = 15–29, turun berat.', 'Stadium 5 = <15, yaitu ESRD.'] },
    { q: 'Kreatinin serum naik menjadi 2,4 kali baseline. Menurut tabel staging, ini AKI stadium…', o: ['Belum AKI', '1', '2', '3', '5'], keep: true,
      a: 2, ex: ['Kenaikan 1,5× saja sudah masuk kriteria AKI, apalagi 2,4×.', 'Stadium 1 = 1,5–1,9× baseline atau naik ≥0,3 mg/dL.', 'Benar: stadium 2 = 2,0–2,9× baseline.', 'Stadium 3 baru dari 3,0× baseline, kreatinin ≥4,0 mg/dL, atau mulai terapi pengganti ginjal.', 'Staging AKI hanya 1–3; angka 5 dipakai di stadium CKD.'] },
    { q: 'Kondisi mana yang langsung membuat AKI masuk stadium 3?', o: ['Urin <0,5 mL/kg/jam selama 6 jam', 'Kreatinin naik 0,3 mg/dL', 'Kreatinin naik sampai ≥4,0 mg/dL atau mulai terapi pengganti ginjal', 'Kreatinin 2,0× baseline', 'eGFR 60–89 dengan kerusakan ginjal'],
      a: 2, ex: ['Urin <0,5 mL/kg/jam selama 6–12 jam = kriteria stadium 1.', 'Naik ≥0,3 mg/dL = kriteria stadium 1.', 'Benar: kreatinin ≥4,0 mg/dL atau mulai terapi pengganti ginjal = stadium 3.', '2,0–2,9× baseline = stadium 2.', 'Itu definisi CKD stadium 2, bukan staging AKI.'] },
    { q: 'Komplikasi CKD yang masuk kelompok cairan dan elektrolit adalah…', o: ['Hiperkalemia, asidosis metabolik, retensi cairan (edema, hipertensi)', 'Fosfat naik, kalsium turun, osteodistrofi renal', 'Eritropoietin turun dan anemia', 'Mual, gatal, napas amonia', 'Trombosit tidak berfungsi, mudah memar'],
      a: 0, ex: ['Benar: kalium naik, asidosis metabolik, dan cairan tertahan yang memicu edema serta hipertensi.', 'Itu kelompok tulang dan mineral.', 'Itu kelompok darah.', 'Itu gambaran uremia (racun tubuh menumpuk).', 'Itu juga kelompok darah, bukan cairan dan elektrolit.'] },
    { q: 'Huruf A pada singkatan BEANS dalam terapi CKD berarti…', o: ['Antibiotik', 'Access untuk dialisis/transplantasi', 'Albumin infus', 'Asidosis dikoreksi', 'Antikoagulan'],
      a: 1, ex: ['Antibiotik dipakai untuk pielonefritis, bukan isi BEANS.', 'Benar: A = Access, menyiapkan akses untuk dialisis atau transplantasi.', 'Albumin muncul sebagai albuminuria (penanda risiko), bukan huruf A di BEANS.', 'Asidosis termasuk komplikasi yang dicegah, tapi bukan arti huruf A.', 'Antikoagulan tidak disebut dalam BEANS.'] },
    { q: 'Albuminuria berapa yang menandai risiko ESRD pada pasien CKD?', o: ['> 30 mg/g', '> 100 mg/g', '> 300 mg/g', '> 3,5 g/hari', '< 15 mg/g'],
      a: 2, ex: ['Angka 30 tidak disebut sebagai penanda risiko ESRD di materi.', 'Angka 100 tidak disebut di materi.', 'Benar: albuminuria >300 mg/g = risiko ESRD, jadi perlu konsul nefrolog dini.', '>3,5 g/hari itu batas proteinuria sindrom nefrotik, bukan penanda ini.', 'Angka 15 adalah batas GFR untuk ESRD, bukan albuminuria.'], keep: true },
    { q: 'Tentang epidemiologi ESRD, pernyataan yang sesuai materi adalah…', o: ['Paling sering pada anak-anak', 'Wanita lebih sering daripada pria', 'Lansia: hingga 38% pada usia >85 tahun; pria lebih sering', 'Hanya terjadi pada pasien diabetes', 'Selalu dimulai dari AKI postrenal'],
      a: 2, ex: ['Materi menyorot lansia, bukan anak-anak.', 'Terbalik: pria yang lebih sering.', 'Benar: pada lansia bisa sampai 38% di usia >85 tahun, dan pria lebih sering.', 'Diabetes penyebab hampir separuh pasien baru, bukan satu-satunya; hipertensi juga penyebab utama.', 'ESRD adalah tahap akhir CKD, bukan selalu dari AKI postrenal.'] },
    { q: 'ADPKD (ginjal polikistik) diturunkan secara…', o: ['Autosomal resesif lewat gen HLA', 'Autosomal dominan lewat gen PKD1 dan PKD2', 'Terkait kromosom X', 'Tidak diturunkan; akibat infeksi E. coli', 'Akibat kompleks imun di membran basal'],
      a: 1, ex: ['ADPKD bukan resesif; HLA terkait kecocokan transplantasi, bukan ADPKD.', 'Benar: autosomal dominan, gen PKD1 dan PKD2; ginjal >15 cm penuh kista.', 'Materi menyebut autosomal, bukan terkait kromosom X.', 'E. coli penyebab pielonefritis, bukan ADPKD.', 'Kompleks imun di membran basal itu nefritis lupus.'] },
    { q: 'Pada nefritis lupus, kompleks imun mengendap di…', o: ['Membran basal glomerulus', 'Ureter', 'Kandung kemih', 'Arteriol yang mengalami sklerosis', 'Kista ginjal'],
      a: 0, ex: ['Benar: nefritis lupus = kompleks imun mengendap di membran basal.', 'Ureter jalur naik bakteri pada pielonefritis, bukan tempat kompleks imun lupus.', 'Kandung kemih bukan lokasi kerusakan nefritis lupus.', 'Fibrosis dan sklerosis arteriol itu nefrosklerosis hipertensi.', 'Kista ginjal ciri ADPKD.'] }
  ]
});
