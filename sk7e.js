const { C, ctx, ui, text, wrap, wrapLines, measure, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, rbc, cellBlob, mouth, tooth, person } = G;

/* ---------- helper ---------- */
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
const K = (p, n) => Math.min(n - 1, Math.floor(p * n * 0.999));
const LP = (p, n) => clamp(p * n - K(p, n), 0, 1); // progres lokal di dalam fase
const NOW = () => performance.now() / 1000;
/* tabung hematokrit: f = fraksi sel merah, h = tinggi plasma relatif */
function tube(x, y, w, h, f, o) {
  o = o || {};
  rr(x, y, w, h, w / 2); ctx.fillStyle = '#0F172A'; ctx.fill();
  const fill = o.fill == null ? 0.9 : o.fill;
  const top = y + h * (1 - fill);
  ctx.save(); rr(x, y, w, h, w / 2); ctx.clip();
  ctx.fillStyle = '#FDE68A'; ctx.fillRect(x, top, w, h * fill);
  ctx.fillStyle = '#B91C3C'; ctx.fillRect(x, y + h - h * fill * f, w, h * fill * f);
  ctx.restore();
  rr(x, y, w, h, w / 2); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2; ctx.stroke();
  if (o.label) text(o.label, x + w / 2, y + h + 22, { size: 14, weight: 700, color: o.lc || C.sub, align: 'center' });
}
/* pembuluh dengan aliran eritrosit */
function vessel(x, y, w, h, n, o) {
  o = o || {}; const tt = NOW();
  rr(x, y, w, h, h / 2); ctx.fillStyle = o.bg || '#2B1218'; ctx.fill();
  ctx.save(); rr(x, y, w, h, h / 2); ctx.clip();
  for (let i = 0; i < n; i++) {
    const px = x + ((i * (w / n) * 1.7 + tt * (o.v || 60) + (i % 3) * 20) % (w + 40)) - 20;
    const py = y + h / 2 + Math.sin(i * 2.3) * (h / 2 - 16);
    rbc(px, py, o.r || 13, { color: '#C2414B' });
  }
  ctx.restore();
  rr(x, y, w, h, h / 2); ctx.strokeStyle = '#7F1D1D'; ctx.lineWidth = 3; ctx.stroke();
}
function kidney(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(10, -50); ctx.bezierCurveTo(-60, -60, -60, 60, 10, 50); ctx.bezierCurveTo(30, 45, 25, 15, 10, 10); ctx.bezierCurveTo(0, 5, 0, -5, 10, -10); ctx.bezierCurveTo(25, -15, 30, -45, 10, -50);
  ctx.fillStyle = col || '#9F1239'; ctx.fill(); ctx.restore();
}
function bone(x, y, w, h, cell, o) {
  /* potongan tulang: korteks + rongga sumsum; cell = selularitas 0..1 */
  o = o || {};
  rr(x, y, w, h, h / 2); ctx.fillStyle = '#E2D9C8'; ctx.fill();
  rr(x + 14, y + 14, w - 28, h - 28, (h - 28) / 2); ctx.fillStyle = o.empty || '#F3E7B3'; ctx.fill();
  ctx.save(); rr(x + 14, y + 14, w - 28, h - 28, (h - 28) / 2); ctx.clip();
  const cols = ['#B91C3C', '#C2414B', '#7C3AED', '#2563EB', '#DB2777'];
  const N = o.n || 120;
  for (let i = 0; i < N; i++) {
    const r1 = (Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = (Math.sin(i * 78.233) * 12543.123) % 1;
    const px = x + 20 + Math.abs(r1) * (w - 40), py = y + 20 + Math.abs(r2) * (h - 40);
    if (i / N < cell) circle(px, py, o.cr || 6, cols[i % cols.length]);
  }
  ctx.restore();
}
function antibody(x, y, s, col, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
  ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 0); ctx.lineTo(-9, -11); ctx.moveTo(0, 0); ctx.lineTo(9, -11); ctx.stroke();
  ctx.restore();
}

defineModule({
  code: 'SK7-E', sk: 7, skName: 'Kelainan darah',
  title: 'Sel darah merah: terlalu banyak, terlalu besar, dan cepat hancur',
  scenes: [
    /* 1 ---------------------------------------------------------- */
    {
      title: 'Eritrositosis: sel darah merah kebanyakan', dur: 22,
      caps: [
        'Eritrositosis = massa eritrosit (sel darah merah) meningkat, jadi Hb dan hematokrit (bagian volume darah yang diisi sel merah) ikut naik. Jenisnya ada tiga: relatif, primer, sekunder.',
        'Relatif: jumlah sel merah sebenarnya tetap, tapi plasma berkurang (dehidrasi, diuretik). Primer: sel punca sumsum abnormal, mutasi JAK2 (polisitemia vera). Sekunder: EPO naik karena hipoksia kronis atau kelainan ginjal.',
        'Gejala: sakit kepala, pusing, gangguan penglihatan, wajah merah (facial plethora), gatal setelah kena air hangat, splenomegali (limpa membesar), hipertensi. Di mulut: mukosa merah keunguan, gingiva membesar dan mudah berdarah.',
        'Tatalaksana: atasi penyebab, flebotomi (darah dikeluarkan) pada polisitemia vera, aspirin dosis rendah, sitoreduktif (obat penekan produksi sel) bila risiko tinggi. Dokter gigi: konsul hematolog sebelum tindakan invasif.'
      ],
      ask: 'Apa beda eritrositosis primer dan sekunder?',
      draw(G, p) {
        const k = K(p, 4), lp = LP(p, 4), tt = NOW();
        if (k === 0) {
          text('Normal', 60, 150, { size: 16, weight: 700, color: C.sub });
          vessel(60, 162, 560, 110, 9);
          text('Eritrositosis', 60, 320, { size: 16, weight: 700, color: C.rose });
          vessel(60, 332, 560, 110, Math.round(lerp(9, 26, seg(lp, 0.1, 0.6))));
          const f = lerp(0.42, 0.62, seg(lp, 0.1, 0.6));
          tube(690, 170, 56, 260, 0.42, { label: 'normal' });
          tube(800, 170, 56, 260, f, { label: 'eritrositosis', lc: C.rose });
          text('plasma', 760, 200, { size: 12, color: '#FDE68A', align: 'center' });
          text('sel merah', 760, 410, { size: 12, color: '#FCA5A5', align: 'center' });
          card(920, 160, 300, 300, 'Definisi', '', { on: true });
          bullets(['Massa eritrosit meningkat', 'Hb dan hematokrit naik', 'Jenis: relatif, primer, sekunder'], 940, 200, 264, { size: 16, lh: 21, gap: 12 });
          alpha(seg(lp, 0.6, 0.8), () => text('tabung makin merah = hematokrit naik', 773, 488, { size: 13, color: C.sub, align: 'center' }));
        }
        if (k === 1) {
          const cols = [['Relatif', 'Plasma berkurang: dehidrasi, diuretik', '#60A5FA'], ['Primer', 'Sel punca abnormal, mutasi JAK2 → polisitemia vera', C.bad], ['Sekunder', 'EPO naik: hipoksia kronis, kelainan ginjal', C.warn]];
          cols.forEach((c, i) => {
            const X = 50 + i * 400, a = seg(lp, i * 0.2, i * 0.2 + 0.2);
            alpha(Math.max(0.2, a), () => {
              panel(X, 130, 380, 406, { fill: C.panel, stroke: c[2] });
              text(c[0], X + 20, 164, { size: 22, weight: 800, color: c[2] });
              wrap(c[1], X + 20, 178, 340, { size: 15, lh: 20 });
            });
          });
          // relatif: plasma menyusut
          const sh = seg(lp, 0.05, 0.5);
          tube(110, 260, 50, 220, lerp(0.42, 0.62, sh), { fill: lerp(0.9, 0.62, sh), label: 'sel tetap, plasma turun' });
          for (let i = 0; i < 4; i++) { const ph = (tt * 0.6 + i / 4) % 1; alpha(sh < 1 ? 1 - ph : 0, () => circle(210 + i * 30, 300 - ph * 50, 6, '#93C5FD')); }
          text('air keluar', 255, 330, { size: 13, color: '#93C5FD', align: 'center' });
          // primer: sumsum dengan sel punca JAK2
          const a2 = seg(lp, 0.25, 0.45);
          alpha(Math.max(0.2, a2), () => {
            ellipse(590, 340, 110, 80, 0, '#F3E7B3', '#E2D9C8', 8);
            cellBlob(560, 340, 30, '#7C3AED', '#4C1D95', { phase: tt });
            pill('JAK2', 560, 382, { align: 'center', size: 12, fill: C.maroon });
            for (let i = 0; i < 9; i++) { const ph = (tt * 0.5 + i / 9) % 1; rbc(lerp(590, 780, ph), 340 + Math.sin(i * 1.7) * 60 * ph, 10); }
            text('produksi tanpa kendali', 650, 470, { size: 14, color: C.rose, align: 'center' });
          });
          // sekunder: ginjal -> EPO -> sumsum
          const a3 = seg(lp, 0.45, 0.65);
          alpha(Math.max(0.2, a3), () => {
            kidney(940, 340, 1.1, '#9F1239');
            text('ginjal', 935, 420, { size: 13, color: C.sub, align: 'center' });
            ellipse(1140, 340, 54, 42, 0, '#F3E7B3', '#E2D9C8', 6);
            text('sumsum', 1140, 410, { size: 13, color: C.sub, align: 'center' });
            for (let i = 0; i < 6; i++) { const ph = (tt * 0.7 + i / 6) % 1; circle(lerp(980, 1090, ph), 330 + Math.sin(ph * 6 + i) * 6, 5, C.warn); }
            pill('EPO ↑', 1035, 290, { align: 'center', size: 12, fill: '#422006', stroke: C.warn, color: '#FDE68A' });
            text('pemicu: hipoksia kronis', 1045, 470, { size: 13, color: C.sub, align: 'center' });
          });
        }
        if (k === 2) {
          const fl = seg(lp, 0.05, 0.4);
          circle(170, 300, 100, mix('#C89A7A', '#D9666E', fl * 0.5));
          ellipse(120, 330, 26, 16, 0, rgba('#DC2626', 0.55 * fl));
          ellipse(220, 330, 26, 16, 0, rgba('#DC2626', 0.55 * fl));
          circle(135, 280, 8, '#1E293B'); circle(205, 280, 8, '#1E293B');
          ctx.beginPath(); ctx.arc(170, 340, 30, 0.2, Math.PI - 0.2); ctx.strokeStyle = '#7F1D1D'; ctx.lineWidth = 4; ctx.stroke();
          text('facial plethora', 170, 440, { size: 15, weight: 700, color: C.rose, align: 'center' });
          text('(wajah merah)', 170, 462, { size: 13, color: C.sub, align: 'center' });
          const pu = seg(lp, 0.3, 0.6);
          const P = mouth(520, 330, 0.78, { mucosa: mix('#7A2E3A', '#6B1F5A', pu), buccal: mix('#7A2E3A', '#6B1F5A', pu), gingiva: mix('#D07C84', '#A33A78', pu), tongue: mix('#C9636E', '#A8457A', pu) });
          // gingiva membesar
          alpha(pu, () => { for (let i = -4; i <= 4; i++) { ellipse(520 + i * 18.7, 330 - 50, 9, 7, 0, '#B14A86'); } });
          alpha(seg(lp, 0.55, 0.7), () => { for (let i = 0; i < 4; i++) { const ph = (tt * 0.8 + i / 4) % 1; circle(470 + i * 30, 290 + ph * 20, 3.5, rgba('#7F1D1D', 1 - ph)); } });
          text('mukosa merah keunguan, gingiva membesar, mudah berdarah', 520, 500, { size: 14, color: C.rose, align: 'center' });
          card(800, 140, 420, 390, 'Gejala', '', { on: true });
          bullets(['Sakit kepala, pusing, gangguan penglihatan', 'Wajah merah (facial plethora)', 'Gatal setelah kena air hangat', 'Splenomegali (limpa membesar), hipertensi', 'Oral: mukosa merah keunguan, gingiva membesar dan mudah berdarah'], 820, 180, 384, { size: 16, lh: 21, gap: 12 });
        }
        if (k === 3) {
          const dr = seg(lp, 0.05, 0.6);
          tube(120, 170, 60, 280, lerp(0.62, 0.45, dr), { label: 'flebotomi' });
          for (let i = 0; i < 5; i++) { const ph = (tt * 0.7 + i / 5) % 1; alpha(dr < 1 ? 1 - ph : 0, () => rbc(220 + ph * 120, 400 + Math.sin(i) * 20, 9)); }
          arrow(200, 420, 350, 420, { color: C.rose, p: 1 });
          text('darah dikeluarkan', 280, 450, { size: 13, color: C.sub, align: 'center' });
          const T = [['Atasi penyebab', 'Mis. hipoksia kronis atau dehidrasi'], ['Flebotomi', 'Pada polisitemia vera'], ['Aspirin dosis rendah', ''], ['Sitoreduktif', 'Bila risiko tinggi']];
          T.forEach((r, i) => alpha(seg(lp, 0.1 + i * 0.1, 0.2 + i * 0.1), () => card(420 + (i % 2) * 300, 150 + Math.floor(i / 2) * 120, 285, 105, r[0], r[1], { bs: 14 })));
          alpha(seg(lp, 0.55, 0.75), () => card(420, 400, 585, 120, 'Di kursi gigi', 'Konsul hematolog sebelum tindakan invasif (gingiva pasien mudah berdarah).', { on: true, col: C.warn, bs: 16 }));
        }
      }
    },
    /* 2 ---------------------------------------------------------- */
    {
      title: 'Makrositosis: vitamin B12 dan folat', dur: 27,
      caps: [
        'Makrositosis = MCV > 100 fL (normal 80–100), eritrositnya lebih besar. Sekitar 60% tanpa anemia. Penyebab: alkohol, defisiensi B12/folat, hemolisis atau perdarahan, hipotiroid, disfungsi hati, mielodisplasia, obat.',
        'Vitamin B12 dan folat dibutuhkan untuk sintesis DNA; B12 juga untuk perkembangan saraf. Kalau bahannya kurang, pembentukan DNA eritrosit terganggu dan eritrositnya jadi besar (anemia makrositik).',
        'B12 kurang karena gastritis atrofik, PPI (obat penekan asam lambung), gastrektomi (lambung diangkat), reseksi ileum (ujung usus halus dipotong), atau anemia pernisiosa: autoantibodi menyerang faktor intrinsik.',
        'Folat kurang karena malnutrisi, alkohol, hamil, hemolisis. Kadar B12: < 100 pg/mL = defisiensi; 100–400 = equivocal (meragukan), lanjut cek asam metilmalonat dan homosistein.',
        'Terapi: suplemen folat; B12 oral 1.000–2.000 µg (harian lalu mingguan), tetap efektif walau tanpa faktor intrinsik. Atasi penyebab dasar. Deteksi dini penting: neuropati (saraf rusak) dan ataksia sering tidak pulih.'
      ],
      ask: 'Berapa kadar B12 yang disebut defisiensi, dan apa yang dicek bila hasilnya equivocal?',
      draw(G, p) {
        const k = K(p, 5), lp = LP(p, 5), tt = NOW();
        if (k === 0) {
          const g = seg(lp, 0.1, 0.5);
          rbc(170, 270, 40); text('normal', 170, 345, { size: 14, color: C.sub, align: 'center' });
          rbc(390, 270, lerp(40, 60, g)); text('makrositik', 390, 355, { size: 14, color: C.rose, align: 'center', weight: 700 });
          // penggaris MCV
          const X0 = 80, X1 = 520, v2x = v => lerp(X0, X1, (v - 60) / 80);
          rr(X0, 410, X1 - X0, 14, 7); ctx.fillStyle = C.border; ctx.fill();
          rr(v2x(80), 410, v2x(100) - v2x(80), 14, 0); ctx.fillStyle = rgba(C.ok, 0.6); ctx.fill();
          rr(v2x(100), 410, X1 - v2x(100), 14, 7); ctx.fillStyle = rgba(C.bad, 0.6); ctx.fill();
          [60, 80, 100, 140].forEach(v => text(String(v), v2x(v), 444, { size: 12, color: C.sub, align: 'center' }));
          const mv = lerp(90, 112, g); circle(v2x(mv), 417, 10, C.text, C.maroon2, 3);
          text('MCV ' + Math.round(mv) + ' fL', v2x(mv), 400, { size: 13, weight: 700, color: C.rose, align: 'center' });
          text('normal 80–100', v2x(90), 470, { size: 12, color: C.ok, align: 'center' });
          text('> 100 = makrositosis', v2x(120), 470, { size: 12, color: C.bad, align: 'center' });
          // donut 60%
          const a = seg(lp, 0.3, 0.6);
          ctx.beginPath(); ctx.arc(680, 260, 70, 0, Math.PI * 2); ctx.strokeStyle = C.border; ctx.lineWidth = 22; ctx.stroke();
          ctx.beginPath(); ctx.arc(680, 260, 70, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.6 * a); ctx.strokeStyle = C.ok; ctx.stroke();
          text('±60%', 680, 268, { size: 24, weight: 800, align: 'center' });
          text('makrositosis tanpa anemia', 680, 370, { size: 14, color: C.sub, align: 'center' });
          const cz = ['Alkohol', 'Defisiensi B12 / folat', 'Hemolisis / perdarahan', 'Hipotiroid', 'Disfungsi hati', 'Mielodisplasia', 'Obat: metotreksat, hidroksiurea, metformin, fenitoin'];
          text('Penyebab', 820, 156, { size: 17, weight: 700, color: C.rose });
          cz.forEach((c, i) => alpha(seg(lp, 0.4 + i * 0.06, 0.48 + i * 0.06), () => { panel(820, 168 + i * 50, 400, 42, { fill: i === 1 ? '#2A1A24' : C.panel, stroke: i === 1 ? C.maroon2 : C.border, r: 10, shadow: false }); wrap(c, 836, 180 + i * 50 - (c.length > 40 ? 6 : 0), 370, { size: 14, lh: 16 }); }));
        }
        if (k === 1) {
          // tangga DNA dirakit
          const supply = lp < 0.5;
          const built = supply ? seg(lp, 0.02, 0.45) : 0.45 + 0.1 * seg(lp, 0.5, 0.9);
          ctx.save(); ctx.translate(120, 150);
          const n = 14;
          for (let i = 0; i < n; i++) {
            const y = i * 24, a = Math.sin(i * 0.6 + tt) * 40;
            circle(80 + a, y, 6, '#60A5FA'); circle(80 - a, y, 6, '#F472B6');
            if (i / n < built) line(80 + a, y, 80 - a, y, '#E2E8F0', 3);
          }
          ctx.restore();
          text('sintesis DNA', 200, 510, { size: 14, color: C.sub, align: 'center' });
          // token B12 dan folat
          for (let i = 0; i < 6; i++) {
            const ph = (tt * 0.5 + i / 6) % 1;
            const on = supply;
            alpha(on ? 1 - ph * 0.6 : 0.15, () => { pill(i % 2 ? 'folat' : 'B12', lerp(520, 300, ph), 170 + i * 50, { align: 'center', size: 12, fill: i % 2 ? '#14532D' : '#1E3A8A', stroke: i % 2 ? C.ok : '#60A5FA' }); });
          }
          if (!supply) { text('✕', 420, 330, { size: 60, weight: 800, color: C.bad, align: 'center', base: 'middle' }); text('B12 / folat kurang', 420, 390, { size: 15, weight: 700, color: C.bad, align: 'center' }); }
          const g = supply ? 0 : seg(lp, 0.55, 0.9);
          rbc(760, 330, lerp(40, 66, g));
          text(supply ? 'eritrosit normal' : 'eritrosit besar (makrositik)', 760, 430, { size: 15, weight: 700, color: supply ? C.sub : C.rose, align: 'center' });
          card(900, 160, 320, 330, 'Peran B12 dan folat', '', { on: true });
          bullets(['Sintesis DNA', 'Perkembangan saraf', 'Kurang → anemia makrositik (MCV > 100 fL)'], 920, 200, 284, { size: 16, lh: 21, gap: 14 });
        }
        if (k === 2) {
          // saluran cerna sederhana
          rr(300, 140, 36, 70, 14); ctx.fillStyle = '#7A4552'; ctx.fill();
          ctx.save(); ctx.translate(330, 250); ctx.rotate(-0.3); ellipse(0, 0, 90, 55, 0, '#9F4A54'); ctx.restore();
          ctx.beginPath(); ctx.moveTo(400, 270); ctx.bezierCurveTo(470, 300, 260, 330, 300, 370); ctx.bezierCurveTo(340, 410, 470, 380, 430, 430); ctx.bezierCurveTo(400, 470, 280, 450, 250, 490);
          ctx.strokeStyle = '#B4536A'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke();
          text('lambung', 200, 250, { size: 14, color: C.sub, align: 'right' });
          text('ileum', 220, 500, { size: 14, color: C.sub, align: 'right' });
          const items = [['Gastritis atrofik', 'lambung', [330, 250]], ['PPI', 'penekan asam lambung', [360, 230]], ['Gastrektomi', 'lambung diangkat', [300, 270]], ['Reseksi ileum', 'ujung usus halus dipotong', [260, 488]], ['Anemia pernisiosa', 'autoantibodi menyerang faktor intrinsik', [330, 250]]];
          const hi = Math.min(4, Math.floor(lp * 5));
          items.forEach((it, i) => {
            const on = i === hi;
            panel(620, 140 + i * 78, 600, 66, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border, r: 10, shadow: false });
            text(it[0], 640, 168 + i * 78, { size: 17, weight: 700, color: on ? C.rose : C.text });
            text(it[1], 640, 192 + i * 78, { size: 13, color: C.sub });
          });
          const P = items[hi][2];
          if (hi === 4) {
            circle(P[0], P[1], 14, '#60A5FA'); text('FI', P[0], P[1] + 5, { size: 12, weight: 800, align: 'center', color: '#0B1120' });
            for (let i = 0; i < 4; i++) { const a = tt * 1.5 + i * Math.PI / 2; antibody(P[0] + Math.cos(a) * 40, P[1] + Math.sin(a) * 40, 1.2, C.warn, a - Math.PI / 2); }
            text('FI = faktor intrinsik', 470, 160, { size: 13, color: '#93C5FD' });
          } else {
            circle(P[0], P[1], 18 + Math.sin(tt * 5) * 3, null, C.bad, 4);
            text('✕', P[0], P[1] + 2, { size: 22, weight: 800, color: C.bad, align: 'center', base: 'middle' });
          }
          // B12 yang tidak tersampaikan
          for (let i = 0; i < 5; i++) { const ph = (tt * 0.4 + i / 5) % 1; alpha(1 - ph, () => pill('B12', 318, 150 + ph * 90, { align: 'center', size: 11, fill: '#1E3A8A', stroke: '#60A5FA' })); }
          text('B12 kurang', 120, 400, { size: 18, weight: 800, color: C.bad });
        }
        if (k === 3) {
          card(50, 140, 400, 390, 'Folat kurang karena', '', { on: true, col: C.ok });
          bullets(['Malnutrisi', 'Alkohol', 'Hamil', 'Hemolisis'], 70, 182, 360, { size: 18, lh: 24, gap: 16, dot: C.ok });
          panel(480, 140, 740, 390, { fill: C.panel });
          text('Kadar vitamin B12 serum', 500, 175, { size: 18, weight: 700, color: C.rose });
          const X0 = 520, X1 = 1180, v2x = v => lerp(X0, X1, v / 600);
          rr(X0, 250, v2x(100) - X0, 30, 0); ctx.fillStyle = rgba(C.bad, 0.7); ctx.fill();
          rr(v2x(100), 250, v2x(400) - v2x(100), 30, 0); ctx.fillStyle = rgba(C.warn, 0.7); ctx.fill();
          rr(v2x(400), 250, X1 - v2x(400), 30, 0); ctx.fillStyle = rgba('#64748B', 0.5); ctx.fill();
          [0, 100, 400, 600].forEach(v => text(String(v), v2x(v), 304, { size: 13, color: C.sub, align: 'center' }));
          text('pg/mL', X1, 236, { size: 12, color: C.sub, align: 'right' });
          const mv = 50 + 450 * (0.5 - 0.5 * Math.cos(lp * Math.PI * 2));
          line(v2x(mv), 240, v2x(mv), 290, C.text, 3); circle(v2x(mv), 240, 7, C.text);
          const zone = mv < 100 ? ['< 100 pg/mL: DEFISIENSI', C.bad, 'Kadar B12 jelas rendah.'] : mv <= 400 ? ['100–400 pg/mL: EQUIVOCAL (meragukan)', C.warn, 'Belum pasti. Lanjut cek asam metilmalonat dan homosistein.'] : ['> 400 pg/mL', C.sub, 'Di atas rentang equivocal; materi tidak menyebut sebagai defisiensi.'];
          text(zone[0], 500, 360, { size: 20, weight: 800, color: zone[1] });
          wrap(zone[2], 500, 376, 700, { size: 16, lh: 22 });
          alpha(seg(lp, 0.2, 0.4), () => { pill('asam metilmalonat', 500, 450, { size: 14, fill: '#422006', stroke: C.warn, color: '#FDE68A' }); pill('homosistein', 690, 450, { size: 14, fill: '#422006', stroke: C.warn, color: '#FDE68A' }); text('= tes lanjutan bila B12 equivocal', 830, 466, { size: 14, color: C.sub }); });
        }
        if (k === 4) {
          const T = [['Folat', 'Suplementasi'], ['B12 oral', '1.000–2.000 µg, harian lalu mingguan'], ['Tanpa faktor intrinsik?', 'B12 oral tetap efektif'], ['Atasi penyebab dasar', 'Mis. alkohol, obat, gangguan lambung/ileum']];
          T.forEach((r, i) => alpha(seg(lp, i * 0.1, i * 0.1 + 0.12), () => card(50 + (i % 2) * 310, 140 + Math.floor(i / 2) * 130, 295, 115, r[0], r[1], { bs: 15 })));
          // saraf
          panel(680, 140, 540, 390, { fill: C.panel2 });
          text('Kenapa harus cepat?', 700, 172, { size: 18, weight: 700, color: C.rose });
          const dmg = seg(lp, 0.3, 0.8);
          ctx.beginPath(); for (let x = 0; x <= 460; x += 6) { const y = 280 + Math.sin(x / 40) * 18; x ? ctx.lineTo(720 + x, y) : ctx.moveTo(720 + x, y); }
          ctx.strokeStyle = mix('#FDE68A', '#64748B', dmg); ctx.lineWidth = 8; ctx.stroke();
          for (let i = 0; i < 6; i++) { const x = 760 + i * 75; alpha(dmg, () => text('✕', x, 280 + Math.sin((x - 720) / 40) * 18 + 6, { size: 18, weight: 800, color: C.bad, align: 'center' })); }
          text('saraf', 720, 320, { size: 13, color: C.sub });
          wrap('Neuropati (kerusakan saraf) dan ataksia (gerak tidak seimbang) akibat kurang B12 sering tidak pulih walau sudah diterapi. Jadi deteksi dini itu kunci.', 700, 360, 500, { size: 16, lh: 22 });
          wrap('Tanda di lidah dan hal yang dihindari di kursi gigi dibahas di scene terakhir.', 700, 470, 500, { size: 13, lh: 18, color: C.sub });
          ui.tip(50 + 310 + 260, 140 + 130 + 20, 'Pada anemia pernisiosa, faktor intrinsik diserang autoantibodi. B12 oral dosis tinggi tetap bisa dipakai.');
        }
      }
    },
    /* 3 ---------------------------------------------------------- */
    {
      title: 'Coba sendiri: sortir penyebab makrositosis', dur: 6, interactive: true,
      caps: 'Seret tiap kartu penyebab ke kotaknya: bikin folat kurang, bikin B12 kurang, atau penyebab makrositosis lain. Kartu yang benar akan menempel, yang salah mental balik.',
      ask: 'Anemia pernisiosa bikin kekurangan B12 atau folat, dan kenapa?',
      init(S) {
        const L = [['Malnutrisi', 0], ['Alkohol', 0], ['Hamil', 0], ['Hemolisis', 0], ['Gastritis atrofik', 1], ['PPI', 1], ['Gastrektomi', 1], ['Reseksi ileum', 1], ['Autoantibodi thd faktor intrinsik', 1], ['Hipotiroid', 2], ['Disfungsi hati', 2], ['Mielodisplasia', 2], ['Metotreksat, hidroksiurea', 2], ['Metformin, fenitoin', 2]];
        // acak urutan secara deterministik
        const order = [5, 0, 9, 12, 3, 7, 1, 10, 4, 13, 8, 2, 11, 6];
        S.cards = order.map((oi, j) => { const it = L[oi]; const hx = 50 + (j % 5) * 238, hy = 132 + Math.floor(j / 5) * 52; return { id: oi, label: it[0], bin: it[1], x: hx, y: hy, w: 226, h: 42, hx, hy, locked: false, slot: -1 }; });
        S.msg = 'Mulai seret kartu ke kotak di bawah.'; S.msgCol = C.sub; S.cnt = [0, 0, 0];
      },
      draw(G, p, t, S) {
        if (!S.cards) this.init(S);
        const B = [['Folat kurang', C.ok, '#052E1B'], ['B12 kurang', '#60A5FA', '#0B1E3F'], ['Makrositosis karena penyebab lain', C.warn, '#2A1A05']];
        const BX = i => 50 + i * 400, BY = 300, BW = 380, BH = 236;
        B.forEach((b, i) => {
          panel(BX(i), BY, BW, BH, { fill: b[2], stroke: b[1], lw: 2 });
          text(b[0], BX(i) + 16, BY + 28, { size: 16, weight: 800, color: b[1] });
        });
        const rel = ui.drag(S.cards);
        if (rel) {
          let bi = -1; const cx = rel.x + rel.w / 2, cy = rel.y + rel.h / 2;
          B.forEach((b, i) => { if (cx > BX(i) && cx < BX(i) + BW && cy > BY && cy < BY + BH) bi = i; });
          if (bi < 0) { rel.x = rel.hx; rel.y = rel.hy; }
          else if (bi === rel.bin) {
            rel.locked = true; rel.slot = S.cnt[bi]++;
            S.msg = 'Benar: ' + rel.label + ' → ' + B[bi][0] + '.'; S.msgCol = C.ok;
            if (rel.id === 8) S.msg = 'Benar: autoantibodi menyerang faktor intrinsik → B12 kurang (anemia pernisiosa).';
            if (rel.id === 1 || rel.id === 3) S.msg = 'Benar. ' + rel.label + ' juga tercantum langsung sebagai penyebab makrositosis.';
          } else {
            const accept2 = (rel.id === 1 || rel.id === 3) && bi === 2;
            if (accept2) { rel.locked = true; rel.bin = 2; rel.slot = S.cnt[2]++; S.msg = 'Boleh juga: ' + rel.label + ' memang ada di daftar penyebab makrositosis. Tapi ia juga bikin folat kurang.'; S.msgCol = C.warn; }
            else { S.msg = rel.label + ' bukan ke "' + B[bi][0] + '". Coba lagi.'; S.msgCol = C.bad; rel.x = rel.hx; rel.y = rel.hy; }
          }
        }
        S.cards.forEach(c => {
          if (c.locked) { const col2 = c.slot % 2, row = Math.floor(c.slot / 2); c.w = 176; c.h = 30; c.x = BX(c.bin) + 12 + col2 * 182; c.y = BY + 42 + row * 36; }
        });
        S.cards.forEach(c => {
          const lockCol = c.locked ? B[c.bin][1] : C.maroon2;
          rr(c.x, c.y, c.w, c.h, 8); ctx.fillStyle = c.dragging ? '#3B1A2A' : c.locked ? rgba(lockCol, 0.18) : C.panel; ctx.fill();
          ctx.strokeStyle = c.locked ? lockCol : c.dragging ? C.rose : C.border; ctx.lineWidth = c.locked ? 1.5 : 1; ctx.stroke();
          const fs = c.locked ? 12 : 14;
          const ls = wrapLines(c.label, c.w - 14, fs, 600);
          ls.forEach((l, i) => text(l, c.x + c.w / 2, c.y + c.h / 2 + (i - (ls.length - 1) / 2) * (fs + 2) + 1, { size: fs, weight: 600, align: 'center', base: 'middle' }));
        });
        const done = S.cards.filter(c => c.locked).length;
        text(S.msg, 50, 290, { size: 14, weight: 700, color: S.msgCol });
        text(done + ' / ' + S.cards.length + ' tersortir', 1230, 290, { size: 14, weight: 700, color: C.rose, align: 'right' });
        if (ui.button('resetsort', 1100, 82, 120, 32, 'Ulang', { size: 13 })) { this.init(S); }
        if (done === S.cards.length) { panel(380, 236, 520, 40, { fill: '#052E1B', stroke: C.ok, r: 10 }); text('Semua tersortir. B12 = masalah lambung/ileum.', 640, 262, { size: 15, weight: 700, color: C.ok, align: 'center' }); }
      }
    },
    /* 4 ---------------------------------------------------------- */
    {
      title: 'Thalassemia: gen globin hilang, wajah ikut berubah', dur: 28,
      caps: [
        'Thalassemia = kelainan genetik rantai globin (protein penyusun Hb). Alfa: gennya di kromosom 16, total 4 gen. Hilang 3 gen → HbH. Hilang 4 gen → hydrops fetalis (fatal).',
        'Beta: gennya di kromosom 11, tingkatnya minor (ringan), intermedia (sedang), mayor (berat). Yang berat: anemia berat, pucat, ikterus (kuning), hepatosplenomegali (hati dan limpa membesar), urine gelap.',
        'Wajah dan rahang berubah: chipmunk facies (wajah seperti tupai, pipi dan maksila menggembung), maksila protrusi (maju), palatum tinggi, skeletal kelas II, mandibula pendek.',
        'Gigi dan rahang: akar pendek runcing, taurodontisme (ruang pulpa memanjang, akar pendek), lamina dura tipis, korteks mandibula tipis. Risiko karies, Streptococcus mutans, dan Candida naik.',
        'Terapi: transfusi rutin ditambah kelasi besi (obat pengikat besi: deferoxamine, deferasirox, deferiprone), splenektomi (limpa diangkat) bila perlu. HSCT (transplantasi sel punca) satu-satunya terapi kuratif.'
      ],
      ask: 'Pada thalassemia alfa, berapa gen yang hilang pada HbH dan pada hydrops fetalis?',
      draw(G, p) {
        const k = K(p, 5), lp = LP(p, 5), tt = NOW();
        if (k === 0) {
          const del = Math.min(4, Math.floor(seg(lp, 0.05, 0.85) * 5));
          text('Kromosom 16 (sepasang)', 80, 160, { size: 16, weight: 700, color: C.rose });
          [0, 1].forEach(c => {
            const y = 210 + c * 90;
            rr(80, y, 520, 30, 15); ctx.fillStyle = '#475569'; ctx.fill();
            [0, 1].forEach(g => {
              const idx = c * 2 + g; const gone = idx < del;
              const gx = 300 + g * 90;
              rr(gx, y - 6, 70, 42, 8); ctx.fillStyle = gone ? '#1E293B' : '#2563EB'; ctx.fill();
              ctx.strokeStyle = gone ? C.bad : '#93C5FD'; ctx.lineWidth = 2; ctx.stroke();
              text(gone ? '✕' : 'α', gx + 35, y + 22, { size: 20, weight: 800, color: gone ? C.bad : C.text, align: 'center' });
            });
          });
          text('Gen alfa yang hilang: ' + del + ' dari 4', 80, 400, { size: 20, weight: 800 });
          const res = del === 3 ? ['HbH', C.warn] : del === 4 ? ['Hydrops fetalis (fatal)', C.bad] : del === 0 ? ['4 gen utuh', C.ok] : ['(1–2 gen tidak dibahas di materi)', C.sub];
          text(res[0], 80, 440, { size: 22, weight: 800, color: res[1] });
          card(680, 150, 540, 170, 'Thalassemia alfa', 'Gen di kromosom 16, ada 4 gen alfa. Hilang 3 gen → HbH. Hilang 4 gen → hydrops fetalis, fatal.', { on: true, ts: 18, bs: 16 });
          card(680, 340, 540, 150, 'Apa itu globin?', 'Rantai protein penyusun hemoglobin. Thalassemia = kelainan genetik pada rantai ini.', { bs: 16 });
        }
        if (k === 1) {
          text('Kromosom 11: gen beta', 80, 160, { size: 16, weight: 700, color: C.rose });
          rr(80, 180, 520, 30, 15); ctx.fillStyle = '#475569'; ctx.fill();
          rr(320, 174, 70, 42, 8); ctx.fillStyle = '#7C3AED'; ctx.fill(); text('β', 355, 202, { size: 20, weight: 800, align: 'center' });
          const L = [['Minor', 'ringan', C.ok], ['Intermedia', 'sedang', C.warn], ['Mayor', 'berat', C.bad]];
          const sel = Math.min(2, Math.floor(seg(lp, 0.05, 0.6) * 3));
          L.forEach((l, i) => { const on = i === sel; panel(80 + i * 176, 250, 164, 74, { fill: on ? rgba(l[2], 0.2) : C.panel, stroke: on ? l[2] : C.border, shadow: false }); text(l[0], 162 + i * 176, 282, { size: 17, weight: 800, color: l[2], align: 'center' }); text(l[1], 162 + i * 176, 306, { size: 13, color: C.sub, align: 'center' }); });
          // tubuh
          const sev = seg(lp, 0.4, 0.8);
          const bx = 860, by = 330;
          circle(bx, by - 120, 44, mix('#C89A7A', '#D9C27A', sev));
          rr(bx - 70, by - 70, 140, 200, 40); ctx.fillStyle = mix('#C89A7A', '#D9C27A', sev * 0.8); ctx.fill();
          ellipse(bx - 25, by - 10, 30 + 10 * sev, 22 + 6 * sev, 0, '#7F1D1D');
          ellipse(bx + 28, by - 6, 22 + 10 * sev, 16 + 6 * sev, 0, '#6D28D9');
          text('hati', bx - 25, by - 5, { size: 11, align: 'center' }); text('limpa', bx + 28, by - 2, { size: 11, align: 'center' });
          rr(bx - 20, by + 150, 40, 50, 8); ctx.fillStyle = mix('#FDE68A', '#78350F', sev); ctx.fill(); text('urine', bx, by + 216, { size: 12, color: C.sub, align: 'center' });
          const S2 = ['Anemia berat, pucat', 'Ikterus (kulit dan mata kuning)', 'Hepatosplenomegali', 'Urine gelap'];
          text('Thalassemia berat', 980, 170, { size: 17, weight: 700, color: C.bad });
          S2.forEach((s, i) => alpha(seg(lp, 0.45 + i * 0.1, 0.55 + i * 0.1), () => { circle(990, 202 + i * 44, 4, C.bad); wrap(s, 1004, 192 + i * 44, 220, { size: 15, lh: 18 }); }));
          alpha(seg(lp, 0.1, 0.3), () => wrap('Makin berat tingkatnya, makin berat anemianya.', 80, 350, 520, { size: 15, color: C.sub }));
        }
        if (k === 2) {
          // profil wajah: normal vs thalassemia
          const e = seg(lp, 0.15, 0.7);
          const face = (cx, ex, lab, col) => {
            ctx.save(); ctx.translate(cx, 330);
            ctx.beginPath();
            ctx.moveTo(-60, -170); ctx.bezierCurveTo(40, -190, 90, -130, 80, -70);
            ctx.lineTo(92 + 6 * ex, -40); ctx.lineTo(80, -24);
            ctx.bezierCurveTo(98 + 30 * ex, -10, 104 + 34 * ex, 10, 96 + 30 * ex, 30); // maksila
            ctx.lineTo(90 + 26 * ex, 46);
            ctx.bezierCurveTo(96 - 4 * ex, 60, 92 - 14 * ex, 80, 70 - 18 * ex, 110); // mandibula
            ctx.bezierCurveTo(40 - 10 * ex, 130, -20, 120, -60, 80);
            ctx.lineTo(-90, -60); ctx.closePath();
            ctx.fillStyle = '#C89A7A'; ctx.fill(); ctx.strokeStyle = '#7C5A45'; ctx.lineWidth = 2; ctx.stroke();
            // rongga sumsum maksila
            ellipse(50 + 10 * ex, 0, 26 + 20 * ex, 18 + 10 * ex, 0, rgba('#B91C3C', 0.25 + 0.5 * ex));
            for (let i = 0; i < Math.round(4 + 14 * ex); i++) circle(40 + 10 * ex + Math.cos(i * 2.3) * (14 + 16 * ex), Math.sin(i * 1.7) * (10 + 8 * ex), 3, '#DC2626');
            circle(40, -80, 6, '#1E293B');
            ctx.restore();
            text(lab, cx, 500, { size: 16, weight: 700, color: col, align: 'center' });
          };
          face(180, 0, 'Normal', C.sub);
          face(470, e, 'Thalassemia berat', C.rose);
          alpha(e, () => { arrow(620, 330, 580, 330, { color: C.warn }); text('maksila protrusi', 630, 333, { size: 13, color: C.warn }); });
          card(800, 150, 420, 370, 'Kraniofasial', '', { on: true });
          bullets(['Chipmunk facies', 'Maksila protrusi (maju)', 'Palatum tinggi', 'Skeletal kelas II', 'Mandibula pendek'], 820, 192, 384, { size: 18, lh: 23, gap: 14 });
          ui.tip(520, 330, 'Sketsa profil wajah: pada thalassemia berat maksila tampak lebih maju dibanding wajah normal.');
        }
        if (k === 3) {
          panel(50, 140, 700, 390, { fill: '#0F172A' });
          text('Gambaran radiografi (sketsa)', 70, 170, { size: 15, weight: 700, color: C.sub });
          const tg = seg(lp, 0.1, 0.6);
          const drawT = (x, rootL, pulpL, lab) => {
            ctx.save(); ctx.translate(x, 260);
            ctx.beginPath(); ctx.moveTo(-36, -50); ctx.lineTo(36, -50); ctx.lineTo(34, 30); ctx.lineTo(16, 30 + rootL); ctx.lineTo(4, 30 + rootL * 0.6); ctx.lineTo(-4, 30 + rootL * 0.6); ctx.lineTo(-16, 30 + rootL); ctx.lineTo(-34, 30); ctx.closePath();
            ctx.fillStyle = '#E5E7EB'; ctx.fill();
            rr(-12, -30, 24, 40 + pulpL, 8); ctx.fillStyle = '#475569'; ctx.fill();
            // lamina dura
            ctx.beginPath(); ctx.moveTo(-40, 28); ctx.lineTo(-22, 34 + rootL); ctx.moveTo(40, 28); ctx.lineTo(22, 34 + rootL); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = lab === 'normal' ? 4 : 1.2; ctx.stroke();
            ctx.restore();
            text(lab, x, 450, { size: 14, weight: 700, color: lab === 'normal' ? C.sub : C.rose, align: 'center' });
          };
          drawT(170, 120, 40, 'normal');
          drawT(400, lerp(120, 50, tg), 40, 'akar pendek runcing');
          drawT(620, lerp(120, 60, tg), lerp(40, 100, tg), 'taurodontisme');
          text('garis putih = lamina dura (tipis pada thalassemia)', 400, 500, { size: 13, color: C.sub, align: 'center' });
          card(780, 140, 440, 230, 'Gigi dan rahang', '', { on: true });
          bullets(['Akar pendek runcing', 'Taurodontisme', 'Lamina dura tipis', 'Korteks mandibula tipis'], 800, 180, 400, { size: 16, lh: 21, gap: 10 });
          alpha(seg(lp, 0.5, 0.7), () => card(780, 386, 440, 144, 'Risiko naik', 'Karies, Streptococcus mutans, dan Candida.', { col: C.warn, bs: 16 }));
        }
        if (k === 4) {
          // kantong transfusi
          rr(90, 160, 90, 130, 18); ctx.fillStyle = '#B91C3C'; ctx.fill(); text('darah', 135, 230, { size: 14, weight: 700, align: 'center' });
          line(135, 290, 135, 340, '#94A3B8', 3); line(135, 340, 260, 340, '#94A3B8', 3);
          for (let i = 0; i < 5; i++) { const ph = (tt * 0.5 + i / 5) % 1; circle(lerp(135, 260, ph), 340, 5, '#DC2626'); }
          person(320, 410, 1.6, { color: '#64748B' });
          // besi + kelator
          for (let i = 0; i < 10; i++) {
            const x = 290 + (i % 5) * 16, y = 360 + Math.floor(i / 5) * 18;
            const grab = seg(lp, 0.3 + i * 0.04, 0.4 + i * 0.04);
            circle(lerp(x, 470, grab), lerp(y, 260, grab), 5, '#F59E0B');
          }
          circle(480, 260, 26, rgba('#22D3EE', 0.25), '#22D3EE', 2);
          text('kelasi besi', 480, 310, { size: 13, weight: 700, color: '#67E8F9', align: 'center' });
          text('● besi', 270, 470, { size: 13, color: '#F59E0B' });
          const T = [['Transfusi rutin + kelasi besi', 'Deferoxamine, deferasirox, deferiprone'], ['Splenektomi', 'Bila perlu (limpa diangkat)'], ['HSCT', 'Transplantasi sel punca: satu-satunya kuratif']];
          T.forEach((r, i) => alpha(seg(lp, 0.1 + i * 0.15, 0.25 + i * 0.15), () => card(600, 150 + i * 128, 620, 112, r[0], r[1], { on: i === 2, col: i === 2 ? C.ok : C.rose, ts: 18, bs: 16 })));
        }
      }
    },
    /* 5 ---------------------------------------------------------- */
    {
      title: 'Coba sendiri: sel sabit menyumbat pembuluh', dur: 6, interactive: true,
      caps: 'Turunkan oksigen atau nyalakan pencetus (infeksi, dehidrasi, kelebihan besi): HbS berpolimer, sel jadi sabit kaku dan menyumbat pembuluh kecil → iskemia. Naikkan HbF (hidroksiurea) dan beri hidrasi/oksigen untuk melawannya.',
      ask: 'Sebutkan pencetus krisis sel sabit dan obat yang dipakai untuk menaikkan HbF.',
      init(S) {
        ui.set('o2', 8); ui.set('hbf', 1); S.inf = false; S.deh = false; S.fe = false;
        S.cells = []; for (let i = 0; i < 26; i++) S.cells.push({ x: 430 + i * 32, y: Math.sin(i * 2.1), sick: false, stuck: false });
        S.lastT = performance.now(); S.isc = 0;
      },
      draw(G, p, t, S) {
        if (!S.cells) this.init(S);
        const now = performance.now(); const dt = Math.min(0.05, (now - S.lastT) / 1000); S.lastT = now;
        panel(40, 126, 340, 412, { fill: C.panel });
        const o2 = ui.slider('o2', 64, 136, 292, 0, 10, 8, { step: 1, label: 'Oksigenasi', fmt: v => v <= 3 ? 'hipoksia' : v <= 6 ? 'sedang' : 'baik' });
        const hbf = ui.slider('hbf', 64, 192, 292, 0, 10, 1, { step: 1, label: 'Kadar HbF (naik dengan hidroksiurea)', fmt: v => v >= 6 ? 'tinggi' : v >= 3 ? 'sedang' : 'rendah' });
        if (ui.button('inf', 64, 254, 292, 36, 'Infeksi virus/bakteri: ' + (S.inf ? 'ADA' : 'tidak'), { active: S.inf, size: 13 })) S.inf = !S.inf;
        if (ui.button('deh', 64, 298, 292, 36, 'Dehidrasi: ' + (S.deh ? 'YA (beri hidrasi!)' : 'terhidrasi'), { active: S.deh, size: 13 })) S.deh = !S.deh;
        if (ui.button('fe', 64, 342, 292, 36, 'Kelebihan besi: ' + (S.fe ? 'ADA' : 'tidak'), { active: S.fe, size: 13 })) S.fe = !S.fe;
        if (ui.button('tx', 64, 392, 292, 40, 'Terapi: hidrasi + oksigen + hidroksiurea', { size: 13, fill: '#052E1B', stroke: C.ok })) { S.deh = false; ui.set('o2', 10); ui.set('hbf', 8); }
        if (ui.button('cr', 64, 440, 292, 40, 'Picu krisis (hipoksia + infeksi + dehidrasi)', { size: 13, fill: '#3B0D0D', stroke: C.bad })) { S.deh = true; S.inf = true; ui.set('o2', 2); ui.set('hbf', 1); }
        text('Terapi panas, hindari dingin', 210, 512, { size: 12, color: C.sub, align: 'center' });
        // tingkat sickling
        let risk = (10 - o2) / 10 * 0.8 + (S.inf ? 0.25 : 0) + (S.deh ? 0.25 : 0) + (S.fe ? 0.15 : 0) - hbf / 10 * 0.6;
        const f = clamp(risk, 0, 1);
        S.f = lerp(S.f || 0, f, 0.05);
        // langkah 1-5
        const steps = ['Mutasi β-globin', 'HbS polimerisasi', 'Sel sabit', 'Vaso-oklusi', 'Iskemia'];
        const stuckN = S.cells.filter(c => c.stuck).length;
        const lv = [1, S.f > 0.15, S.f > 0.3, stuckN >= 2, S.isc > 0.4];
        steps.forEach((s, i) => { const on = lv[i]; const X = 400 + i * 166; panel(X, 132, 156, 44, { fill: on ? '#3B0D1A' : C.panel2, stroke: on ? C.maroon2 : C.border, r: 10, shadow: false }); text(s, X + 78, 159, { size: 13, weight: 700, color: on ? C.rose : C.dim, align: 'center' }); });
        text('Glutamat → valin di posisi 6', 478, 194, { size: 11, color: C.sub, align: 'center' });
        // pembuluh: lebar → kapiler
        const Y = 330, X0 = 400, XN = 960, X1 = 1232;
        const halfAt = x => x < XN ? 62 : x < XN + 40 ? lerp(62, 20, (x - XN) / 40) : 20;
        ctx.beginPath(); ctx.moveTo(X0, Y - 62); ctx.lineTo(XN, Y - 62); ctx.lineTo(XN + 40, Y - 20); ctx.lineTo(X1, Y - 20); ctx.lineTo(X1, Y + 20); ctx.lineTo(XN + 40, Y + 20); ctx.lineTo(XN, Y + 62); ctx.lineTo(X0, Y + 62); ctx.closePath();
        ctx.fillStyle = '#2B1218'; ctx.fill(); ctx.strokeStyle = '#7F1D1D'; ctx.lineWidth = 3; ctx.stroke();
        text('pembuluh kecil', 1100, Y - 30, { size: 12, color: C.sub, align: 'center' });
        // simulasi
        const cs = S.cells.slice().sort((a, b) => b.x - a.x);
        let limit = Infinity;
        cs.forEach(c => {
          if (c.stuck) { if (S.f < 0.25 && Math.random() < 0.02) c.stuck = false; limit = c.x - 24; return; }
          let nx = c.x + 90 * dt; if (nx > limit) nx = limit; c.x = Math.max(c.x, Math.min(nx, c.x + 90 * dt));
          if (c.x > limit) c.x = limit;
          if (c.sick && c.x > XN + 70 && c.x < XN + 110 && S.f > 0.35 && Math.random() < S.f * 0.08) c.stuck = true;
          limit = c.x - 24;
          if (c.x > X1 + 20) { c.x = X0 - 20; c.sick = Math.random() < S.f; c.y = Math.random() * 2 - 1; }
        });
        if (S.cells.every(c => !c.stuck) === false && S.cells.filter(c => c.x < X0 - 10).length > 0) {}
        ctx.save(); ctx.beginPath(); ctx.rect(X0, Y - 70, X1 - X0, 140); ctx.clip();
        S.cells.forEach(c => { const h = halfAt(c.x) - 16; rbc(c.x, Y + c.y * Math.max(0, h), 14, { sickle: c.sick, color: c.sick ? '#9F1239' : '#C2414B' }); });
        ctx.restore();
        // jaringan di bawah kapiler
        const target = clamp((stuckN - 1) / 4, 0, 1); S.isc = lerp(S.isc, target, 0.03);
        rr(XN + 40, Y + 40, X1 - XN - 48, 110, 12); ctx.fillStyle = mix('#E8A1A1', '#3F1D3A', S.isc); ctx.fill();
        text(S.isc > 0.4 ? 'ISKEMIA: nyeri, nekrosis' : 'jaringan mendapat O₂', (XN + X1) / 2 + 20, Y + 100, { size: 14, weight: 800, color: S.isc > 0.4 ? '#FECACA' : '#7F1D1D', align: 'center' });
        // inset sel
        panel(400, 420, 540, 116, { fill: C.panel2, shadow: false });
        rbc(470, 478, 34, { alpha: 1 - S.f }); rbc(470, 478, 34, { sickle: true, alpha: S.f, color: '#9F1239' });
        for (let i = 0; i < Math.round(S.f * 6); i++) line(448, 462 + i * 6, 486, 462 + i * 6, rgba('#FDE68A', 0.8), 1.5);
        text('Sel sabit: ' + Math.round(S.f * 100) + '%', 530, 452, { size: 16, weight: 800, color: S.f > 0.5 ? C.bad : S.f > 0.2 ? C.warn : C.ok });
        wrap(S.f > 0.3 ? 'HbS berpolimer saat deoksigenasi atau pH turun → eritrosit kaku, sabit. Sumbatan + hemolisis kronik.' : 'HbF tinggi dan oksigenasi baik → gejala lebih ringan, sel tetap bulat.', 530, 464, 396, { size: 13, lh: 17, color: C.sub });
        if (stuckN >= 2) { pill('Akibat iskemia: nyeri, nekrosis organ, acute chest syndrome', 1096, 500, { align: 'center', size: 11, fill: '#3B0D0D', stroke: C.bad }); }
      }
    },
    /* 6 ---------------------------------------------------------- */
    {
      title: 'Hemolitik lain: membran rapuh dan PNH', dur: 26,
      caps: [
        'Hemolitik = eritrosit hancur lebih cepat. Defek membran: vertikal (ankyrin, band 3, protein 4.2) → sel bulat, sferositosis herediter. Horizontal (spektrin) → sel oval, eliptositosis. Transporter PIEZO1 → stomatositosis.',
        'Terapi defek membran: asam folat 1–2 mg/hari, transfusi, splenektomi (limpa diangkat) pada usia > 6 tahun dan setelah vaksin. Splenektomi jangan dilakukan pada stomatositosis.',
        'PNH: mutasi somatik (didapat, bukan diturunkan) gen PIGA membuat pelindung CD55 dan CD59 hilang. Komplemen (protein imun) bebas merusak eritrosit → hemolisis intravaskular (di dalam pembuluh) dan trombosis.',
        'Jenis PNH: klasik, sekunder (menyertai anemia aplastik/MDS), subklinis. Kunci terapinya obat anti-komplemen: eculizumab, ravulizumab (blok C5), pegcetacoplan, iptacopan; plus HSCT. G6PD sudah dibahas di SK7-A.'
      ],
      ask: 'Pada PNH, protein pelindung apa yang hilang, dan karena mutasi gen apa?',
      draw(G, p) {
        const k = K(p, 4), lp = LP(p, 4), tt = NOW();
        if (k === 0) {
          const D = [['Normal', '', 0, C.sub], ['Vertikal', 'ankyrin, band 3, protein 4.2', 1, '#60A5FA'], ['Horizontal', 'spektrin', 2, C.warn], ['Transporter', 'PIEZO1', 3, '#A78BFA']];
          const res = ['bikonkaf', 'sferositosis herediter (sel bulat)', 'eliptositosis (sel oval)', 'stomatositosis'];
          D.forEach((d, i) => {
            const X = 60 + i * 295, a = i === 0 ? 1 : seg(lp, 0.1 + (i - 1) * 0.2, 0.3 + (i - 1) * 0.2);
            alpha(Math.max(0.25, a), () => {
              panel(X, 140, 275, 390, { fill: C.panel, stroke: d[3] });
              text(d[0], X + 18, 172, { size: 19, weight: 800, color: d[3] });
              if (d[1]) wrap(d[1], X + 18, 184, 240, { size: 13, lh: 17, color: C.sub });
              // kisi membran
              const gx = X + 40, gy = 230;
              for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
                const brokeH = d[2] === 2 && a > 0.5 && (r + c) % 2 === 0;
                if (c < 3) line(gx + c * 60, gy + r * 26, gx + (c + 1) * 60, gy + r * 26, brokeH ? rgba(C.bad, 0.3) : '#FDE68A', 3, brokeH ? [4, 6] : null);
                const brokeV = d[2] === 1 && a > 0.5 && c % 2 === 0;
                if (r < 2) line(gx + c * 60, gy + r * 26, gx + c * 60, gy + (r + 1) * 26, brokeV ? rgba(C.bad, 0.3) : '#93C5FD', 3, brokeV ? [4, 6] : null);
                circle(gx + c * 60, gy + r * 26, 4, d[2] === 3 && a > 0.5 && c === 1 && r === 1 ? C.bad : '#E2E8F0');
              }
              // sel
              const cx = X + 137, cy = 410, m = a;
              if (d[2] === 0) rbc(cx, cy, 52);
              if (d[2] === 1) { circle(cx, cy, lerp(52, 40, m), '#B91C3C'); }
              if (d[2] === 2) { ellipse(cx, cy, lerp(52, 66, m), lerp(52, 34, m), 0, '#C2414B'); }
              if (d[2] === 3) { rbc(cx, cy, 52); ellipse(cx, cy, 30 * m + 2, 7 * m + 1, 0, '#7F1D1D'); }
              wrap(res[i], X + 18, 478, 240, { size: 14, lh: 18, color: i ? C.rose : C.sub, weight: 700 });
            });
          });
        }
        if (k === 1) {
          const T = [['Asam folat', '1–2 mg/hari'], ['Transfusi', ''], ['Splenektomi', 'Usia > 6 tahun, setelah vaksin']];
          T.forEach((r, i) => alpha(seg(lp, i * 0.15, i * 0.15 + 0.15), () => card(60 + i * 300, 150, 280, 130, r[0], r[1], { ts: 19, bs: 16 })));
          // limpa
          const a = seg(lp, 0.45, 0.7);
          ellipse(240, 420, 120, 70, -0.2, '#6D28D9');
          alpha(a, () => { line(110, 330, 370, 510, C.bad, 5); line(370, 330, 110, 510, C.bad, 5); });
          text('limpa', 240, 426, { size: 16, weight: 700, align: 'center' });
          panel(560, 320, 660, 200, { fill: '#3B0D0D', stroke: C.bad });
          text('Jangan splenektomi pada stomatositosis', 584, 358, { size: 20, weight: 800, color: C.bad });
          wrap('Splenektomi pada usia > 6 tahun, setelah vaksinasi. Stomatositosis (defek transporter PIEZO1) dikecualikan.', 584, 378, 612, { size: 16, lh: 22 });
          ui.tip(240, 420, 'Splenektomi = operasi pengangkatan limpa.');
        }
        if (k === 2 || k === 3) {
          // vaskular: dua sel, normal dengan perisai vs PNH
          const Y = 300;
          rr(50, Y - 130, 700, 260, 30); ctx.fillStyle = '#2B1218'; ctx.fill();
          text('di dalam pembuluh darah', 70, Y - 104, { size: 13, color: C.sub });
          const drawCell = (cx, shield, lys) => {
            if (lys < 1) rbc(cx, Y, 62, { alpha: 1 - lys * 0.6 });
            if (shield) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const sx = cx + Math.cos(a) * 72, sy = Y + Math.sin(a) * 72; ctx.save(); ctx.translate(sx, sy); ctx.rotate(a); rr(-4, -10, 8, 20, 3); ctx.fillStyle = i % 2 ? '#34D399' : '#22D3EE'; ctx.fill(); ctx.restore(); }
            for (let i = 0; i < 7; i++) {
              const a = i / 7 * Math.PI * 2 + tt * 0.6, ph = (tt * 0.8 + i / 7) % 1;
              const rIn = shield ? 84 + 10 * Math.abs(Math.sin(ph * Math.PI)) : lerp(120, 66, Math.min(1, ph * 1.6));
              const cxp = cx + Math.cos(a) * rIn, cyp = Y + Math.sin(a) * rIn;
              ctx.save(); ctx.translate(cxp, cyp); ctx.rotate(a + Math.PI); ctx.beginPath(); ctx.arc(0, 0, 9, 0.5, Math.PI * 2 - 0.5); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = '#F59E0B'; ctx.fill(); ctx.restore();
              if (!shield && ph > 0.55) circle(cx + Math.cos(a) * 58, Y + Math.sin(a) * 58, 6, '#0B1120');
            }
            if (!shield) for (let i = 0; i < 10; i++) { const ph = (tt * 0.5 + i / 10) % 1; circle(cx + Math.cos(i) * (60 + ph * 70), Y + Math.sin(i) * (60 + ph * 50), 4 * (1 - ph), rgba('#DC2626', 1 - ph)); }
          };
          drawCell(220, true, 0);
          const lys = k === 2 ? seg(lp, 0.3, 0.9) * 0.6 : 0.6;
          drawCell(560, false, lys);
          text('Normal: CD55/CD59 menahan komplemen', 220, Y + 150, { size: 13, weight: 700, color: C.ok, align: 'center' });
          text('PNH: tanpa perisai → hemolisis', 560, Y + 150, { size: 13, weight: 700, color: C.bad, align: 'center' });
          pill('● komplemen', 600, Y - 124, { size: 12, fill: '#422006', stroke: '#F59E0B', color: '#FDE68A' });
          pill('▮ CD55 / CD59', 70, Y + 166, { size: 12, fill: '#052E1B', stroke: C.ok });
          if (k === 2) {
            card(780, 140, 440, 220, 'PNH', 'Mutasi somatik PIGA → CD55 dan CD59 hilang. Komplemen merusak eritrosit → hemolisis intravaskular, dan trombosis.', { on: true, ts: 20, bs: 16 });
            alpha(seg(lp, 0.5, 0.7), () => {
              panel(780, 378, 440, 150, { fill: C.panel2 });
              text('Trombosis', 800, 408, { size: 17, weight: 700, color: C.bad });
              for (let i = 0; i < 9; i++) circle(840 + (i % 3) * 14 + Math.sin(i) * 3, 440 + Math.floor(i / 3) * 14, 8, '#7F1D1D');
              wrap('Bekuan darah dapat terbentuk di pembuluh.', 900, 432, 300, { size: 15, lh: 20 });
            });
          } else {
            // anti-komplemen
            const b = seg(lp, 0.1, 0.4);
            circle(1000, 200, 24, '#F59E0B'); text('C5', 1000, 206, { size: 15, weight: 800, align: 'center', color: '#0B1120' });
            antibody(lerp(1150, 1032, b), 200, 2.2, '#22D3EE', -Math.PI / 2);
            alpha(b, () => text('diblok', 1000, 250, { size: 14, weight: 700, color: '#67E8F9', align: 'center' }));
            text('Obat anti-komplemen', 790, 168, { size: 16, weight: 700, color: C.rose });
            bullets(['Eculizumab, ravulizumab (C5)', 'Pegcetacoplan, iptacopan', 'HSCT'], 790, 280, 430, { size: 15, lh: 19, gap: 8 });
            alpha(seg(lp, 0.4, 0.6), () => card(780, 390, 440, 140, 'Jenis PNH', 'Klasik · sekunder (menyertai aplastik / MDS = mielodisplasia) · subklinis', { bs: 15 }));
          }
        }
      }
    },
    /* 7 ---------------------------------------------------------- */
    {
      title: 'Coba sendiri: sumsum kosong (anemia aplastik)', dur: 6, interactive: true,
      caps: 'Geser selularitas sumsum dan hitung sel darah. Kategori dinilai otomatis: SAA bila selularitas < 25% + minimal 2 dari neutrofil < 500, trombosit < 20.000, retikulosit < 60.000 /µL. VSAA bila ditambah neutrofil < 200.',
      ask: 'Apa kriteria anemia aplastik berat (SAA), dan apa yang dilakukan dokter gigi?',
      init(S) { ui.set('cel', 60); ui.set('neu', 1500); ui.set('plt', 100); ui.set('ret', 80); },
      draw(G, p, t, S) {
        const tt = NOW();
        panel(40, 126, 330, 412, { fill: C.panel });
        const cel = ui.slider('cel', 62, 136, 286, 0, 100, 60, { step: 5, label: 'Selularitas sumsum', fmt: v => v + '%' });
        const neu = ui.slider('neu', 62, 196, 286, 0, 3000, 1500, { step: 50, label: 'Neutrofil', fmt: v => v.toLocaleString('id-ID') + '/µL' });
        const plt = ui.slider('plt', 62, 256, 286, 0, 150, 100, { step: 5, label: 'Trombosit', fmt: v => (v * 1000).toLocaleString('id-ID') + '/µL' });
        const ret = ui.slider('ret', 62, 316, 286, 0, 150, 80, { step: 5, label: 'Retikulosit (eritrosit muda)', fmt: v => (v * 1000).toLocaleString('id-ID') + '/µL' });
        if (ui.button('pre1', 62, 384, 138, 36, 'Contoh: ringan', { size: 12 })) { ui.set('cel', 45); ui.set('neu', 1200); ui.set('plt', 80); ui.set('ret', 70); }
        if (ui.button('pre2', 210, 384, 138, 36, 'Contoh: SAA', { size: 12 })) { ui.set('cel', 15); ui.set('neu', 400); ui.set('plt', 15); ui.set('ret', 50); }
        if (ui.button('pre3', 62, 428, 286, 36, 'Contoh: VSAA', { size: 12 })) { ui.set('cel', 10); ui.set('neu', 150); ui.set('plt', 10); ui.set('ret', 30); }
        wrap('Normal sumsum penuh sel; aplastik = sumsum gagal membuat semua sel (pansitopenia).', 62, 476, 290, { size: 12, lh: 16, color: C.sub });
        // sumsum
        text('Rongga sumsum tulang', 395, 150, { size: 14, weight: 700, color: C.rose });
        bone(390, 160, 420, 150, cel / 100, { n: 140 });
        text(cel + '% sel', 600, 330, { size: 14, weight: 700, color: cel < 25 ? C.bad : C.text, align: 'center' });
        // darah tepi
        text('Darah tepi', 395, 360, { size: 14, weight: 700, color: C.rose });
        rr(390, 370, 420, 70, 35); ctx.fillStyle = '#2B1218'; ctx.fill();
        ctx.save(); rr(390, 370, 420, 70, 35); ctx.clip();
        const nR = Math.round(ret / 150 * 14) + 2, nN = Math.round(neu / 3000 * 6), nP = Math.round(plt / 150 * 14);
        for (let i = 0; i < nR; i++) rbc(390 + ((i * 47 + tt * 50) % 460) - 20, 395 + (i % 3) * 14, 9);
        for (let i = 0; i < nN; i++) cellBlob(390 + ((i * 83 + tt * 40 + 30) % 460) - 20, 405, 11, '#C4B5FD', '#6D28D9', { phase: tt + i, nr: 0.5 });
        for (let i = 0; i < nP; i++) circle(390 + ((i * 31 + tt * 60 + 10) % 460) - 20, 382 + (i % 4) * 14, 3, '#FBCFE8');
        ctx.restore();
        text('● eritrosit   ● neutrofil   · trombosit', 600, 458, { size: 12, color: C.sub, align: 'center' });
        // etiologi
        panel(390, 470, 420, 66, { fill: C.panel2, shadow: false, r: 10 });
        wrap('Etiologi: herediter (Fanconi, Shwachman-Diamond, dyskeratosis congenita); didapat (kloramfenikol, kuinin, benzena, kehamilan); mayoritas idiopatik.', 402, 478, 400, { size: 12, lh: 16 });
        // klasifikasi
        const cN = neu < 500, cP = plt * 1000 < 20000, cR = ret * 1000 < 60000;
        const nCrit = (cN ? 1 : 0) + (cP ? 1 : 0) + (cR ? 1 : 0);
        const saa = cel < 25 && nCrit >= 2, vsaa = saa && neu < 200;
        const cat = vsaa ? ['Very severe (VSAA)', C.bad] : saa ? ['Severe (SAA)', C.warn] : ['Non-severe / tidak memenuhi SAA', C.ok];
        panel(830, 126, 400, 412, { fill: C.panel, stroke: cat[1], lw: 2 });
        text('Kategori', 850, 156, { size: 13, weight: 700, color: C.sub });
        text(cat[0], 850, 184, { size: 20, weight: 800, color: cat[1] });
        const chk = [['Selularitas < 25%', cel < 25], ['Neutrofil < 500/µL', cN], ['Trombosit < 20.000/µL', cP], ['Retikulosit < 60.000/µL', cR], ['Neutrofil < 200/µL (VSAA)', neu < 200]];
        chk.forEach((c, i) => { const y = 206 + i * 26; circle(860, y + 8, 7, c[1] ? C.bad : C.border); text(c[1] ? '✓' : '', 860, y + 13, { size: 11, weight: 800, align: 'center' }); text(c[0], 876, y + 13, { size: 14, color: c[1] ? C.text : C.sub }); });
        text('Kriteria darah terpenuhi: ' + nCrit + ' (butuh ≥ 2)', 850, 352, { size: 13, color: C.sub });
        line(850, 364, 1210, 364, C.border, 1);
        text('Di kursi gigi', 850, 388, { size: 14, weight: 700, color: C.rose });
        const adv = vsaa ? 'Tunda elektif; darurat koordinasi hematolog. Risiko sepsis tinggi.' : saa ? 'Tunda perawatan elektif; bila darurat koordinasi dengan hematolog.' : 'Pantau. Tetap cek trombosit dan neutrofil sebelum tindakan invasif.';
        const hh = wrap(adv, 850, 398, 364, { size: 15, lh: 20 });
        wrap('Terapi medis: ATG + siklosporin ± eltrombopag; HSCT.', 850, 410 + hh, 364, { size: 13, lh: 17, color: C.sub });
        if (cel < 25) for (let i = 0; i < 3; i++) circle(410 + i * 160 + Math.sin(tt + i) * 4, 235, 3, rgba('#F87171', 0.6));
      }
    },
    /* 8 ---------------------------------------------------------- */
    {
      title: 'Dari mulut ke kursi gigi', dur: 30,
      caps: [
        'Eritrositosis: mukosa merah keunguan, gingiva membesar, mudah berdarah → konsul hematolog sebelum invasif. Defisiensi B12/folat: lidah merah menyala, licin, rasa terbakar, rasa berubah → hindari N₂O (gas tertawa).',
        'Thalassemia: chipmunk facies, diastema (celah antar gigi), palatum tinggi, akar pendek. Aturan umum kelainan sel darah merah: epinefrin maksimal 1:100.000, hindari anestesi umum (GA) dan sedatif yang menekan napas.',
        'Sickle cell: mukosa pucat, erupsi gigi lambat, periodontitis, nyeri orofasial, pulpa nekrosis, parestesia (kesemutan/mati rasa), osteomielitis. Radiografi: trabekula horizontal seperti anak tangga (stepladder) di mandibula.',
        'Kunjungan pasien sickle cell: hidrasi, oksigenasi, janji singkat, hindari bedah elektif. Hemolitik dan G6PD: mukosa pucat, ikterus saat hemolisis; hindari sulfonamid, aspirin, kloramfenikol, prilokain.',
        'Anemia aplastik: petekie, gusi berdarah spontan, herpes, gingivitis nekrotik, pembesaran gingiva difus dengan perdarahan sulkus. Cek trombosit dan neutrofil sebelum invasif; SAA/VSAA tunda elektif.'
      ],
      ask: 'Gambaran radiografi mandibula apa yang khas pada sickle cell, dan apa modifikasi kunjungannya?',
      draw(G, p) {
        const k = K(p, 5), lp = LP(p, 5), tt = NOW();
        const tabs = ['Eritrositosis + B12', 'Thalassemia', 'Sickle cell: mulut', 'Sickle cell: kunjungan', 'Aplastik'];
        tabs.forEach((tb, i) => pill(tb, 60 + [0, 210, 360, 560, 790][i], 128, { fill: i === k ? C.maroon : C.panel, stroke: i === k ? C.maroon2 : C.border, size: 13 }));
        const mo = (o, hl) => {
          const P = mouth(300, 350, 0.9, o);
          (hl || []).forEach(h => { const pt = P[h[0]]; circle(pt[0], pt[1], 16 + Math.sin(tt * 4) * 3, null, C.warn, 3); });
          return P;
        };
        const right = (title, list, dental, col) => {
          card(620, 170, 600, 200, title, '', { on: true, col: col || C.rose });
          bullets(list, 640, 210, 560, { size: 15, lh: 19, gap: 6 });
          card(620, 384, 600, 146, 'Di kursi gigi', dental, { col: C.warn, bs: 15 });
        };
        if (k === 0) {
          const half = lp < 0.5;
          if (half) {
            mo({ mucosa: '#6B1F5A', buccal: '#6B1F5A', gingiva: '#A33A78' }, [['gingU'], ['buccal']]);
            right('Eritrositosis', ['Mukosa merah keunguan', 'Gingiva membesar dan mudah berdarah'], 'Konsul hematolog sebelum tindakan invasif.');
          } else {
            const P = mo({ tongue: '#EF3B4E' }, [['tongue']]);
            for (let i = 0; i < 5; i++) { const ph = (tt + i / 5) % 1; alpha(1 - ph, () => text('~', P.tongue[0] - 60 + i * 30, P.tongue[1] - ph * 30, { size: 20, color: C.warn, align: 'center' })); }
            right('Defisiensi B12 / folat', ['Lidah merah menyala dan licin', 'Rasa terbakar', 'Rasa berubah'], 'Hindari N₂O (nitrous oxide, gas tertawa).');
          }
        }
        if (k === 1) {
          ctx.save(); ctx.translate(300, 350); ctx.scale(1.06, 1); ctx.translate(-300, -350);
          const P = mo({ palate: '#5A1E2A' }, [['palate']]);
          ctx.restore();
          // diastema
          for (let i = -2; i <= 2; i++) { rr(300 + i * 26 * 0.9 * 1.06 - 3, 350 - 70, 6, 24, 2); ctx.fillStyle = '#3B0F17'; ctx.fill(); }
          text('celah = diastema', 300, 200, { size: 13, color: C.warn, align: 'center' });
          right('Thalassemia', ['Chipmunk facies', 'Diastema (celah antar gigi)', 'Palatum tinggi', 'Akar pendek (lihat scene 4)'], 'Aturan umum kelainan sel darah merah: epinefrin maks 1:100.000; hindari GA dan sedatif depresan napas.');
        }
        if (k === 2) {
          // radiografi stepladder
          panel(50, 170, 530, 360, { fill: '#05070D' });
          ctx.save(); rr(70, 190, 490, 320, 10); ctx.clip();
          ctx.fillStyle = '#1F2937'; ctx.fillRect(70, 190, 490, 320);
          // mandibula
          ctx.beginPath(); ctx.moveTo(70, 360); ctx.lineTo(560, 340); ctx.lineTo(560, 510); ctx.lineTo(70, 510); ctx.closePath(); ctx.fillStyle = '#6B7280'; ctx.fill();
          const sp = seg(lp, 0.1, 0.6);
          for (let i = 0; i < 9; i++) { const y = 380 + i * 14; line(80, y, 550, y - 10, rgba('#E5E7EB', 0.35 + 0.5 * sp), 3); }
          for (let i = 0; i < 3; i++) tooth(170 + i * 140, 290, 100, 160, { fill: '#D1D5DB' });
          ctx.restore();
          text('trabekula horizontal = stepladder', 315, 500, { size: 15, weight: 800, color: C.warn, align: 'center' });
          right('Sickle cell di mulut', ['Mukosa pucat, erupsi gigi lambat', 'Periodontitis, osteomielitis', 'Nyeri orofasial, pulpa nekrosis', 'Parestesia (kesemutan / mati rasa)'], 'Radiografi mandibula: trabekula horizontal seperti anak tangga (stepladder).', C.rose);
        }
        if (k === 3) {
          const L = [['Hidrasi', 'cegah dehidrasi (pencetus sickling)', '#60A5FA'], ['Oksigenasi', 'hindari hipoksia', C.ok], ['Janji singkat', 'kurangi stres kunjungan', C.warn], ['Hindari bedah elektif', '', C.bad]];
          L.forEach((l, i) => alpha(seg(lp, i * 0.1, i * 0.1 + 0.12), () => card(50 + (i % 2) * 290, 170 + Math.floor(i / 2) * 130, 275, 115, l[0], l[1], { on: true, col: l[2], ts: 18, bs: 14 })));
          alpha(seg(lp, 0.4, 0.55), () => wrap('Ingat dari scene 5: infeksi, hipoksia, dehidrasi, kelebihan besi memicu sickling.', 50, 450, 560, { size: 14, lh: 19, color: C.sub }));
          card(620, 170, 600, 200, 'Hemolitik dan G6PD', '', { on: true });
          bullets(['Mukosa pucat', 'Ikterus (kuning) saat hemolisis', 'G6PD: pencetus oksidatif memicu hemolisis'], 640, 210, 560, { size: 15, lh: 19, gap: 6 });
          card(620, 384, 600, 146, 'Obat yang dihindari (G6PD)', 'Sulfonamid, aspirin, kloramfenikol, prilokain; hindari metilen biru, waspadai dapson dan nitrofurantoin.', { col: C.warn, bs: 15 });
        }
        if (k === 4) {
          const P = mo({ gingiva: '#E0505F' }, [['gingU'], ['gingL']]);
          for (let i = -4; i <= 4; i++) ellipse(300 + i * 21.6, 350 - 58, 10, 8, 0, '#C2414B');
          for (let i = 0; i < 12; i++) circle(160 + (i * 37) % 280, 300 + (i * 53) % 120, 2.5, '#7F1D1D');
          for (let i = 0; i < 5; i++) { const ph = (tt * 0.7 + i / 5) % 1; circle(250 + i * 25, 292 + ph * 18, 3, rgba('#7F1D1D', 1 - ph)); }
          right('Anemia aplastik', ['Petekie, gusi berdarah spontan', 'Herpes, gingivitis nekrotik', 'Pembesaran gingiva difus + perdarahan sulkus'], 'Cek trombosit dan neutrofil sebelum invasif. SAA/VSAA: tunda elektif; darurat koordinasi hematolog.');
        }
      }
    }
  ],
  quiz: [
    { q: 'Beda eritrositosis primer dan sekunder adalah…', o: ['Primer: sel punca abnormal (mutasi JAK2); sekunder: EPO naik karena hipoksia kronis atau kelainan ginjal', 'Primer: plasma berkurang; sekunder: sel punca abnormal', 'Primer: dehidrasi; sekunder: diuretik', 'Primer: EPO naik; sekunder: mutasi JAK2', 'Keduanya sama, hanya beda usia pasien'],
      ex: ['Primer = polisitemia vera (JAK2); sekunder = EPO naik akibat hipoksia kronis atau kelainan ginjal.', 'Plasma berkurang itu eritrositosis relatif, bukan primer.', 'Dehidrasi dan diuretik sama-sama penyebab eritrositosis relatif.', 'Terbalik: EPO naik = sekunder, JAK2 = primer.', 'Mekanismenya beda: sumsum sendiri (primer) vs sinyal EPO (sekunder).'], a: 0 },
    { q: 'Kadar vitamin B12 100–400 pg/mL artinya…', o: ['Defisiensi pasti', 'Equivocal (meragukan); cek asam metilmalonat dan homosistein', 'Normal, tidak perlu apa-apa', 'Kelebihan B12', 'Tanda thalassemia'],
      ex: ['Defisiensi bila < 100 pg/mL.', '100–400 equivocal; lanjut cek asam metilmalonat dan homosistein.', 'Belum bisa dibilang normal; hasilnya meragukan dan perlu tes lanjutan.', 'Tidak ada batas kelebihan B12 di materi.', 'Kadar B12 bukan penanda thalassemia.'], a: 1 },
    { q: 'Anemia pernisiosa menyebabkan kekurangan…', o: ['Folat, karena malnutrisi', 'Besi, karena perdarahan', 'B12, karena autoantibodi menyerang faktor intrinsik', 'Folat, karena hamil', 'EPO, karena kelainan ginjal'],
      ex: ['Malnutrisi memang penyebab kurang folat, tapi bukan mekanisme pernisiosa.', 'Perdarahan menyebabkan anemia defisiensi besi, bukan pernisiosa.', 'Pernisiosa: autoantibodi terhadap faktor intrinsik → B12 kurang.', 'Hamil bikin folat kurang, bukan pernisiosa.', 'EPO tidak terkait anemia pernisiosa.'], a: 2 },
    { q: 'Pada thalassemia alfa (kromosom 16), hilangnya 3 gen dan 4 gen alfa menyebabkan…', o: ['3 gen: thalassemia minor; 4 gen: mayor', '3 gen: HbH; 4 gen: hydrops fetalis (fatal)', '3 gen: hydrops fetalis; 4 gen: HbH', '3 gen: sickle cell; 4 gen: HbH', 'Tidak ada gejala pada keduanya'],
      ex: ['Minor/intermedia/mayor adalah tingkat thalassemia beta.', 'Hilang 3 gen → HbH; hilang 4 gen → hydrops fetalis, fatal.', 'Urutannya terbalik.', 'Sickle cell adalah mutasi β-globin, bukan hilang gen alfa.', 'Hydrops fetalis itu fatal, jelas bergejala.'], a: 1 },
    { q: 'Temuan gigi dan rahang pada thalassemia adalah…', o: ['Akar panjang dan lamina dura tebal', 'Trabekula stepladder di mandibula', 'Akar pendek runcing, taurodontisme, lamina dura tipis', 'Gingiva membesar karena infiltrasi blast', 'Lidah merah menyala dan licin'],
      ex: ['Kebalikannya: akar pendek dan lamina dura tipis.', 'Stepladder khas sickle cell.', 'Thalassemia: akar pendek runcing, taurodontisme, lamina dura dan korteks mandibula tipis.', 'Infiltrasi blast di gingiva khas leukemia (AML M4/M5).', 'Lidah merah licin khas defisiensi B12/folat.'], a: 2 },
    { q: 'Pada sickle cell, obat yang menaikkan HbF dan pencetus krisisnya adalah…', o: ['Aspirin; pencetus: cuaca panas', 'Hidroksiurea; pencetus: infeksi, hipoksia, dehidrasi, kelebihan besi', 'Eculizumab; pencetus: kacang fava', 'Deferasirox; pencetus: transfusi', 'Asam folat; pencetus: oksigen tinggi'],
      ex: ['Aspirin tidak menaikkan HbF; terapi panas justru dianjurkan, dingin dihindari.', 'Hidroksiurea menaikkan HbF; pencetus: infeksi, hipoksia, dehidrasi, kelebihan besi.', 'Eculizumab untuk PNH; kacang fava pencetus hemolisis G6PD.', 'Deferasirox adalah kelasi besi pada thalassemia.', 'Oksigen justru terapi; hipoksia yang memicu sickling.'], a: 1 },
    { q: 'Pada PNH, eritrosit dihancurkan komplemen karena…', o: ['Mutasi JAK2 di sel punca', 'Defek spektrin membuat sel oval', 'Mutasi somatik PIGA → CD55 dan CD59 hilang', 'Kekurangan enzim G6PD', 'Autoantibodi terhadap faktor intrinsik'],
      ex: ['JAK2 terkait polisitemia vera.', 'Defek spektrin (horizontal) → eliptositosis.', 'PIGA bermutasi → CD55/CD59 hilang → komplemen bebas merusak → hemolisis intravaskular.', 'G6PD adalah hemolisis karena pencetus oksidatif.', 'Itu mekanisme anemia pernisiosa.'], a: 2 },
    { q: 'Pada defek membran eritrosit, pernyataan yang benar adalah…', o: ['Defek vertikal (ankyrin, band 3, protein 4.2) → sferositosis herediter', 'Defek horizontal (spektrin) → sel bulat', 'Splenektomi dianjurkan pada stomatositosis', 'Splenektomi sebaiknya sebelum usia 2 tahun', 'PIEZO1 → eliptositosis'],
      ex: ['Vertikal (ankyrin, band 3, protein 4.2) → sel bulat, sferositosis herediter.', 'Spektrin (horizontal) → sel oval, eliptositosis.', 'Justru jangan splenektomi pada stomatositosis.', 'Splenektomi pada usia > 6 tahun, setelah vaksin.', 'PIEZO1 (transporter) → stomatositosis.'], a: 0 },
    { q: 'Anemia aplastik disebut berat (SAA) bila…', o: ['Selularitas sumsum < 25% + minimal 2 dari: neutrofil < 500, trombosit < 20.000, retikulosit < 60.000 /µL', 'Hb < 11 g/dL saja', 'Neutrofil < 1.000/µL lebih dari 7 hari', 'Trombosit < 150.000/µL', 'Selularitas sumsum > 75%'],
      ex: ['Itu kriteria SAA; bila ditambah neutrofil < 200/µL jadi VSAA.', 'Hb < 11 adalah batas tunda perawatan rutin, bukan kriteria SAA.', 'Itu kriteria antibiotik pada neutropenia, bukan SAA.', '150.000 batas bawah normal trombosit, bukan kriteria SAA.', 'Aplastik justru sumsum kosong, selularitas rendah.'], a: 0 },
    { q: 'Gambaran radiografi mandibula khas sickle cell dan modifikasi kunjungannya adalah…', o: ['Lesi punched-out; anestesi umum', 'Trabekula horizontal (stepladder); hidrasi, oksigenasi, janji singkat, hindari bedah elektif', 'Lamina dura tebal; janji panjang sekaligus', 'Radiolusen akar; boleh N₂O tanpa oksigen', 'Chipmunk facies; tidak ada modifikasi'],
      ex: ['Punched-out khas mieloma; GA dihindari pada kelainan sel darah merah.', 'Sickle cell: stepladder; kunjungan dengan hidrasi, oksigenasi, janji singkat, tanpa bedah elektif.', 'Janji pasien sickle cell justru singkat.', 'Radiolusen akar terkait limfoma/mieloma; hipoksia memicu sickling.', 'Chipmunk facies khas thalassemia.'], a: 1 }
  ]
});
