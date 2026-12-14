const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob, person } = G;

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
/* basil batang */
function bacil(x, y, a, col, len) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); rr(-len / 2, -3, len, 6, 3); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
/* paru sederhana */
function lungs(cx, cy, s, o) {
  o = o || {};
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  rr(-9, -150, 18, 80, 8); ctx.fillStyle = '#94A3B8'; ctx.fill();
  line(0, -72, -40, -40, '#94A3B8', 10); line(0, -72, 40, -40, '#94A3B8', 10);
  ellipse(-78, 10, 66, 118, 0.08, o.fill || '#9F4A5A', '#F1A7B5', 2);
  ellipse(78, 10, 66, 118, -0.08, o.fill || '#9F4A5A', '#F1A7B5', 2);
  ctx.restore();
}
/* dahak / pot */
function pot(x, y, fillLv, col) {
  rr(x - 34, y - 46, 68, 90, 10); ctx.fillStyle = 'rgba(226,232,240,0.12)'; ctx.fill(); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2; ctx.stroke();
  rr(x - 38, y - 58, 76, 14, 5); ctx.fillStyle = '#64748B'; ctx.fill();
  if (fillLv > 0) { const h = 80 * fillLv; rr(x - 30, y + 40 - h, 60, h, 8); ctx.fillStyle = col; ctx.fill(); }
}
function field(cx, cy, r, n, seed) {
  circle(cx, cy, r, '#1E3A5F', '#CBD5E1', 3);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.clip();
  for (let i = 0; i < 40; i++) circle(cx - r + ((i * 53 + seed) % (2 * r)), cy - r + ((i * 97 + seed * 3) % (2 * r)), 4, 'rgba(96,165,250,0.35)');
  for (let i = 0; i < n; i++) bacil(cx - r * 0.8 + ((i * 71 + seed) % (r * 1.6)), cy - r * 0.8 + ((i * 113 + seed * 7) % (r * 1.6)), i * 1.3, '#EF4444', 14);
  ctx.restore();
}

/* item klasifikasi laten vs aktif */
const SORT = [
  ['Tanpa gejala, tes TST/IGRA positif', 'L', 'Laten: tidak ada gejala, tapi tes infeksi positif karena kuman ada di tubuh.'],
  ['Batuk > 2 minggu, keringat malam, BB turun', 'A', 'Aktif: ini gejala TB aktif yang jadi patokan curiga.'],
  ['Kuman dorman (tidur) di dalam granuloma', 'L', 'Laten: kuman tertahan granuloma dan tidak berkembang.'],
  ['Bisa menular lewat droplet (TB paru/laring)', 'A', 'Aktif: hanya TB paru atau laring yang aktif yang menular.'],
  ['Demam hilang timbul, hemoptisis (batuk darah)', 'A', 'Aktif: demam hilang timbul dan hemoptisis termasuk gejala TB aktif.'],
  ['Tidak menular dan tidak sakit', 'L', 'Laten: LTBI tidak menular dan orangnya tidak sakit.'],
  ['Terapi isoniazid 6 bulan atau H + R 3 bulan', 'L', 'Laten: ini paduan terapi LTBI, jauh lebih ringan dari OAT TB aktif.'],
  ['Terapi 2 bulan H+R+Z+E lalu 4 bulan H+R', 'A', 'Aktif: fase awal 2 bulan HRZE, lanjutan 4 bulan HR untuk TB aktif.'],
  ['Ulkus kronis di lidah (TB oral sekunder)', 'A', 'Aktif: lesi mulut hampir selalu sekunder dari TB paru yang aktif.']
];
/* skenario pilih tes */
const TESTS = [
  { k: 'TCM', n: 'TCM (Xpert MTB/RIF)', what: 'DNA M. tuberculosis dan resistensi rifampisin', note: '±2 jam; pemeriksaan diagnosis utama' },
  { k: 'BTA', n: 'Mikroskopis BTA (ZN)', what: 'Basil tahan asam pada dahak', note: 'Murah; butuh ±5.000–10.000 basil/mL; dahak sewaktu-pagi; untuk pemantauan' },
  { k: 'KUL', n: 'Biakan (LJ / MGIT)', what: 'Pertumbuhan kuman; uji kepekaan obat', note: 'Standar baku; hasil 2–8 minggu' },
  { k: 'RO', n: 'Rontgen toraks', what: 'Infiltrat apeks, kavitas, kompleks Ghon, milier', note: 'Pendukung; tidak spesifik' },
  { k: 'MTX', n: 'Mantoux / IGRA', what: 'Infeksi M. tuberculosis (laten atau aktif)', note: 'Mantoux positif ≥10 mm (≥5 mm pada HIV/imunosupresi)' },
  { k: 'BX', n: 'Biopsi lesi oral', what: 'Granuloma kaseosa, BTA', note: 'Menyingkirkan karsinoma sel skuamosa' }
];
const CASES = [
  ['Pasien batuk 3 minggu dan keringat malam. Butuh pemeriksaan diagnosis utama yang cepat sekaligus tahu resistensi rifampisin.', 'TCM'],
  ['Pasien TB sudah 2 bulan minum OAT. Dokter ingin memantau respons pengobatan lewat dahak dengan tes yang murah.', 'BTA'],
  ['Dokter butuh standar baku dan uji kepekaan obat yang lengkap; tidak masalah menunggu beberapa minggu.', 'KUL'],
  ['Kontak serumah pasien TB, tanpa gejala sama sekali. Ingin diketahui apakah ia sudah terinfeksi (mungkin laten).', 'MTX'],
  ['Ulkus lidah kronis tidak nyeri. Perlu melihat granuloma kaseosa dan menyingkirkan karsinoma sel skuamosa.', 'BX'],
  ['Dokter ingin melihat gambaran paru: ada infiltrat di apeks, kavitas, atau pola milier? (sebagai pendukung)', 'RO']
];

defineModule({
  code: 'SK8-G', sk: 8, skName: 'Penyakit pernapasan',
  title: 'TB lebih dalam: laten, tuberkel, dan memilih tes',
  scenes: [
    {
      title: 'Seberapa besar masalah TB?', dur: 18,
      caps: [
        'Tahun 2024 di dunia ada ±10,7 juta orang sakit TB dan ±1,23 juta meninggal. Delapan negara menyumbang 67% kasus: India 25%, Indonesia 10%. Indonesia peringkat 2 dunia.',
        'Kasus TB Indonesia yang tidak terlaporkan (sakit tapi tidak tercatat) turun dari 41% (2017) ke 16% (2023). Sekitar 5,8% pasien TB juga hidup dengan HIV (koinfeksi TB-HIV).',
        'Faktor risiko: HIV, diabetes melitus, malnutrisi; merokok, alkohol, penyakit ginjal kronis; obat penekan imun (steroid, anti-TNF, kemoterapi); rumah padat, ventilasi buruk, kontak serumah.'
      ],
      ask: 'Indonesia peringkat berapa di dunia, dan menyumbang berapa persen kasus TB dunia?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const tt = performance.now() / 1000;
        if (k === 0) {
          const a = seg(p, 0.02, 0.12);
          panel(40, 140, 360, 180, { fill: C.panel });
          text('Sakit TB (2024)', 64, 176, { size: 15, weight: 700, color: C.sub });
          text('±' + (10.7 * a).toFixed(1).replace('.', ',') + ' juta', 64, 236, { size: 46, weight: 800, color: C.rose });
          text('Meninggal: ±' + (1.23 * a).toFixed(2).replace('.', ',') + ' juta', 64, 290, { size: 20, weight: 700, color: C.bad });
          panel(40, 340, 360, 190, { fill: C.panel2 });
          for (let i = 0; i < 100; i++) { const x = 66 + (i % 20) * 16, y = 370 + Math.floor(i / 20) * 26; const on = i < Math.round(11.5 * a); person(x, y + 12, 0.2, { color: on ? C.bad : '#475569' }); }
          wrap('Per 100 orang sakit TB: ±11–12 meninggal (1,23 dari 10,7 juta)', 64, 506, 320, { size: 13, color: C.sub });
          // bar 100% kasus dunia
          const b = seg(p, 0.12, 0.28);
          text('Bagian kasus TB dunia', 440, 170, { size: 16, weight: 700, color: C.rose });
          const X = 440, Y = 190, Wd = 780, H = 70;
          const P = [['India 25%', 25, '#F87171'], ['Indonesia 10%', 10, '#FBBF24'], ['6 negara lain 32%', 32, '#A78BFA'], ['Negara lainnya 33%', 33, '#475569']];
          let x = X;
          P.forEach((q, i) => { const w = Wd * q[1] / 100 * b; rr(x, Y, Math.max(0, w - 3), H, 8); ctx.fillStyle = q[2]; ctx.fill(); if (b > 0.9) text(q[0], x + 10, Y + H + 24, { size: 14, weight: 700, color: q[2] }); x += Wd * q[1] / 100 * b; });
          alpha(seg(p, 0.22, 0.28), () => {
            line(X, Y + 112, X + Wd * 0.67, Y + 112, C.rose, 3);
            line(X, Y + 104, X, Y + 120, C.rose, 3); line(X + Wd * 0.67, Y + 104, X + Wd * 0.67, Y + 120, C.rose, 3);
            text('Delapan negara = 67% kasus dunia', X + Wd * 0.335, Y + 140, { size: 15, weight: 700, color: C.rose, align: 'center' });
          });
          alpha(seg(p, 0.26, 0.32), () => {
            panel(440, 370, 780, 150, { fill: '#2A1A24', stroke: C.warn });
            text('Indonesia', 470, 412, { size: 22, weight: 800, color: C.warn });
            text('Peringkat 2 dunia', 470, 452, { size: 30, weight: 800 });
            text('±10% kasus TB dunia, di bawah India (25%)', 470, 490, { size: 16, color: C.sub });
            const s = 1 + 0.06 * Math.sin(tt * 3);
            ctx.save(); ctx.translate(1110, 445); ctx.scale(s, s); circle(0, 0, 46, C.warn); text('#2', 0, 12, { size: 34, weight: 800, color: '#0B1120', align: 'center' }); ctx.restore();
          });
        }
        if (k === 1) {
          const a = seg(p, 0.36, 0.55);
          panel(40, 140, 620, 390, { fill: C.panel });
          text('Kasus TB Indonesia yang tidak terlaporkan', 64, 176, { size: 17, weight: 700, color: C.rose });
          const base = 470, sc = 6;
          [['2017', 41, C.bad], ['2023', lerp(41, 16, a), C.ok]].forEach((d, i) => {
            const x = 150 + i * 240, h = d[1] * sc;
            rr(x, base - h, 140, h, 10); ctx.fillStyle = d[2]; ctx.fill();
            text(Math.round(d[1]) + '%', x + 70, base - h - 12, { size: 26, weight: 800, align: 'center', color: d[2] });
            text(d[0], x + 70, base + 28, { size: 17, weight: 700, align: 'center' });
          });
          line(100, base, 620, base, C.sub, 1.5);
          arrow(300, 300, 380, 360, { color: C.ok, lw: 3, p: a });
          // donut TB-HIV
          const d = seg(p, 0.45, 0.62);
          panel(680, 140, 540, 390, { fill: C.panel });
          text('Koinfeksi TB-HIV', 704, 176, { size: 17, weight: 700, color: C.rose });
          const cx = 830, cy = 350, R = 110;
          ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.lineWidth = 36; ctx.strokeStyle = '#475569'; ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.058 * d); ctx.strokeStyle = '#A78BFA'; ctx.stroke();
          text('±5,8%', cx, cy + 12, { size: 34, weight: 800, align: 'center', color: '#C4B5FD' });
          wrap('dari kasus TB hidup dengan HIV', 970, 300, 230, { size: 16, lh: 21 });
          wrap('HIV juga menaikkan risiko reaktivasi TB laten (dibahas di scene berikutnya).', 970, 380, 230, { size: 14, lh: 19, color: C.sub });
        }
        if (k === 2) {
          const R = [
            ['Imun turun', ['HIV', 'Diabetes melitus', 'Malnutrisi'], '#F87171'],
            ['Gaya hidup & penyakit', ['Merokok', 'Alkohol', 'Penyakit ginjal kronis'], '#FBBF24'],
            ['Obat penekan imun', ['Steroid', 'Anti-TNF', 'Kemoterapi'], '#A78BFA'],
            ['Lingkungan', ['Rumah padat', 'Ventilasi buruk', 'Kontak serumah'], '#60A5FA']
          ];
          R.forEach((r, i) => alpha(seg(p, 0.68 + i * 0.05, 0.74 + i * 0.05), () => {
            const x = 40 + (i % 2) * 400, y = 140 + Math.floor(i / 2) * 200;
            card(x, y, 380, 180, r[0], '', { on: true, col: r[2], ts: 19 });
            bullets(r[1], x + 20, y + 48, 340, { size: 18, lh: 24, gap: 10, dot: r[2] });
          }));
          // rumah padat: kuman menyebar
          panel(860, 140, 360, 380, { fill: C.panel2 });
          text('Kenapa kontak serumah?', 880, 172, { size: 15, weight: 700, color: C.rose });
          ctx.beginPath(); ctx.moveTo(900, 300); ctx.lineTo(1040, 210); ctx.lineTo(1180, 300); ctx.lineTo(1180, 470); ctx.lineTo(900, 470); ctx.closePath(); ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 3; ctx.stroke();
          person(950, 440, 0.8, { color: C.bad });
          [1010, 1070, 1130].forEach(x => person(x, 440, 0.8, { color: '#64748B' }));
          for (let i = 0; i < 14; i++) { const ph = (tt * 0.25 + i / 14) % 1; circle(965 + ph * 200, 380 - Math.sin(ph * 3 + i) * 40, 3, rgba('#FCA5A5', 1 - ph)); }
          wrap('Droplet dari penderita TB aktif tertahan di ruang padat berventilasi buruk.', 880, 482, 330, { size: 12, lh: 16, color: C.sub });
        }
      }
    },
    {
      title: 'Dari paparan sampai TB aktif', dur: 26,
      caps: [
        'Paparan: droplet nuclei (percikan sangat halus) dari penderita TB paru aktif terhirup. Ingat, yang menular hanya TB paru atau laring yang aktif.',
        'Infeksi primer: makrofag alveolar menelan kuman dan terbentuk fokus Ghon (lesi awal di paru). Fokus Ghon + kelenjar getah bening (KGB) hilus yang ikut terkena = kompleks Ghon.',
        'Dalam 2–12 minggu imunitas seluler terbentuk dan granuloma menahan kuman. Sebagian kecil langsung sakit primer, terutama yang daya tahannya rendah, anak, dan HIV.',
        'Sekitar 90% jadi TB laten (LTBI): kuman dorman (tidur) di dalam granuloma. Tanpa gejala, tidak menular, tidak sakit, tapi tes TST/IGRA positif.',
        'Reaktivasi jadi TB aktif ±5–10% seumur hidup, risiko tertinggi 2 tahun pertama setelah infeksi; pada HIV 5–10% per tahun. Pemicu: HIV, diabetes, malnutrisi, steroid, usia lanjut, merokok.'
      ],
      ask: 'Apa beda fokus Ghon dan kompleks Ghon?',
      draw(G, p) {
        const k = Math.min(4, Math.floor(p * 5 * 0.999));
        const tt = performance.now() / 1000;
        const box = (i, x, y, w, h, t, b, col, on) => alpha(k >= i ? 1 : 0.18, () => {
          panel(x, y, w, h, { fill: on ? '#2A1A24' : C.panel, stroke: on ? col : C.border, lw: on ? 2 : 1 });
          text(t, x + w / 2, y + 30, { size: 17, weight: 800, color: col, align: 'center' });
          wrapLines(b, w - 24, 14).forEach((l, j) => text(l, x + w / 2, y + 52 + j * 19, { size: 14, align: 'center' }));
        });
        box(0, 40, 136, 250, 96, 'Paparan', 'Droplet nuclei dari TB paru aktif', '#60A5FA', k === 0);
        box(1, 330, 136, 330, 96, 'Infeksi primer', 'Makrofag alveolar → fokus Ghon + KGB hilus = kompleks Ghon', C.rose, k === 1);
        box(2, 700, 136, 260, 96, 'Imunitas seluler', '2–12 minggu; granuloma menahan kuman', C.ok, k === 2);
        box(2, 1000, 136, 220, 96, 'Sakit primer', 'Sebagian kecil: daya tahan rendah, anak, HIV', C.warn, k === 2);
        const flow = (x1, y1, x2, y2, on) => { arrow(x1, y1, x2, y2, { color: on ? C.text : C.dim, lw: 2.5 }); if (on) { const ph = (tt * 0.8) % 1; circle(lerp(x1, x2, ph), lerp(y1, y2, ph), 5, C.rose); } };
        flow(292, 184, 326, 184, k === 1); flow(662, 184, 696, 184, k === 2); flow(962, 184, 996, 184, k === 2);
        flow(830, 234, 830, 268, k === 3);
        box(3, 560, 272, 560, 96, 'TB LATEN (LTBI) · ±90%', 'Tanpa gejala, tidak menular, TST/IGRA positif; kuman dorman di granuloma', '#93C5FD', k === 3);
        flow(840, 370, 840, 400, k === 4);
        box(4, 500, 404, 720, 104, 'REAKTIVASI → TB AKTIF · ±5–10% seumur hidup', 'Pemicu: HIV, diabetes, malnutrisi, steroid, usia lanjut, merokok. Gejala: batuk > 2 minggu, keringat malam, BB turun, demam, hemoptisis', C.bad, k === 4);
        // panel kiri bawah: ilustrasi per fase
        panel(40, 256, 440, 268, { fill: C.panel2 });
        if (k === 0) {
          lungs(260, 400, 0.85);
          person(90, 470, 0.9, { color: C.bad });
          for (let i = 0; i < 12; i++) { const ph = (tt * 0.4 + i / 12) % 1; circle(lerp(110, 260, ph), lerp(400, 290, ph) + Math.sin(i * 2 + tt) * 10, 3.5, rgba('#FCA5A5', 1 - ph * 0.6)); }
          text('droplet nuclei terhirup', 64, 286, { size: 13, color: C.sub });
        }
        if (k === 1) {
          lungs(170, 400, 0.85);
          const pulse = 0.6 + 0.4 * Math.sin(tt * 4);
          circle(118, 450, 13, rgba('#FDE68A', pulse), '#FBBF24', 2);
          circle(155, 345, 10, rgba('#FDE68A', pulse), '#FBBF24', 2);
          line(118, 450, 155, 345, '#FBBF24', 2, [5, 4]);
          text('fokus Ghon', 300, 440, { size: 15, weight: 700, color: '#FDE68A' }); line(132, 450, 296, 436, C.dim, 1);
          text('KGB hilus', 300, 350, { size: 15, weight: 700, color: '#FDE68A' }); line(165, 345, 296, 346, C.dim, 1);
          panel(290, 470, 176, 40, { fill: '#2A1A24', stroke: C.rose, r: 8, shadow: false });
          text('= kompleks Ghon', 378, 496, { size: 14, weight: 700, color: C.rose, align: 'center' });
        }
        if (k === 2) {
          const g = seg(p, 0.42, 0.56);
          cellBlob(260, 400, 50, '#2B2433', null, { stroke: '#94A3B8' });
          for (let i = 0; i < 6; i++) bacil(260 + Math.cos(i) * 18, 400 + Math.sin(i * 1.7) * 18, i + tt, '#EF4444', 14);
          for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + tt * 0.1; const r = lerp(170, 76, g); cellBlob(260 + Math.cos(a) * r, 400 + Math.sin(a) * r * 0.85, 15, '#7DD3FC', '#0369A1', { nr: 0.35 }); }
          text('2–12 minggu', 64, 290, { size: 15, weight: 700, color: C.ok });
          text('sel imun mengepung → granuloma', 64, 312, { size: 13, color: C.sub });
        }
        if (k >= 3) {
          text('Dari 100 orang yang terinfeksi', 64, 286, { size: 14, weight: 700, color: C.rose });
          const nRed = k === 4 ? 7 : 0;
          for (let i = 0; i < 100; i++) {
            const x = 80 + (i % 10) * 26, y = 312 + Math.floor(i / 10) * 17;
            const lat = i < 90; const red = lat && i % 13 === 5 && Math.floor(i / 13) < nRed;
            circle(x, y, 7, red ? (Math.sin(tt * 5) > 0 ? C.bad : '#7F1D1D') : lat ? '#3B82F6' : '#334155');
          }
          text('±90 → laten', 350, 350, { size: 15, weight: 700, color: '#93C5FD' });
          if (k === 4) { text('±5–10 →', 350, 400, { size: 15, weight: 700, color: C.bad }); text('reaktivasi', 350, 420, { size: 15, weight: 700, color: C.bad }); text('(seumur hidup)', 350, 440, { size: 13, color: C.sub }); }
          if (k === 4) wrap('Risiko tertinggi 2 tahun pertama; HIV: 5–10% per tahun.', 64, 500, 400, { size: 13, color: C.warn });
        }
      }
    },
    {
      title: 'Coba sendiri: laten atau aktif?', dur: 6, interactive: true,
      caps: 'Baca tiap pernyataan lalu pilih: TB laten (LTBI) atau TB aktif. Kunci bedanya: laten = kuman tidur, tanpa gejala, tidak menular; aktif = bergejala dan (bila di paru/laring) menular.',
      ask: 'Terapi TB laten apa, dan bedanya dengan paduan OAT untuk TB aktif?',
      init(S) { S.si = 0; S.ans = {}; S.fb = null; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        const it = SORT[S.si];
        // bin kiri: laten
        panel(40, 136, 330, 394, { fill: C.panel, stroke: '#3B82F6' });
        text('TB LATEN (LTBI)', 205, 166, { size: 17, weight: 800, color: '#93C5FD', align: 'center' });
        cellBlob(205, 232, 46, '#1E3A5F', null, { stroke: '#93C5FD' });
        for (let i = 0; i < 4; i++) bacil(190 + i * 10, 232 + (i % 2) * 8, 0.3, '#64748B', 12);
        text('z z', 248, 205 + Math.sin(tt * 2) * 3, { size: 14, color: '#93C5FD' });
        // bin kanan: aktif
        panel(910, 136, 330, 394, { fill: C.panel, stroke: C.bad });
        text('TB AKTIF', 1075, 166, { size: 17, weight: 800, color: C.bad, align: 'center' });
        cellBlob(1075, 232, 46, '#3B0D0D', null, { stroke: C.bad });
        for (let i = 0; i < 8; i++) { const a = i + tt * 0.6; bacil(1075 + Math.cos(a) * (30 + (i % 3) * 14), 232 + Math.sin(a) * (24 + (i % 3) * 10), a, '#EF4444', 12); }
        const listIn = (side, x) => { let y = 296; SORT.forEach((s, i) => { if (S.ans[i] && s[1] === side) { const ok = S.ans[i] === s[1]; wrapLines('• ' + s[0], 300, 13).forEach(l => { text(l, x, y, { size: 13, color: C.text }); y += 17; }); y += 4; } }); };
        listIn('L', 56); listIn('A', 926);
        // kartu tengah
        const done = Object.keys(S.ans).length === SORT.length;
        if (!done) {
          text('Pernyataan ' + (S.si + 1) + ' dari ' + SORT.length, 640, 166, { size: 14, color: C.sub, align: 'center' });
          panel(400, 182, 480, 120, { fill: '#2A1A24', stroke: C.maroon2 });
          const ls = wrapLines(it[0], 440, 20, 700);
          ls.forEach((l, j) => text(l, 640, 242 - (ls.length - 1) * 13 + j * 26, { size: 20, weight: 700, align: 'center', base: 'middle' }));
          const pick = v => { if (S.fb) return; S.fb = { v, ok: v === it[1] }; };
          if (ui.button('bL', 400, 318, 230, 50, '← TB laten', { size: 16, disabled: !!S.fb })) pick('L');
          if (ui.button('bA', 650, 318, 230, 50, 'TB aktif →', { size: 16, disabled: !!S.fb })) pick('A');
          if (S.fb) {
            panel(400, 382, 480, 92, { fill: C.panel2, stroke: S.fb.ok ? C.ok : C.bad });
            text(S.fb.ok ? 'Benar' : 'Kurang tepat', 418, 408, { size: 15, weight: 800, color: S.fb.ok ? C.ok : C.bad });
            wrap(it[2], 418, 418, 444, { size: 14, lh: 18 });
            if (ui.button('bN', 560, 484, 160, 40, S.fb.ok ? 'Lanjut' : 'Coba lagi', { active: true, size: 14 })) {
              if (S.fb.ok) { S.ans[S.si] = it[1]; S.si = Math.min(SORT.length - 1, S.si + 1); }
              S.fb = null;
            }
          }
        } else {
          panel(400, 182, 480, 300, { fill: '#2A1A24', stroke: C.ok });
          text('Semua terpilah!', 640, 222, { size: 22, weight: 800, color: C.ok, align: 'center' });
          bullets(['Laten: kuman dorman, tanpa gejala, tidak menular, TST/IGRA positif', 'Terapi LTBI: isoniazid 6 bulan atau H + R 3 bulan', 'TB aktif: fase awal 2 bulan H+R+Z+E, lanjutan 4 bulan H+R'], 424, 246, 436, { size: 15, lh: 20, gap: 10 });
          if (ui.button('bR', 560, 430, 160, 40, 'Ulangi', { size: 14 })) { S.si = 0; S.ans = {}; S.fb = null; }
        }
      }
    },
    {
      title: 'Tuberkel: isi sebuah granuloma TB', dur: 24,
      caps: [
        'Tuberkel = granuloma TB. Di pusatnya ada nekrosis kaseosa: jaringan mati yang tampak seperti keju (kaseosa = seperti keju). Arahkan kursor ke titik merah untuk detail.',
        'Pusat dikelilingi makrofag epiteloid (sel besar pucat) dan sel datia Langhans: sel raksasa dengan banyak inti yang tersusun seperti tapal kuda di tepi sel.',
        'Cincin luar: limfosit dan fibroblas (respons seluler), lama-lama terjadi fibrosis. Pewarnaan Ziehl–Neelsen: basil tahan asam tampak merah.',
        'Granuloma bukan khas TB saja. Diagnosis banding (DD) granuloma lain: sarkoidosis, penyakit Crohn, infeksi jamur dalam, sifilis (gumma), granulomatosis dengan poliangiitis.'
      ],
      ask: 'Bagaimana susunan inti sel datia Langhans?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const tt = performance.now() / 1000;
        const cx = 300, cy = 340;
        const g1 = seg(p, 0.0, 0.08), g2 = seg(p, 0.25, 0.35), g3 = seg(p, 0.5, 0.6);
        // cincin luar
        if (g3 > 0) { circle(cx, cy, 190 * g3, rgba('#F9A8D4', 0.18), '#F9A8D4', 2); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; circle(cx + Math.cos(a) * 172 * g3, cy + Math.sin(a) * 172 * g3, 7, '#475569'); } for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; ellipse(cx + Math.cos(a) * 155 * g3, cy + Math.sin(a) * 155 * g3, 12, 4, a + 1.57, '#A78BFA'); } }
        if (g2 > 0) {
          circle(cx, cy, 145 * g2, rgba('#BAE6FD', 0.2), '#7DD3FC', 2);
          for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; ellipse(cx + Math.cos(a) * 112 * g2, cy + Math.sin(a) * 112 * g2, 16, 9, a + 1.57, '#F0ABFC', '#C026D3', 1); }
          // sel datia Langhans
          const lx = cx + 118 * g2, ly = cy - 92 * g2;
          ellipse(lx, ly, 40 * g2, 28 * g2, 0, '#FBCFE8', C.maroon2, 2);
          for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + i * 0.0875) + Math.PI; circle(lx + Math.cos(a) * 26 * g2, ly - Math.sin(a) * 17 * g2 - 4 * g2, 4.5 * g2, '#7E22CE'); }
        }
        circle(cx, cy, 78 * g1, '#F5E6C8', '#D6B98C', 2);
        alpha(g1, () => text('Nekrosis kaseosa', cx, cy + 5, { size: 15, weight: 700, color: '#3B2A14', align: 'center' }));
        if (g1 > 0.9) ui.tip(cx + 40, cy - 40, 'Nekrosis kaseosa: pusat granuloma, jaringan mati seperti keju, bersifat tahan asam.');
        if (g2 > 0.9) { ui.tip(cx + 118, cy - 132, 'Sel datia Langhans: sel raksasa, inti tersusun seperti tapal kuda di tepi.'); ui.tip(cx - 112, cy, 'Makrofag epiteloid: sel besar pucat yang mengelilingi nekrosis.'); }
        if (g3 > 0.9) ui.tip(cx, cy + 172, 'Cincin luar: limfosit dan fibroblas (respons seluler); lama-lama fibrosis.');
        // label kanan
        const L = [['Nekrosis kaseosa', 'pusat, seperti keju', '#F5E6C8', 0], ['Makrofag epiteloid', 'sel besar pucat, mengelilingi nekrosis', '#F0ABFC', 1], ['Sel datia Langhans', 'inti seperti tapal kuda di tepi', C.maroon2, 1], ['Limfosit dan fibroblas', 'cincin luar; lama-lama fibrosis', '#94A3B8', 2]];
        if (k <= 2) {
          L.forEach((l, i) => alpha(k >= l[3] ? 1 : 0.2, () => {
            const y = 150 + i * 80;
            panel(560, y, 380, 68, { fill: k === l[3] ? '#2A1A24' : C.panel, stroke: k === l[3] ? l[2] : C.border, shadow: false });
            circle(586, y + 34, 10, l[2]);
            text(l[0], 608, y + 28, { size: 17, weight: 700 }); text(l[1], 608, y + 50, { size: 14, color: C.sub });
          }));
          // Ziehl-Neelsen
          alpha(k >= 2 ? 1 : 0.2, () => {
            panel(970, 150, 250, 300, { fill: C.panel2, stroke: k === 2 ? C.bad : C.border, shadow: false });
            text('Ziehl–Neelsen', 1095, 180, { size: 16, weight: 700, color: C.rose, align: 'center' });
            field(1095, 300, 92, 9, 11);
            text('BTA tampak merah', 1095, 428, { size: 14, weight: 700, color: C.bad, align: 'center' });
          });
          if (k === 1) { const lx = cx + 118, ly = cy - 92; ctx.save(); ctx.beginPath(); ctx.arc(lx, ly - 2, 30, Math.PI * 1.05, Math.PI * 1.95, false); ctx.strokeStyle = rgba('#FDE68A', 0.6 + 0.4 * Math.sin(tt * 4)); ctx.lineWidth = 3; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.restore(); text('tapal kuda', lx, ly - 42, { size: 13, weight: 700, color: '#FDE68A', align: 'center' }); }
          panel(560, 476, 660, 50, { fill: C.panel2, shadow: false });
          text('Gambaran khas TB: granuloma + nekrosis kaseosa + sel datia Langhans', 580, 507, { size: 15, weight: 700 });
        } else {
          card(560, 140, 660, 120, 'Ciri granuloma TB', 'Nekrosis kaseosa di tengah, makrofag epiteloid dan sel datia Langhans, limfosit di tepi, fibrosis, BTA merah pada Ziehl–Neelsen.', { on: true, bs: 15 });
          text('Granuloma lain (diagnosis banding)', 560, 292, { size: 17, weight: 700, color: C.warn });
          const D = ['Sarkoidosis', 'Penyakit Crohn', 'Jamur dalam', 'Sifilis (gumma)', 'Granulomatosis dengan poliangiitis'];
          D.forEach((d, i) => alpha(seg(p, 0.78 + i * 0.03, 0.84 + i * 0.03), () => {
            const x = 560 + (i % 2) * 335, y = 310 + Math.floor(i / 2) * 72;
            panel(x, y, i === 4 ? 660 : 325, 58, { fill: C.panel, stroke: C.warn, shadow: false });
            text(d, x + 20, y + 36, { size: 17, weight: 700 });
          }));
        }
      }
    },
    {
      title: 'Gejala TB aktif dan kapan harus curiga', dur: 20,
      caps: [
        'Gejala TB aktif: batuk kronis berdahak, bisa hemoptisis (batuk darah), berat badan turun, keringat malam, demam hilang timbul, dan lemas.',
        'Patokan curiga: batuk lebih dari 2 minggu, keringat malam, berat badan turun. Di mulut: ulkus kronis tidak nyeri, pembesaran kelenjar regional, osteomielitis TB rahang (nyeri, bengkak).',
        'TB oral sekunder berasal dari TB paru. Jadi lesi mulut yang dicurigai TB perlu rontgen toraks dan pemeriksaan dahak. Dokter gigi: mengenali, menunda tindakan elektif, merujuk.'
      ],
      ask: 'Lesi mulut dicurigai TB: pemeriksaan apa yang perlu, dan kenapa?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const tt = performance.now() / 1000;
        // pasien
        const cx = 330, cy = 360;
        circle(cx, cy - 150, 46, '#C08A6E');
        rr(cx - 80, cy - 96, 160, 230, 50); ctx.fillStyle = '#475569'; ctx.fill();
        lungs(cx, cy + 10, 0.55, { fill: k === 2 ? '#B91C3C' : '#9F4A5A' });
        // keringat
        for (let i = 0; i < 3; i++) { const ph = (tt * 0.6 + i / 3) % 1; ellipse(cx - 40 + i * 40, cy - 190 + ph * 50, 4, 7, 0, rgba('#7DD3FC', 1 - ph)); }
        // batuk
        const cough = Math.max(0, Math.sin(tt * 2.5));
        for (let i = 0; i < 8; i++) circle(cx + 50 + cough * (30 + i * 12), cy - 140 + Math.sin(i) * 14, 3, rgba(i % 3 === 0 ? '#EF4444' : '#FCA5A5', cough));
        const S1 = [['Batuk kronis berdahak', -180], ['Hemoptisis (batuk darah)', -120], ['Berat badan turun', -60], ['Keringat malam', 0], ['Demam hilang timbul', 60], ['Lemas', 120]];
        if (k === 0) {
          S1.forEach((s, i) => alpha(seg(p, 0.02 + i * 0.04, 0.07 + i * 0.04), () => {
            const y = cy + s[1];
            line(cx + 90, cy - 40 + i * 20, 600, y - 6, C.dim, 1.2);
            panel(600, y - 30, 420, 46, { fill: C.panel, stroke: C.maroon2, shadow: false, r: 10 });
            text(s[0], 620, y, { size: 17, weight: 700 });
          }));
        }
        if (k === 1) {
          panel(600, 140, 620, 160, { fill: '#2A1A24', stroke: C.warn });
          text('Patokan curiga TB', 624, 172, { size: 18, weight: 800, color: C.warn });
          const T = [['Batuk', '> 2 minggu'], ['Keringat', 'malam'], ['Berat badan', 'turun']];
          T.forEach((x, i) => { panel(624 + i * 196, 190, 180, 92, { fill: C.panel, shadow: false }); text(x[0], 714 + i * 196, 228, { size: 17, weight: 700, align: 'center' }); text(x[1], 714 + i * 196, 260, { size: 20, weight: 800, color: C.warn, align: 'center' }); });
          card(600, 316, 620, 210, 'Tanda di mulut (lihat juga modul SK8-A)', '', { col: C.rose });
          bullets(['Ulkus kronis yang tidak nyeri (tersering); nodul, area granular', 'Pembesaran kelenjar regional', 'Lokasi: lidah > palatum > bibir', 'Osteomielitis TB rahang: nyeri dan bengkak', 'DD: infeksi mikobakterium atipikal (MAC)'], 620, 354, 580, { size: 15, lh: 19, gap: 5 });
        }
        if (k === 2) {
          // jalur paru -> mulut
          const a = seg(p, 0.7, 0.82);
          for (let i = 0; i < 6; i++) { const ph = (tt * 0.5 + i / 6) % 1; circle(cx, lerp(cy - 10, cy - 140, ph), 5, rgba('#FBBF24', a)); }
          alpha(a, () => { text('sputum terinfeksi', cx + 60, cy - 70, { size: 13, weight: 700, color: '#FBBF24' }); });
          panel(600, 140, 620, 96, { fill: '#2A1A24', stroke: C.maroon2 });
          wrap('TB oral sekunder berasal dari TB paru (via sputum terinfeksi atau darah)', 624, 162, 580, { size: 18, weight: 700, lh: 24 });
          arrow(910, 240, 910, 268, { color: C.rose, lw: 3, p: seg(p, 0.75, 0.82) });
          alpha(seg(p, 0.78, 0.86), () => {
            card(600, 276, 300, 130, 'Rontgen toraks', 'Cari infiltrat apeks, kavitas, kompleks Ghon, milier', { on: true, col: '#60A5FA', ts: 18, bs: 15 });
            card(920, 276, 300, 130, 'Pemeriksaan dahak', 'TCM untuk diagnosis, BTA untuk pemantauan', { on: true, col: '#FBBF24', ts: 18, bs: 15 });
          });
          alpha(seg(p, 0.86, 0.92), () => {
            panel(600, 420, 620, 106, { fill: C.panel2, stroke: C.ok });
            text('Peran dokter gigi', 624, 450, { size: 16, weight: 700, color: C.ok });
            wrap('Mengenali, menunda tindakan elektif, merujuk ke dokter paru / fasilitas DOTS, dan menjaga kontrol infeksi.', 624, 462, 580, { size: 15, lh: 20 });
          });
        }
      }
    },
    {
      title: 'Pemeriksaan sputum: dahak yang benar', dur: 22,
      caps: [
        'Sputum (dahak) = lendir dari saluran napas bawah yang dibatukkan, bukan air liur. Waktu terbaik mengambilnya: pagi setelah bangun tidur.',
        'Dahak sewaktu-pagi: pasien menampung dahak saat datang ke fasilitas (sewaktu) dan esok paginya (pagi). TCM dipakai untuk diagnosis, BTA untuk pemantauan.',
        'Tujuan pemeriksaan sputum: identifikasi kuman penyebab (misalnya pneumonia, TB) dan sensitivitas antibiotik, yaitu obat mana yang masih mempan.',
        'Hasil dibaca: negatif, positif, atau kontaminan (sampel tercemar). Untuk BTA mikroskopis, basil baru terlihat bila jumlahnya ±5.000–10.000 basil/mL dahak.'
      ],
      ask: 'Apa arti dahak sewaktu-pagi, dan kapan waktu terbaik mengambil sputum?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const tt = performance.now() / 1000;
        if (k === 0) {
          // kepala + saluran napas
          panel(40, 140, 560, 390, { fill: C.panel2 });
          lungs(220, 410, 0.75);
          ctx.beginPath(); ctx.moveTo(220, 300); ctx.lineTo(220, 200); ctx.quadraticCurveTo(220, 170, 250, 168); ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke();
          const ph = (tt * 0.35) % 1;
          const yy = ph < 0.7 ? lerp(430, 190, ph / 0.7) : 190;
          const xx = ph < 0.7 ? 220 : lerp(230, 440, (ph - 0.7) / 0.3);
          ellipse(xx, ph < 0.7 ? yy : lerp(180, 300, (ph - 0.7) / 0.3), 12, 9, 0, '#E5E7B0', '#A3A36B', 2);
          pot(470, 380, 0.45, '#E5E7B0');
          text('dahak dari saluran napas bawah', 360, 470, { size: 14, weight: 700, color: C.ok });
          text('✓', 520, 320, { size: 34, weight: 800, color: C.ok });
          // air liur
          panel(630, 140, 590, 180, { fill: C.panel });
          text('Air liur (ludah)', 654, 176, { size: 18, weight: 700, color: C.bad });
          pot(760, 260, 0.35, 'rgba(186,230,253,0.55)');
          line(720, 200, 800, 300, C.bad, 5); line(800, 200, 720, 300, C.bad, 5);
          wrap('Bukan sputum. Sampel harus dahak yang dibatukkan dari saluran napas bawah.', 850, 210, 350, { size: 16, lh: 21 });
          panel(630, 340, 590, 190, { fill: '#2A1A24', stroke: C.warn });
          text('Kapan?', 654, 376, { size: 18, weight: 700, color: C.warn });
          // matahari terbit
          const sx = 760, sy = 480; ctx.save(); ctx.beginPath(); ctx.rect(690, 400, 140, 80); ctx.clip(); circle(sx, sy + 10 - 20 * Math.sin(tt) * 0.3, 44, '#FBBF24'); ctx.restore(); line(680, 480, 840, 480, '#FBBF24', 2);
          wrap('Pagi setelah bangun tidur', 870, 420, 330, { size: 20, weight: 700, lh: 26 });
        }
        if (k === 1) {
          const a = seg(p, 0.27, 0.45);
          text('Dahak sewaktu-pagi', 60, 166, { size: 20, weight: 800, color: C.rose });
          line(120, 300, 1160, 300, C.border, 4);
          const d = [[300, 'Hari 1: datang', 'SEWAKTU', 'Dahak ditampung saat pasien datang'], [880, 'Hari 2: esok pagi', 'PAGI', 'Dahak ditampung pagi setelah bangun']];
          d.forEach((q, i) => alpha(seg(p, 0.26 + i * 0.06, 0.32 + i * 0.06), () => {
            circle(q[0], 300, 14, C.maroon2, C.rose, 3);
            text(q[1], q[0], 260, { size: 17, weight: 700, align: 'center' });
            pill(q[2], q[0], 200, { align: 'center', size: 15, fill: '#2A1A24', stroke: C.rose });
            pot(q[0], 400, 0.5, '#E5E7B0');
            text(q[3], q[0], 476, { size: 14, color: C.sub, align: 'center' });
          }));
          const mx = lerp(300, 880, ((tt * 0.3) % 1)); alpha(a, () => circle(mx, 300, 6, C.rose));
          alpha(seg(p, 0.38, 0.46), () => {
            panel(440, 330, 300, 120, { fill: C.panel2, stroke: C.maroon2 });
            text('Dahak diperiksa', 590, 362, { size: 15, weight: 700, color: C.rose, align: 'center' });
            text('TCM → diagnosis', 590, 396, { size: 17, weight: 700, align: 'center' });
            text('BTA → pemantauan', 590, 428, { size: 17, weight: 700, align: 'center' });
          });
        }
        if (k === 2) {
          pot(160, 340, 0.5, '#E5E7B0');
          text('sampel sputum', 160, 420, { size: 14, color: C.sub, align: 'center' });
          arrow(220, 300, 400, 230, { color: C.rose, lw: 3, p: seg(p, 0.52, 0.6) });
          arrow(220, 360, 400, 430, { color: C.rose, lw: 3, p: seg(p, 0.55, 0.63) });
          alpha(seg(p, 0.56, 0.64), () => {
            card(410, 150, 810, 170, 'Identifikasi kuman', 'Kuman apa penyebabnya? Misalnya bakteri pneumonia atau M. tuberculosis.', { on: true, ts: 20, bs: 16 });
            const types = ['Bakteri pneumonia', 'M. tuberculosis (BTA)'];
            types.forEach((s, i) => pill(s, 430 + i * 240, 268, { size: 13, fill: C.panel, stroke: C.border }));
          });
          alpha(seg(p, 0.6, 0.68), () => {
            card(410, 350, 810, 170, 'Sensitivitas antibiotik', 'Obat mana yang masih mempan terhadap kuman itu. Pada TB: biakan untuk uji kepekaan obat, TCM untuk resistensi rifampisin.', { on: true, col: C.ok, ts: 20, bs: 16 });
          });
        }
        if (k === 3) {
          const R = [['NEGATIF', 'Tidak ditemukan kuman', C.ok, 0], ['POSITIF', 'Kuman ditemukan (BTA merah)', C.bad, 8], ['KONTAMINAN', 'Sampel tercemar, hasil tidak bisa dipakai', C.warn, -1]];
          R.forEach((r, i) => alpha(seg(p, 0.76 + i * 0.04, 0.82 + i * 0.04), () => {
            const x = 40 + i * 410;
            panel(x, 140, 390, 290, { fill: C.panel, stroke: r[2] });
            text(r[0], x + 195, 176, { size: 20, weight: 800, color: r[2], align: 'center' });
            if (r[3] >= 0) field(x + 195, 280, 74, r[3], 7 + i * 5);
            else { field(x + 195, 280, 74, 0, 19); for (let j = 0; j < 14; j++) circle(x + 150 + (j * 37) % 90, 240 + (j * 53) % 80, 5, '#A3E635'); }
            text(r[1], x + 195, 400, { size: 15, align: 'center' });
          }));
          alpha(seg(p, 0.88, 0.94), () => {
            panel(40, 446, 1180, 76, { fill: '#2A1A24', stroke: C.maroon2 });
            text('BTA mikroskopis butuh ±5.000–10.000 basil/mL dahak supaya basilnya terlihat.', 64, 478, { size: 17, weight: 700 });
            text('Coba geser jumlahnya sendiri di scene terakhir.', 64, 504, { size: 14, color: C.sub });
          });
        }
      }
    },
    {
      title: 'Coba sendiri: pilih tes yang tepat', dur: 6, interactive: true,
      caps: 'Baca kasusnya, lalu klik tes yang paling tepat di kiri. Tiap tes menjawab pertanyaan yang berbeda: ada untuk diagnosis, pemantauan, uji kepekaan obat, tes infeksi, dan biopsi.',
      ask: 'Tes apa untuk diagnosis utama TB, dan tes apa untuk tahu seseorang terinfeksi (laten)?',
      init(S) { S.ci = 0; S.pk = null; S.ok = {}; },
      draw(G, p, t, S) {
        const cs = CASES[S.ci];
        text('Pilih tes', 60, 158, { size: 15, weight: 700, color: C.sub });
        TESTS.forEach((ts, i) => {
          const y = 170 + i * 60;
          const st = S.pk === ts.k ? (ts.k === cs[1] ? 'ok' : 'bad') : null;
          const f = st === 'ok' ? rgba(C.ok, 0.22) : st === 'bad' ? rgba(C.bad, 0.22) : null;
          if (ui.button('t' + i, 40, y, 330, 50, ts.n, { size: 15, fill: f, stroke: st === 'ok' ? C.ok : st === 'bad' ? C.bad : null })) { if (!(S.pk && S.pk === cs[1])) S.pk = ts.k; }
        });
        // progress
        CASES.forEach((c, i) => circle(430 + i * 26, 160, 8, S.ok[i] ? C.ok : i === S.ci ? C.maroon2 : C.panel, C.border, 1.5));
        text('Kasus ' + (S.ci + 1) + ' dari ' + CASES.length, 600, 165, { size: 14, color: C.sub });
        panel(400, 184, 820, 120, { fill: '#2A1A24', stroke: C.maroon2 });
        wrap(cs[0], 424, 204, 772, { size: 19, weight: 600, lh: 26 });
        if (S.pk) {
          const ts = TESTS.find(x => x.k === S.pk); const ok = S.pk === cs[1];
          if (ok) S.ok[S.ci] = true;
          panel(400, 320, 820, 150, { fill: C.panel2, stroke: ok ? C.ok : C.bad });
          text(ok ? 'Tepat: ' + ts.n : 'Belum tepat: ' + ts.n, 424, 352, { size: 18, weight: 800, color: ok ? C.ok : C.bad });
          text('Yang dinilai:', 424, 384, { size: 14, weight: 700, color: C.sub }); text(ts.what, 530, 384, { size: 15 });
          text('Catatan:', 424, 412, { size: 14, weight: 700, color: C.sub }); wrap(ts.note, 530, 398, 670, { size: 15, lh: 20 });
          if (!ok) text('Coba tes lain: tes ini tidak menjawab kebutuhan kasus.', 424, 456, { size: 14, color: C.warn });
          if (ok && ui.button('cn', 1040, 480, 180, 44, S.ci < CASES.length - 1 ? 'Kasus berikutnya' : 'Ulangi dari awal', { active: true, size: 14 })) {
            if (S.ci < CASES.length - 1) S.ci++; else { S.ci = 0; S.ok = {}; }
            S.pk = null;
          }
        } else {
          wrap('Klik salah satu tes di kiri. Hasil pemilihan akan menampilkan apa yang dinilai tes itu dan catatannya.', 424, 340, 772, { size: 15, color: C.sub });
        }
      }
    },
    {
      title: 'Coba sendiri: baca hasil Mantoux dan BTA', dur: 6, interactive: true,
      caps: 'Kiri: geser hasil Mantoux (mm) dan nyalakan HIV/imunosupresi; batas positifnya berubah. Kanan: geser jumlah basil per mL dahak, lihat kapan BTA mulai terlihat di mikroskop.',
      ask: 'Batas Mantoux positif (biasa vs HIV), dan butuh berapa basil/mL supaya BTA terlihat?',
      init(S) { S.hiv = false; ui.set('mtx', 7); ui.set('bta', 2000); },
      draw(G, p, t, S) {
        // Mantoux
        panel(40, 136, 590, 394, { fill: C.panel });
        text('Tes tuberkulin (Mantoux)', 64, 168, { size: 18, weight: 700, color: C.rose });
        const v = ui.slider('mtx', 64, 180, 300, 0, 20, 7, { step: 1, label: 'Hasil Mantoux', fmt: x => Math.round(x) + ' mm' });
        if (ui.button('hiv', 390, 186, 216, 40, S.hiv ? 'HIV / imunosupresi: YA' : 'HIV / imunosupresi: TIDAK', { active: S.hiv, size: 13 })) S.hiv = !S.hiv;
        const cut = S.hiv ? 5 : 10; const pos = v >= cut;
        // lengan
        rr(70, 250, 300, 150, 70); ctx.fillStyle = '#C08A6E'; ctx.fill();
        const r = 4 + v * 3.2; circle(220, 325, r, rgba(pos ? '#F87171' : '#FBBF24', 0.55), pos ? C.bad : C.warn, 2);
        // penggaris
        line(220 - r, 420, 220 + r, 420, C.text, 2); line(220 - r, 412, 220 - r, 428, C.text, 2); line(220 + r, 412, 220 + r, 428, C.text, 2);
        text(Math.round(v) + ' mm', 220, 446, { size: 14, weight: 700, align: 'center' });
        // skala batas
        panel(390, 250, 216, 150, { fill: C.panel2, shadow: false });
        text('Batas positif', 498, 278, { size: 14, weight: 700, color: C.sub, align: 'center' });
        text('≥ ' + cut + ' mm', 498, 320, { size: 30, weight: 800, align: 'center', color: C.rose });
        text(S.hiv ? 'HIV / imunosupresi' : 'orang pada umumnya', 498, 352, { size: 13, color: C.sub, align: 'center' });
        text(S.hiv ? '(umumnya ≥ 10 mm)' : '(HIV: ≥ 5 mm)', 498, 378, { size: 13, color: C.dim, align: 'center' });
        panel(64, 462, 542, 56, { fill: pos ? '#3B0D0D' : '#2A2410', stroke: pos ? C.bad : C.warn, shadow: false });
        text(pos ? 'POSITIF: ada infeksi M. tuberculosis' : 'NEGATIF menurut batas ini', 84, 486, { size: 15, weight: 800, color: pos ? C.bad : C.warn });
        text(pos ? 'Bisa laten atau aktif; tidak membedakan keduanya.' : 'Batas positif tergantung status imun pasien.', 84, 506, { size: 13, color: C.sub });
        // BTA
        panel(650, 136, 570, 394, { fill: C.panel });
        text('Mikroskopis BTA (Ziehl–Neelsen)', 674, 168, { size: 18, weight: 700, color: C.rose });
        const b = ui.slider('bta', 674, 180, 520, 0, 20000, 2000, { step: 500, label: 'Jumlah basil per mL dahak', fmt: x => Math.round(x).toLocaleString('id-ID') + '/mL', bands: [[0, 5000, '#64748B'], [5000, 10000, '#FBBF24'], [10000, 20000, '#F87171']] });
        const seen = b < 5000 ? 0 : b < 10000 ? Math.round(lerp(1, 4, (b - 5000) / 5000)) : Math.round(lerp(5, 14, (b - 10000) / 10000));
        field(800, 360, 110, seen, 23);
        text('lapang pandang', 800, 494, { size: 13, color: C.sub, align: 'center' });
        const st = b < 5000 ? ['Belum terlihat', 'Basil terlalu sedikit untuk dilihat mikroskop: BTA bisa negatif walau kuman ada.', C.sub] : b < 10000 ? ['Di ambang batas', 'Kisaran ±5.000–10.000 basil/mL: basil mulai bisa terlihat.', C.warn] : ['Terlihat merah', 'Basil cukup banyak: BTA tampak merah (positif).', C.bad];
        panel(940, 250, 260, 230, { fill: C.panel2, stroke: st[2], shadow: false });
        text(st[0], 960, 282, { size: 17, weight: 800, color: st[2] });
        wrap(st[1], 960, 296, 224, { size: 14, lh: 19 });
        wrap('Ingat: TCM = diagnosis utama; BTA = pemantauan.', 960, 410, 224, { size: 12, lh: 16, color: C.sub });
      }
    }
  ],
  quiz: [
    { q: 'Menurut data 2024, Indonesia menyumbang berapa persen kasus TB dunia dan berada di peringkat berapa?', o: ['±10%, peringkat 2 dunia', '±25%, peringkat 1 dunia', '±67%, peringkat 1 dunia', '±5,8%, peringkat 8 dunia', '±41%, peringkat 3 dunia'], a: 0,
      ex: ['Indonesia ±10% kasus dunia dan peringkat 2, di bawah India.', '25% dan peringkat 1 itu India, bukan Indonesia.', '67% adalah gabungan delapan negara, bukan satu negara.', '5,8% adalah proporsi pasien TB yang hidup dengan HIV.', '41% adalah kasus tidak terlaporkan Indonesia tahun 2017.'] },
    { q: 'Kompleks Ghon pada infeksi TB primer terdiri atas…', o: ['Fokus Ghon di paru + KGB hilus yang ikut terkena', 'Fokus Ghon saja', 'Kavitas apeks + efusi pleura', 'Granuloma di lidah + KGB leher', 'Sel datia Langhans + nekrosis kaseosa'], a: 0,
      ex: ['Fokus Ghon (lesi awal paru) ditambah KGB hilus disebut kompleks Ghon.', 'Fokus Ghon saja baru lesi di paru, belum melibatkan KGB hilus.', 'Kavitas apeks adalah temuan rontgen, bukan komponen kompleks Ghon.', 'Lidah dan KGB leher bukan bagian infeksi primer paru.', 'Itu isi histologi tuberkel, bukan definisi kompleks Ghon.'] },
    { q: 'Dari orang yang terinfeksi M. tuberculosis, berapa yang menjadi TB laten dan berapa risiko reaktivasi seumur hidup?', o: ['±90% laten; reaktivasi ±5–10% seumur hidup', '±10% laten; reaktivasi ±90%', '±50% laten; reaktivasi ±50%', 'Semua langsung TB aktif', '±90% laten; reaktivasi tidak pernah terjadi'], a: 0,
      ex: ['Sekitar 90% jadi LTBI; ±5–10% reaktivasi seumur hidup, tertinggi 2 tahun pertama.', 'Terbalik: mayoritas justru laten, reaktivasi hanya sebagian kecil.', 'Angka 50% tidak sesuai materi.', 'Hanya sebagian kecil yang sakit primer; sebagian besar laten.', 'Reaktivasi tetap bisa terjadi, apalagi dengan HIV, diabetes, steroid.'] },
    { q: 'Paduan terapi untuk TB laten (LTBI) adalah…', o: ['Isoniazid 6 bulan atau H + R 3 bulan', '2 bulan HRZE lalu 4 bulan HR', 'Tidak perlu terapi apa pun', 'Etambutol saja 1 bulan', 'Vankomisin oral 10 hari'], a: 0,
      ex: ['LTBI: isoniazid 6 bulan atau isoniazid + rifampisin 3 bulan.', 'Itu paduan OAT untuk TB aktif, bukan LTBI.', 'Materi mencantumkan terapi LTBI, jadi tetap ada pilihan terapi.', 'Etambutol saja tidak tercantum sebagai terapi LTBI.', 'Vankomisin oral tidak tercantum sebagai terapi TB di materi.'] },
    { q: 'Inti sel datia Langhans pada tuberkel tersusun…', o: ['Seperti tapal kuda di tepi sel', 'Satu inti besar di tengah', 'Tidak punya inti', 'Seperti mata burung hantu', 'Berderet di pusat nekrosis'], a: 0,
      ex: ['Sel datia Langhans: banyak inti tersusun seperti tapal kuda di tepi.', 'Satu inti di tengah bukan ciri sel datia yang berinti banyak.', 'Sel datia justru punya banyak inti.', 'Bentuk mata burung hantu tidak dibahas untuk sel datia Langhans.', 'Pusat granuloma berisi nekrosis kaseosa, bukan deretan inti.'] },
    { q: 'Yang termasuk diagnosis banding granuloma (selain TB) menurut materi adalah…', o: ['Sarkoidosis', 'Kandidiasis pseudomembran', 'Stomatitis aftosa rekuren', 'Herpes labialis', 'Ulkus traumatik'], a: 0,
      ex: ['Sarkoidosis termasuk granuloma lain, juga Crohn, jamur dalam, sifilis.', 'Kandidiasis pseudomembran tidak tercantum sebagai granuloma lain.', 'Stomatitis aftosa tidak tercantum dalam DD granuloma.', 'Herpes labialis tidak termasuk daftar granuloma lain.', 'Ulkus traumatik tidak tercantum dalam DD granuloma.'] },
    { q: 'Pasien dengan lesi mulut yang dicurigai TB sebaiknya diperiksa lanjut dengan…', o: ['Rontgen toraks dan pemeriksaan dahak', 'Spirometri saja', 'Tidak perlu, cukup obat kumur', 'Tes darah lengkap saja', 'Langsung dicabut giginya'], a: 0,
      ex: ['TB oral sekunder berasal dari TB paru, jadi cek paru (rontgen) dan dahak.', 'Spirometri menilai obstruksi, tidak mencari TB paru.', 'Lesi curiga TB perlu dicari sumbernya di paru, bukan diabaikan.', 'Darah lengkap tidak tercantum di alur diagnosis TB.', 'Tindakan elektif justru ditunda dan pasien dirujuk.'] },
    { q: 'Dahak sewaktu-pagi berarti…', o: ['Dahak ditampung saat pasien datang dan esok paginya', 'Dahak diambil dua kali pada malam hari', 'Air liur ditampung pagi hari', 'Dahak diambil sekali saja kapan saja', 'Dahak diambil setelah makan siang'], a: 0,
      ex: ['Sewaktu = saat datang, pagi = esok pagi setelah bangun.', 'Malam hari tidak sesuai; yang diminta saat datang dan pagi.', 'Air liur bukan sputum; harus dahak dari saluran napas bawah.', 'Sewaktu-pagi berarti dua sampel, bukan sekali.', 'Waktu terbaik pagi setelah bangun, bukan setelah makan siang.'] },
    { q: 'Kontak serumah pasien TB, tanpa gejala, ingin diketahui apakah ia sudah terinfeksi. Tes yang tepat adalah…', o: ['Mantoux / IGRA', 'Mikroskopis BTA', 'Biopsi lesi oral', 'Biakan LJ/MGIT', 'TCM dari dahak'], a: 0,
      ex: ['Mantoux/IGRA menilai infeksi M. tuberculosis, laten atau aktif.', 'BTA mencari basil di dahak; tidak menilai infeksi laten.', 'Tidak ada lesi oral yang perlu dibiopsi.', 'Biakan untuk pertumbuhan kuman dan uji kepekaan, bukan skrining infeksi laten.', 'TCM untuk diagnosis TB dari dahak, bukan menilai infeksi laten.'] },
    { q: 'Pasien HIV dengan hasil Mantoux 7 mm. Bagaimana membacanya, dan berapa basil/mL yang dibutuhkan agar BTA terlihat?', o: ['Positif (batas ≥5 mm pada HIV); BTA butuh ±5.000–10.000 basil/mL', 'Negatif (batas ≥10 mm); BTA butuh ±50 basil/mL', 'Positif dan pasti TB aktif; BTA selalu terlihat', 'Negatif karena HIV; BTA butuh ±1 juta basil/mL', 'Tidak bisa dibaca; BTA tidak perlu dahak'], a: 0,
      ex: ['Pada HIV/imunosupresi batasnya ≥5 mm; BTA butuh ±5.000–10.000 basil/mL.', 'Batas ≥10 mm berlaku untuk orang umum, bukan pasien HIV.', 'Mantoux positif = terinfeksi; bisa laten atau aktif.', 'HIV justru menurunkan batas positif menjadi ≥5 mm.', 'Mantoux tetap dibaca dalam mm; BTA diperiksa dari dahak.'] }
  ]
});
