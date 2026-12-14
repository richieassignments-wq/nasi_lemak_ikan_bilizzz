const { C, ctx, ui, text, wrap, wrapLines, measure, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, person, mouth, tooth } = G;

function card(x, y, w, h, title, body, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.fill || (o.on ? '#2A1A24' : C.panel), stroke: o.stroke || (o.on ? (o.col || C.maroon2) : C.border) });
  text(title, x + 16, y + 26, { size: o.ts || 15, weight: 700, color: o.col || C.rose });
  if (body) wrap(body, x + 16, y + 38, w - 32, { size: o.bs || 13, lh: (o.bs || 13) + 5, color: o.bc || C.text });
}
function bullets(list, x, y, w, o) {
  o = o || {}; const size = o.size || 15, lh = o.lh || size + 5;
  list.forEach((l, i) => { alpha(o.a ? o.a(i) : 1, () => { circle(x + 5, y + size * 0.6, 4, o.dot || C.maroon2); }); const hh = wrapLines(l, w - 18, size).length * lh; alpha(o.a ? o.a(i) : 1, () => wrap(l, x + 18, y, w - 18, { size, lh, color: o.color })); y += hh + (o.gap || 6); });
  return y;
}
function flow(list, x, y, maxW, o) {
  o = o || {}; let cx = x, cy = y; const size = o.size || 14, gap = 8, ph = size + 12;
  list.forEach(s => { const w = measure(s, size, 600) + 22; if (cx + w > x + maxW) { cx = x; cy += ph + gap; } pill(s, cx, cy, { size, fill: o.fill || '#3B1220', stroke: o.stroke || C.maroon2, color: o.color }); cx += w + gap; });
  return cy + ph;
}
function hexG(x, y, r, col) { ctx.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2 + Math.PI / 6; j ? ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = col || '#FBBF24'; ctx.fill(); }
function bottle(x, y, w, h, name, col, on) {
  rr(x + w * 0.3, y, w * 0.4, 12, 3); ctx.fillStyle = on ? col : '#475569'; ctx.fill();
  rr(x, y + 12, w, h - 12, 10); ctx.fillStyle = on ? rgba(col, 0.22) : 'rgba(51,65,85,0.35)'; ctx.fill(); ctx.strokeStyle = on ? col : C.border; ctx.lineWidth = 1.5; ctx.stroke();
  const ls = wrapLines(name, w - 14, 14, 700); ls.forEach((l, i) => text(l, x + w / 2, y + 12 + (h - 12) / 2 - (ls.length - 1) * 9 + i * 18 + 5, { size: 14, weight: 700, align: 'center', color: on ? C.text : C.dim }));
}
function flame(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s * (1 + 0.12 * Math.sin(t * 9 + x)));
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(14, -6, 9, 6); ctx.quadraticCurveTo(0, 14, -9, 6); ctx.quadraticCurveTo(-14, -6, 0, -22); ctx.fillStyle = '#F97316'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(6, 0, 4, 5); ctx.quadraticCurveTo(0, 9, -4, 5); ctx.quadraticCurveTo(-6, 0, 0, -10); ctx.fillStyle = '#FDE047'; ctx.fill();
  ctx.restore();
}
function kidney(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(30, -34, 34, 30, 2, 30); ctx.bezierCurveTo(-14, 30, -10, 10, -4, 4); ctx.bezierCurveTo(2, -2, -14, -10, -10, -20); ctx.bezierCurveTo(-8, -26, -4, -30, 0, -30); ctx.fillStyle = col || '#B4536A'; ctx.fill(); ctx.restore(); }
function cross(x, y, r, col) { line(x - r, y - r, x + r, y + r, col || C.bad, 4); line(x + r, y - r, x - r, y + r, col || C.bad, 4); }

const TYPES = [['Tipe 1', '#60A5FA'], ['Tipe 2', '#FBBF24'], ['Gestasional', '#F472B6']];
const CLUES = [
  ['Genetik HLA-DR3/DR4', 'HLA-DR3/DR4', 0, 'Faktor genetik khas DM tipe 1, bersama virus dan penyakit autoimun lain.'],
  ['Pernah infeksi virus', 'Virus', 0, 'Virus termasuk faktor risiko DM tipe 1 (bersama genetik HLA-DR3/DR4 dan autoimun lain).'],
  ['Punya penyakit autoimun lain', 'Autoimun lain', 0, 'DM tipe 1 sendiri autoimun, jadi penyakit autoimun lain jadi faktor risikonya.'],
  ['Subtipe fulminan (muncul cepat dan berat)', 'Subtipe fulminan', 0, 'Subtipe DM tipe 1: autoimun, idiopatik, fulminan.'],
  ['Fase subklinis lama, gejala biasanya < 25 tahun', 'Subklinis lama, < 25 th', 0, 'Onset tipe 1: biasanya < 25 tahun, dengan fase subklinis (belum bergejala) yang lama.'],
  ['PCOS (sindrom ovarium polikistik)', 'PCOS', 1, 'PCOS masuk faktor risiko DM tipe 2, bareng obesitas, hipertensi, dislipidemia.'],
  ['Dislipidemia (lemak darah abnormal)', 'Dislipidemia', 1, 'Dislipidemia faktor risiko DM tipe 2.'],
  ['Kurang gerak dan hipertensi', 'Kurang gerak, hipertensi', 1, 'Kurang gerak dan hipertensi termasuk faktor risiko DM tipe 2.'],
  ['Dewasa > 30 tahun, muncul bertahap dalam bulan–tahun', '> 30 th, bertahap', 1, 'Onset tipe 2: dewasa > 30 tahun, bertahap bulan–tahun.'],
  ['Skrining dianjurkan sejak usia ≥ 45 tahun', 'Skrining ≥ 45 th', 1, 'Catatan tipe 2: skrining sejak ≥ 45 tahun.'],
  ['Usia ibu', 'Usia ibu', 2, 'Usia ibu faktor risiko DM gestasional (bersama obesitas dan riwayat keluarga).'],
  ['Pertama terdiagnosis di trimester 2–3', 'Trimester 2–3', 2, 'DM gestasional pertama terdiagnosis trimester 2–3 kehamilan.'],
  ['30–50% berubah jadi DM tipe 2 dalam 10 tahun', '30–50% → T2DM', 2, 'Catatan DM gestasional: 30–50% menjadi DM tipe 2 dalam 10 tahun.']
];
const DRUGS = [
  ['Metformin (biguanid)', 'Mual, diare, nyeri perut; asidosis laktat jarang', '#34D399'],
  ['Sulfonilurea, glinid', 'Hipoglikemia, berat badan naik', '#F87171'],
  ['Tiazolidindion', 'Retensi cairan, edema, memperberat gagal jantung', '#60A5FA'],
  ['Penghambat α-glukosidase', 'Kembung, diare, mual', '#A3E635'],
  ['DPP-4 inhibitor', 'Sakit kepala, ISPA', '#C084FC'],
  ['GLP-1 agonis', 'Mual, muntah, diare', '#FBBF24']
];
const CASES = [
  ['Gula darahnya anjlok waktu menunggu di klinik. Belakangan berat badannya juga naik.', 1],
  ['Kakinya bengkak (edema) karena cairan tertahan, dan gagal jantungnya makin berat.', 2],
  ['Sering sakit kepala dan gampang kena ISPA (infeksi saluran pernapasan atas).', 4],
  ['Mual, diare, nyeri perut. Dokternya pernah bilang ada efek langka: asidosis laktat.', 0],
  ['Perutnya kembung, ditambah diare dan mual.', 3],
  ['Mual sampai muntah, juga diare.', 5]
];
const FIND = [
  ['vital', 'Tanda vital', 'TD, nadi, napas, suhu: diukur pada setiap pasien DM sebelum tindakan.'],
  ['glu', 'Glukosa pra-perawatan', 'Idealnya 100–180 mg/dL sebelum perawatan.'],
  ['umum', 'Kondisi umum', 'Cari dehidrasi, bau aseton (napas berbau seperti buah/aseton), dan berat badan yang berubah.'],
  ['kering', 'Mulut kering', 'Mukosa kering, saliva sedikit: temuan intraoral pada DM.'],
  ['kand', 'Kandidiasis', 'Plak putih infeksi jamur Candida di dalam mulut.'],
  ['ulkus', 'Ulkus lama', 'Luka (ulkus) yang lama sembuh.'],
  ['ging', 'Gingivitis', 'Gusi merah dan meradang.'],
  ['abses', 'Abses berulang', 'Abses (kantong nanah) di gusi yang kambuh berulang.'],
  ['goyang', 'Gigi goyang', 'Gigi terasa goyang: temuan intraoral.'],
  ['fisur', 'Lidah fisur/geografik', 'Lidah fisur (beralur dalam) atau geografik (bercak seperti peta).'],
  ['papila', 'Atrofi papila', 'Papila lidah menipis/hilang, lidah tampak licin.'],
  ['sial', 'Sialadenosis', 'Kelenjar ludah membesar: temuan ekstraoral.'],
  ['limfa', 'Limfadenopati', 'Kelenjar getah bening leher membesar: temuan ekstraoral.']
];

defineModule({
  code: 'SK10-D', sk: 10, skName: 'DM, epilepsi, endokrin',
  title: 'Diabetes melitus lebih dalam: tipe, pemeriksaan, obat, dan bedah',
  scenes: [
    {
      title: 'Klasifikasi DM: onset, faktor risiko, catatan', dur: 18,
      caps: [
        'Proporsi dan mekanisme tiap tipe sudah dibahas di modul SK10-A. Di sini kita dalami bagian yang belum: kapan muncul (onset), faktor risiko, dan catatan penting tiap tipe.',
        'Tipe 1: biasanya < 25 tahun, dengan fase subklinis (belum bergejala) yang lama. Faktor risiko: genetik HLA-DR3/DR4, virus, autoimun lain. Subtipe: autoimun, idiopatik (tak diketahui sebabnya), fulminan.',
        'Tipe 2: dewasa > 30 tahun, berkembang bertahap dalam bulan–tahun. Risiko: obesitas, kurang gerak, hipertensi, dislipidemia (lemak darah abnormal), PCOS, keluarga. Skrining sejak ≥ 45 tahun.',
        'Gestasional: pertama terdiagnosis di trimester 2–3 kehamilan. Risiko: obesitas, usia ibu, riwayat keluarga. Catatan: 30–50% berubah jadi DM tipe 2 dalam 10 tahun.'
      ],
      ask: 'Sebutkan faktor risiko genetik DM tipe 1 dan tiga subtipenya.',
      draw(G, p) {
        const t = performance.now() / 1000; const k = Math.min(3, Math.floor(p * 4 * 0.999));
        panel(40, 132, 600, 404, { fill: C.panel2, shadow: false });
        const ax = a => 220 + a / 60 * 390;
        const rows = [192, 304, 416];
        rows.forEach((y, i) => {
          const on = k === 0 || k === i + 1;
          alpha(on ? 1 : 0.28, () => {
            text(TYPES[i][0], 60, y + 6, { size: 18, weight: 700, color: TYPES[i][1] });
            if (i < 2) {
              line(ax(0), y + 30, ax(60), y + 30, C.border, 1.5);
              [0, 15, 30, 45, 60].forEach(a => { line(ax(a), y + 26, ax(a), y + 34, C.border, 1.5); text(a + ' th', ax(a), y + 50, { size: 11, color: C.dim, align: 'center' }); });
            }
          });
        });
        // Tipe 1
        alpha(k === 0 || k === 1 ? 1 : 0.28, () => {
          const y = rows[0]; ctx.fillStyle = rgba('#60A5FA', 0.14); ctx.fillRect(ax(0), y - 30, ax(25) - ax(0), 56);
          text('< 25 th', ax(12.5), y - 18, { size: 12, color: '#93C5FD', align: 'center' });
          const a = k === 1 ? seg(p, 0.27, 0.42) : 1;
          line(ax(2), y + 6, lerp(ax(2), ax(19), a), y + 6, '#60A5FA', 3, [6, 6]);
          if (a > 0.95) { circle(ax(20), y + 6, 8 + (k === 1 ? Math.sin(t * 5) * 2 : 0), '#60A5FA'); text('gejala muncul', ax(20) + 14, y + 11, { size: 12, color: C.text }); }
          text('fase subklinis lama', ax(10), y - 3, { size: 11, color: C.sub, align: 'center' });
        });
        // Tipe 2
        alpha(k === 0 || k === 2 ? 1 : 0.28, () => {
          const y = rows[1]; ctx.fillStyle = rgba('#FBBF24', 0.12); ctx.fillRect(ax(30), y - 30, ax(60) - ax(30), 56);
          text('dewasa > 30 th', ax(45), y - 18, { size: 12, color: '#FDE68A', align: 'center' });
          const a = k === 2 ? seg(p, 0.52, 0.68) : 1; const n = Math.round(a * 28);
          for (let i = 0; i < n; i++) { ctx.fillStyle = rgba('#FBBF24', 0.15 + i / 28 * 0.8); ctx.fillRect(ax(30 + i), y, ax(1) - ax(0) - 1, 12); }
          text('bertahap, bulan–tahun', ax(30) + 2, y - 4, { size: 11, color: C.sub });
          line(ax(45), y - 2, ax(45), y + 16, C.rose, 2); text('skrining ≥ 45', ax(45) + 6, y + 25, { size: 11, weight: 700, color: C.rose });
        });
        // Gestasional
        alpha(k === 0 || k === 3 ? 1 : 0.28, () => {
          const y = rows[2];
          ['TM 1', 'TM 2', 'TM 3'].forEach((s, i) => { const hl = i > 0; rr(200 + i * 62, y - 16, 56, 34, 8); ctx.fillStyle = hl ? rgba('#F472B6', 0.35) : 'rgba(51,65,85,0.5)'; ctx.fill(); text(s, 228 + i * 62, y + 6, { size: 13, weight: 700, align: 'center', color: hl ? C.text : C.dim }); });
          text('terdiagnosis di trimester 2–3', 200, y + 40, { size: 11, color: C.sub });
          const a = k === 3 ? seg(p, 0.8, 0.9) : 1;
          arrow(392, y, 392 + 60 * a, y, { color: C.sub, p: 1 }); text('10 th', 422, y - 8, { size: 11, color: C.sub, align: 'center' });
          for (let i = 0; i < 10; i++) { const px = 478 + (i % 5) * 28, py = y - 4 + Math.floor(i / 5) * 40; person(px, py, 0.32, { color: i < 3 ? '#FBBF24' : i < 5 ? rgba('#FBBF24', 0.5) : '#475569', alpha: a }); }
          alpha(a, () => text('30–50% → DM tipe 2', 534, y + 72, { size: 12, weight: 700, color: '#FDE68A', align: 'center' }));
        });
        // panel kanan
        const X = 660, W = 560;
        if (k === 0) {
          card(X, 132, W, 404, 'Ringkasan dari SK10-A', '');
          [['Tipe 1', '5–10%', 'autoimun, insulin absolut hilang'], ['Tipe 2', '90–95%', 'resistensi insulin → sel β lelah'], ['Gestasional', '2–5% kehamilan', 'resistensi akibat hormon plasenta']].forEach((r, i) => { const y = 190 + i * 62; text(r[0], X + 20, y, { size: 17, weight: 700, color: TYPES[i][1] }); text(r[1], X + W - 20, y, { size: 14, weight: 700, color: C.warn, align: 'right' }); text(r[2], X + 20, y + 24, { size: 14, color: C.sub }); });
          text('Yang kita dalami sekarang:', X + 20, 396, { size: 15, weight: 700, color: C.rose });
          flow(['Onset', 'Faktor risiko', 'Subtipe & catatan'], X + 20, 414, W - 40, { size: 15 });
          return;
        }
        const D = [
          { risk: ['Genetik HLA-DR3/DR4', 'Virus', 'Autoimun lain'], onset: 'Biasanya < 25 tahun; subklinis lama', note: 'Subtipe:', chips: ['Autoimun', 'Idiopatik', 'Fulminan'] },
          { risk: ['Obesitas', 'Kurang gerak', 'Hipertensi', 'Dislipidemia', 'PCOS', 'Keluarga'], onset: 'Dewasa > 30 tahun; bertahap, bulan–tahun', note: 'Catatan:', chips: ['Skrining sejak ≥ 45 tahun'] },
          { risk: ['Obesitas', 'Usia ibu', 'Riwayat keluarga'], onset: 'Pertama terdiagnosis trimester 2–3', note: 'Catatan:', chips: ['30–50% → T2DM dalam 10 tahun'] }
        ][k - 1];
        const col = TYPES[k - 1][1];
        panel(X, 132, W, 404, { fill: '#2A1A24', stroke: col });
        text(TYPES[k - 1][0], X + 20, 168, { size: 24, weight: 800, color: col });
        text('Onset', X + 20, 204, { size: 13, weight: 700, color: C.sub }); text(D.onset, X + 20, 228, { size: 17 });
        text('Faktor risiko', X + 20, 268, { size: 13, weight: 700, color: C.sub });
        const yy = flow(D.risk, X + 20, 280, W - 40, { size: 15, fill: rgba(col, 0.18), stroke: col });
        text(D.note, X + 20, yy + 36, { size: 13, weight: 700, color: C.sub });
        flow(D.chips, X + 20, yy + 48, W - 40, { size: 15 });
        if (k === 1) wrap('Idiopatik = penyebab tidak diketahui. Fulminan = muncul cepat dan berat.', X + 20, 480, W - 40, { size: 13, color: C.sub, lh: 18 });
        if (k === 2) wrap('Dislipidemia = kadar lemak darah abnormal. PCOS = sindrom ovarium polikistik.', X + 20, 480, W - 40, { size: 13, color: C.sub, lh: 18 });
      }
    },
    {
      title: 'Coba sendiri: petunjuk ini milik tipe apa?', dur: 6, interactive: true,
      caps: 'Baca petunjuk di kartu, lalu klik kotak tipe DM yang cocok. Petunjuk yang benar akan masuk ke kotaknya. Kumpulkan semua 13 petunjuk.',
      ask: 'PCOS dan dislipidemia adalah faktor risiko DM tipe apa?',
      init(S) { S.ci = 0; S.pick = null; S.bins = [[], [], []]; S.score = 0; S.fly = 0; },
      draw(G, p, t, S) {
        const done = S.ci >= CLUES.length;
        const c = CLUES[Math.min(S.ci, CLUES.length - 1)];
        panel(40, 132, 760, 150, { fill: C.panel2, stroke: S.pick == null ? C.border : (S.pick === c[2] ? C.ok : C.bad) });
        if (!done) {
          text('Petunjuk ' + (S.ci + 1) + ' / ' + CLUES.length, 62, 162, { size: 13, weight: 700, color: C.sub });
          wrap(c[0], 62, 176, 716, { size: 24, weight: 700, lh: 30 });
          if (S.pick != null) wrap((S.pick === c[2] ? 'Benar. ' : 'Belum tepat, ini milik ' + TYPES[c[2]][0] + '. ') + c[3], 62, 240, 600, { size: 14, lh: 18, color: S.pick === c[2] ? C.ok : C.bad });
          if (S.pick != null && ui.button('nx', 670, 236, 116, 36, 'Lanjut', { active: true, size: 14 })) { S.ci++; S.pick = null; }
        } else {
          text('Selesai! Skor: ' + S.score + ' / ' + CLUES.length, 62, 190, { size: 26, weight: 800, color: S.score >= 11 ? C.ok : C.warn });
          wrap('Perhatikan: obesitas dan riwayat keluarga muncul di tipe 2 DAN gestasional, jadi bukan petunjuk pembeda.', 62, 212, 600, { size: 15, lh: 20, color: C.sub });
          if (ui.button('rst', 660, 236, 126, 36, 'Ulangi', { size: 14 })) { S.ci = 0; S.pick = null; S.bins = [[], [], []]; S.score = 0; }
        }
        TYPES.forEach((ty, i) => {
          const X = 40 + i * 258, Y = 298, Wd = 244;
          panel(X, Y, Wd, 238, { fill: C.panel, stroke: ty[1], shadow: false });
          if (ui.button('b' + i, X + 10, Y + 10, Wd - 20, 40, ty[0], { size: 16, disabled: done || S.pick != null, stroke: ty[1], fill: rgba(ty[1], 0.18) })) {
            S.pick = i; if (i === c[2]) S.score++; S.bins[c[2]].push(S.ci); S.fly = performance.now();
          }
          S.bins[i].forEach((ci, j) => {
            const last = j === S.bins[i].length - 1 && S.pick != null; const a = last ? clamp((performance.now() - S.fly) / 400, 0, 1) : 1;
            const py = lerp(220, Y + 60 + j * 34, a);
            alpha(a, () => { rr(X + 10, py, Wd - 20, 28, 14); ctx.fillStyle = rgba(ty[1], 0.25); ctx.fill(); text(CLUES[ci][1], X + Wd / 2, py + 19, { size: 13, weight: 600, align: 'center' }); });
          });
        });
        panel(830, 132, 390, 404, { fill: C.panel });
        text('Kunci cepat', 852, 164, { size: 17, weight: 700, color: C.rose });
        bullets(['Tipe 1: genetik HLA-DR3/DR4, virus, autoimun lain; < 25 tahun; subtipe autoimun, idiopatik, fulminan', 'Tipe 2: obesitas, kurang gerak, hipertensi, dislipidemia, PCOS, keluarga; > 30 tahun; skrining ≥ 45', 'Gestasional: obesitas, usia ibu, riwayat keluarga; trimester 2–3; 30–50% → T2DM'], 852, 184, 350, { size: 14, lh: 19, gap: 14, a: i => S.ci > 4 || done ? 1 : 0.15 });
        if (!done && S.ci <= 4) wrap('(Kunci terbuka setelah 5 petunjuk. Coba dulu dari ingatan.)', 852, 470, 350, { size: 13, color: C.dim, lh: 17 });
      }
    },
    {
      title: 'Pemeriksaan subjektif: anamnesis pasien DM', dur: 15,
      caps: [
        'Pemeriksaan subjektif = anamnesis (tanya-jawab dengan pasien). Pertanyaan pembuka yang menentukan arah: pasien sudah tahu dirinya diabetes atau belum?',
        'Sudah DM: tanya sejak kapan, tipe apa, obat atau insulin apa; gula darah terakhir dan biasanya; seberapa sering cek gula dan kontrol ke dokter; serta gejala saat ini.',
        'Belum DM: cari gejala dan tanda diabetes, orang tua yang diabetes, riwayat melahirkan bayi > 4 kg atau keguguran, obesitas, dan usia > 40 tahun.'
      ],
      ask: 'Pada pasien belum terdiagnosis DM, riwayat apa saja yang perlu ditanyakan?',
      draw(G, p) {
        const t = performance.now() / 1000; const k = Math.min(2, Math.floor(p * 3 * 0.999));
        person(110, 250, 1.2, { color: '#94A3B8' }); text('dokter gigi', 110, 300, { size: 13, color: C.sub, align: 'center' });
        person(110, 440, 1.2, { color: '#F9A8D4' }); text('pasien', 110, 490, { size: 13, color: C.sub, align: 'center' });
        panel(200, 160, 300, 84, { fill: '#0F172A', stroke: C.maroon2 });
        wrap('"Bapak/Ibu sudah pernah didiagnosis diabetes?"', 216, 176, 270, { size: 16, lh: 22, weight: 600 });
        const a1 = seg(p, 0.05, 0.2);
        arrow(500, 202, 500 + 90 * a1, 160, { color: '#60A5FA', p: 1, alpha: a1 }); arrow(500, 202, 500 + 90 * a1, 380, { color: '#F472B6', p: 1, alpha: a1 });
        const Q1 = ['Sejak kapan? Tipe apa? Obat/insulin apa?', 'Gula darah terakhir dan biasanya berapa?', 'Seberapa sering cek gula? Kunjungan ke dokter?', 'Gejala apa yang dirasakan sekarang?'];
        const Q2 = ['Ada gejala dan tanda diabetes?', 'Orang tua ada yang diabetes?', 'Pernah melahirkan bayi > 4 kg, atau keguguran?', 'Obesitas? Usia > 40 tahun?'];
        const box = (X, Y, title, col, Q, on, a0) => {
          panel(X, Y, 620, 186, { fill: on ? '#2A1A24' : C.panel, stroke: on ? col : C.border });
          text(title, X + 18, Y + 28, { size: 18, weight: 700, color: col });
          Q.forEach((q, i) => { const a = on ? seg(p, a0 + i * 0.05, a0 + i * 0.05 + 0.04) : (k > (col === '#60A5FA' ? 1 : 2) ? 1 : 0.25); alpha(a, () => { text('?', X + 26, Y + 62 + i * 34, { size: 16, weight: 800, color: col, align: 'center' }); text(q, X + 44, Y + 62 + i * 34, { size: 16 }); }); });
        };
        alpha(a1, () => {
          box(600, 134, 'Ya, sudah DM → gali kondisinya', '#60A5FA', Q1, k === 1, 0.36);
          box(600, 344, 'Belum → cari tanda dan faktor risiko', '#F472B6', Q2, k === 2, 0.7);
        });
        if (k === 0) { const b = 0.5 + 0.5 * Math.sin(t * 3); circle(500, 202, 8 + b * 3, rgba(C.maroon2, 0.6)); }
        if (k === 2) alpha(seg(p, 0.86, 0.95), () => { panel(200, 270, 360, 120, { fill: C.panel2, stroke: C.warn }); wrap('Bayi > 4 kg dan keguguran = riwayat yang perlu ditanyakan pada pasien yang belum terdiagnosis.', 216, 286, 330, { size: 14, lh: 19, color: '#FDE68A' }); });
        if (k === 1) alpha(seg(p, 0.55, 0.62), () => { panel(200, 270, 360, 120, { fill: C.panel2, stroke: '#60A5FA' }); wrap('Mulai dari pertanyaan ini, arah anamnesis ditentukan: sudah DM atau belum.', 216, 286, 330, { size: 14, lh: 19, color: '#BFDBFE' }); });
      }
    },
    {
      title: 'Coba sendiri: pemeriksaan objektif pasien DM', dur: 6, interactive: true,
      caps: 'Klik tombol "?" di tanda vital (kiri), di dalam mulut (tengah), dan di wajah-leher (kanan). Temukan semua 13 hal yang dicari pada pemeriksaan objektif pasien DM.',
      ask: 'Temuan ekstraoral apa yang dicari pada pasien DM?',
      init(S) { S.f = {}; S.last = null; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        const got = id => !!S.f[id];
        const hot = (id, x, y) => { if (ui.button('h' + id, x - 14, y - 14, 28, 28, got(id) ? '✓' : '?', { r: 14, size: 14, fill: got(id) ? rgba(C.ok, 0.85) : rgba(C.maroon2, 0.9), stroke: C.rose, color: '#0B1120' })) { S.f[id] = true; S.last = id; } };
        // kiri: tanda vital
        panel(40, 132, 300, 404, { fill: C.panel });
        text('Tanda vital & umum', 60, 164, { size: 17, weight: 700, color: C.rose });
        [['vital', 'Tanda vital'], ['glu', 'Glukosa pra-perawatan'], ['umum', 'Kondisi umum']].forEach((v, i) => {
          const y = 190 + i * 112; const on = got(v[0]);
          if (ui.button('v' + v[0], 60, y, 260, 40, v[1], { active: on, size: 14 })) { S.f[v[0]] = true; S.last = v[0]; }
          if (on) wrap(i === 0 ? 'TD, nadi, napas, suhu' : i === 1 ? 'Ideal 100–180 mg/dL' : 'Dehidrasi, bau aseton, BB berubah', 64, y + 48, 252, { size: 14, lh: 18, color: C.ok });
        });
        // tengah: mulut
        const mx = 700, my = 292, s = 0.82;
        const P = mouth(mx, my, s, { mucosa: got('kering') ? '#A3727A' : undefined, gingivaU: got('ging') ? '#E0525E' : undefined, tongue: got('papila') ? '#D98A92' : undefined });
        if (got('kand')) for (let i = 0; i < 7; i++) ellipse(P.palate[0] - 60 + i * 20, P.palate[1] + (i % 2) * 8 - 4, 8, 5, i, rgba('#F8FAFC', 0.9));
        if (got('ulkus')) { ellipse(P.lipL[0] + 40, P.lipL[1] - 6, 12, 7, 0, '#FDE68A', '#B91C3C', 2); }
        if (got('abses')) circle(P.gingL[0] + 10, P.gingL[1] + 8, 9, '#FACC15', '#B45309', 2);
        if (got('fisur')) { ctx.save(); ctx.strokeStyle = 'rgba(60,10,20,0.7)'; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(P.tongue[0] - 30 + i * 18, P.tongue[1] - 22); ctx.quadraticCurveTo(P.tongue[0] - 22 + i * 18, P.tongue[1], P.tongue[0] - 32 + i * 18, P.tongue[1] + 20); ctx.stroke(); } ctx.restore(); }
        if (got('goyang')) { const dx = Math.sin(tt * 10) * 2; rr(mx + 48 * s - 10 + dx, my - 74 * s, 20, 24, 5); ctx.fillStyle = '#EEE8DC'; ctx.fill(); ctx.strokeStyle = C.bad; ctx.lineWidth = 2; ctx.stroke(); }
        hot('kering', P.buccal[0] + 6, P.buccal[1]);
        hot('kand', P.palate[0], P.palate[1] - 2);
        hot('ulkus', P.lipL[0] + 40, P.lipL[1] - 4);
        hot('ging', P.gingU[0], P.gingU[1] - 4);
        hot('abses', P.gingL[0] + 10, P.gingL[1] + 8);
        hot('goyang', mx + 48 * s, my - 62 * s);
        hot('fisur', P.tongue[0] - 40, P.tongue[1]);
        hot('papila', P.tongueR[0] + 12, P.tongueR[1] - 4);
        text('Intraoral', mx, 140 + 14, { size: 15, weight: 700, color: C.rose, align: 'center' });
        // kanan: wajah-leher
        panel(1000, 132, 220, 260, { fill: C.panel });
        text('Ekstraoral', 1110, 160, { size: 15, weight: 700, color: C.rose, align: 'center' });
        ellipse(1110, 236, 52, 64, 0, '#C9897A'); rr(1086, 290, 48, 60, 10); ctx.fillStyle = '#C9897A'; ctx.fill();
        if (got('sial')) { ellipse(1060, 254, 16, 22, 0, '#E0A090', '#B91C3C', 2); ellipse(1160, 254, 16, 22, 0, '#E0A090', '#B91C3C', 2); }
        if (got('limfa')) { circle(1092, 318, 7, '#E0A090', '#B91C3C', 2); circle(1128, 322, 7, '#E0A090', '#B91C3C', 2); }
        circle(1092, 222, 5, '#1E293B'); circle(1128, 222, 5, '#1E293B'); line(1096, 266, 1124, 266, '#7F1D1D', 3);
        hot('sial', 1052, 250); hot('limfa', 1150, 330);
        // info
        const n = Object.keys(S.f).length;
        panel(360, 420, 860, 116, { fill: C.panel2, stroke: n === FIND.length ? C.ok : C.border });
        text('Ditemukan ' + n + ' / ' + FIND.length, 1200, 448, { size: 15, weight: 700, color: n === FIND.length ? C.ok : C.warn, align: 'right' });
        rr(1000, 400, 220, 8, 4); ctx.fillStyle = C.border; ctx.fill(); rr(1000, 400, 220 * n / FIND.length, 8, 4); ctx.fillStyle = C.ok; ctx.fill();
        const L = FIND.find(f => f[0] === S.last);
        if (L) { text(L[1], 380, 450, { size: 18, weight: 700, color: C.rose }); wrap(L[2], 380, 464, 800, { size: 15, lh: 20 }); }
        else wrap('Belum ada yang diperiksa. Mulai dari tanda vital, lalu mulut, lalu wajah dan leher.', 380, 440, 640, { size: 15, lh: 20, color: C.sub });
        if (n === FIND.length) text('Lengkap! Pemeriksaan objektif = tanda vital + intraoral + ekstraoral.', 380, 524, { size: 14, weight: 700, color: C.ok });
      }
    },
    {
      title: 'Obat DM tipe 2 dan efek sampingnya', dur: 20,
      caps: [
        'Prinsip tatalaksana: kontrol gula, diet, berat badan, tekanan darah, dan lipid. Tipe 1 butuh insulin seumur hidup (suntik basal-bolus atau pompa insulin/CSII). Tipe 2 pakai obat non-insulin, insulin bila perlu.',
        'Obat non-insulin untuk tipe 2 ada enam kelompok: metformin (biguanid), sulfonilurea dan glinid, tiazolidindion, penghambat α-glukosidase, DPP-4 inhibitor, dan GLP-1 agonis.',
        'Tiga kelompok mengganggu saluran cerna: metformin (mual, diare, nyeri perut; asidosis laktat jarang), penghambat α-glukosidase (kembung, diare, mual), GLP-1 agonis (mual, muntah, diare).',
        'Sulfonilurea/glinid: hipoglikemia dan berat badan naik. Tiazolidindion: retensi cairan, edema, memperberat gagal jantung. DPP-4 inhibitor: sakit kepala, ISPA (infeksi saluran pernapasan atas).'
      ],
      ask: 'Obat DM tipe 2 mana yang bisa memperberat gagal jantung?',
      draw(G, p) {
        const t = performance.now() / 1000; const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k === 0) {
          const goals = ['Gula', 'Diet', 'BB', 'TD', 'Lipid'];
          text('Target kontrol', 70, 160, { size: 17, weight: 700, color: C.rose });
          goals.forEach((g, i) => { const a = seg(p, 0.02 + i * 0.03, 0.06 + i * 0.03); const x = 110 + i * 100; alpha(a, () => { circle(x, 220, 38, rgba(C.maroon2, 0.25), C.maroon2, 2); text(g, x, 226, { size: 15, weight: 700, align: 'center' }); }); });
          card(70, 300, 300, 150, 'Tipe 1', 'Insulin seumur hidup: basal-bolus atau pompa insulin (CSII).', { on: true, col: '#60A5FA', ts: 20, bs: 16 });
          card(390, 300, 300, 150, 'Tipe 2', 'Obat non-insulin dulu; insulin ditambah bila perlu.', { on: true, col: '#FBBF24', ts: 20, bs: 16 });
          // pompa insulin
          panel(740, 140, 480, 380, { fill: C.panel2 });
          text('Pompa insulin (CSII)', 980, 172, { size: 17, weight: 700, color: C.rose, align: 'center' });
          rr(860, 200, 240, 290, 60); ctx.fillStyle = '#C9897A'; ctx.fill();
          rr(900, 360, 80, 110, 14); ctx.fillStyle = '#F9A8D4'; ctx.fill(); rr(912, 376, 56, 34, 6); ctx.fillStyle = '#065F46'; ctx.fill();
          text('CSII', 940, 399, { size: 13, weight: 700, color: '#6EE7B7', align: 'center' });
          ctx.save(); ctx.beginPath(); ctx.moveTo(980, 400); ctx.bezierCurveTo(1040, 400, 1060, 320, 1030, 280); ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
          circle(1030, 274, 12, '#E2E8F0'); const d = (t * 0.6) % 1; const bx = lerp(980, 1030, d), by = lerp(400, 280, d); circle(bx, by, 4, '#34D399');
          wrap('Kecil, dipakai di balik baju, terus memasukkan insulin lewat selang.', 770, 494, 420, { size: 13, color: C.sub, lh: 17 });
          return;
        }
        const pos = i => [70 + (i % 3) * 290, 150 + Math.floor(i / 3) * 196];
        const grp = k === 1 ? [0, 1, 2, 3, 4, 5] : k === 2 ? [0, 3, 5] : [1, 2, 4];
        DRUGS.forEach((d, i) => {
          const [x, y] = pos(i); const on = grp.includes(i);
          bottle(x, y, 120, 100, d[0], d[2], on);
          if (k >= 2 && on) {
            const a = seg(p, k === 2 ? 0.52 : 0.77, k === 2 ? 0.6 : 0.85);
            alpha(a, () => { panel(x + 130, y + 6, 140, 160, { fill: '#2A1A24', stroke: d[2], shadow: false }); wrap(d[1], x + 140, y + 16, 122, { size: 13, lh: 17 }); });
            alpha(a, () => {
              const cx = x + 60, cy = y + 140;
              if (i === 0 || i === 3 || i === 5) { ellipse(cx, cy, 30, 18, -0.3, '#B4536A'); for (let j = 0; j < 3; j++) { const ph = (t * 0.8 + j / 3) % 1; circle(cx - 20 + j * 20, cy - 24 - ph * 20, 4, rgba('#A3E635', 1 - ph)); } }
              if (i === 1) { rr(cx - 22, cy - 24, 44, 52, 8); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.strokeStyle = C.bad; ctx.lineWidth = 2; ctx.stroke(); text('gula', cx, cy + 4, { size: 13, weight: 800, color: C.bad, align: 'center' }); text('↓↓', cx, cy + 22, { size: 14, weight: 800, color: C.bad, align: 'center' }); }
              if (i === 2) { const b = 1 + 0.08 * Math.sin(t * 6); ctx.save(); ctx.translate(cx, cy); ctx.scale(b, b); ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(-30, -2, -18, -26, 0, -10); ctx.bezierCurveTo(18, -26, 30, -2, 0, 18); ctx.fillStyle = C.bad; ctx.fill(); ctx.restore(); for (let j = 0; j < 3; j++) { const ph = (t + j / 3) % 1; circle(cx + 38, cy - 14 + ph * 30, 4, rgba('#60A5FA', 1 - ph)); } }
              if (i === 4) { circle(cx, cy - 4, 20, '#C9897A'); for (let j = 0; j < 3; j++) line(cx - 26 + j * 4, cy - 26 - j * 3, cx - 18 + j * 4, cy - 20 - j * 3, C.warn, 2); text('ISPA', cx + 30, cy + 4, { size: 12, weight: 700, color: '#C084FC' }); }
            });
          }
        });
        const label = k === 1 ? ['6 kelompok obat non-insulin (tipe 2)', C.rose] : k === 2 ? ['Kelompok yang mengganggu saluran cerna', '#A3E635'] : ['Hipoglikemia, jantung-cairan, kepala-napas', C.warn];
        text(label[0], 1220, 108, { size: 15, weight: 700, color: label[1], align: 'right' });
      }
    },
    {
      title: 'Coba sendiri: obat mana tersangkanya?', dur: 6, interactive: true,
      caps: 'Pasien DM tipe 2 datang dengan keluhan. Klik kelompok obat yang efek sampingnya paling cocok. Tiga kelompok sama-sama bisa bikin mual dan diare, jadi perhatikan detail kecilnya.',
      ask: 'Obat DM tipe 2 mana yang bisa bikin hipoglikemia di kursi gigi?',
      init(S) { S.qi = 0; S.ans = null; S.sc = 0; },
      draw(G, p, t, S) {
        const done = S.qi >= CASES.length; const cs = CASES[Math.min(S.qi, CASES.length - 1)];
        panel(40, 132, 540, 404, { fill: C.panel2 });
        person(110, 300, 1.6, { color: '#F9A8D4' });
        if (!done) {
          text('Kasus ' + (S.qi + 1) + ' / ' + CASES.length, 170, 164, { size: 13, weight: 700, color: C.sub });
          panel(170, 180, 390, 150, { fill: '#0F172A', stroke: C.maroon2 });
          wrap('"' + cs[0] + '"', 188, 198, 356, { size: 17, lh: 23 });
          if (S.ans != null) {
            const ok = S.ans === cs[1];
            text(ok ? 'Tepat!' : 'Belum tepat', 60, 376, { size: 20, weight: 800, color: ok ? C.ok : C.bad });
            wrap(DRUGS[cs[1]][0] + ': ' + DRUGS[cs[1]][1] + '.', 60, 392, 500, { size: 15, lh: 20 });
            
            if (ui.button('nx', 440, 482, 120, 38, S.qi === CASES.length - 1 ? 'Lihat skor' : 'Kasus lanjut', { active: true, size: 13 })) { S.qi++; S.ans = null; }
          }
        } else {
          text('Skor: ' + S.sc + ' / ' + CASES.length, 180, 220, { size: 30, weight: 800, color: S.sc >= 5 ? C.ok : C.warn });
          wrap('Kunci: hipoglikemia = sulfonilurea/glinid; gagal jantung = tiazolidindion; ISPA = DPP-4; asidosis laktat = metformin; kembung = α-glukosidase; muntah = GLP-1.', 180, 250, 380, { size: 15, lh: 20, color: C.sub });
          if (ui.button('rs', 180, 400, 140, 40, 'Ulangi', { size: 14 })) { S.qi = 0; S.ans = null; S.sc = 0; }
        }
        DRUGS.forEach((d, i) => {
          const x = 610 + (i % 2) * 310, y = 140 + Math.floor(i / 2) * 134;
          const show = S.ans != null && (i === cs[1] || i === S.ans);
          const st = show ? (i === cs[1] ? C.ok : C.bad) : d[2];
          if (ui.button('d' + i, x, y, 296, 120, '', { disabled: done || S.ans != null, stroke: st, fill: show ? rgba(st, 0.16) : null })) { S.ans = i; if (i === cs[1]) S.sc++; }
          text(d[0], x + 16, y + 30, { size: 17, weight: 700, color: d[2] });
          if (S.ans != null || done) wrap(d[1], x + 16, y + 46, 264, { size: 14, lh: 19, color: C.sub });
          else text('klik bila ini tersangkanya', x + 16, y + 60, { size: 13, color: C.dim });
        });
      }
    },
    {
      title: 'Penanganan penyakit mulut pada pasien DM', dur: 22,
      caps: [
        'Kandidiasis (infeksi jamur Candida) adalah tanda kontrol gula yang buruk dan terkait mulut kering. Hindari obat hisap yang bergula. Krim kombinasi steroid hanya untuk area kecil.',
        'Xerostomia (mulut kering): beri saliva pengganti atau perangsang saliva. Herpes simpleks (HSV) yang sering kambuh: asiklovir, tapi hindari asiklovir pada gangguan ginjal.',
        'Burning mouth (mulut terasa terbakar, kebas): obat dosis rendah seperti amitriptilin, nortriptilin, klonazepam, gabapentin. Pemakaiannya dipantau dokter: efek samping dan ketergantungan.',
        'Periodontal: terapi utama non-bedah; tetrasiklin/doksisiklin dosis rendah membantu. Setelah tindakan pasien tetap makan normal. Steroid menaikkan gula darah, jadi pantau ketat.'
      ],
      ask: 'Kapan asiklovir dipakai pada pasien DM, dan kapan dihindari?',
      draw(G, p) {
        const t = performance.now() / 1000; const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const tabs = [['Kandidiasis', ['Tanda kontrol gula buruk', 'Hindari obat hisap bergula', 'Krim kombinasi steroid: area kecil']], ['Xerostomia & HSV', ['Saliva pengganti / perangsang', 'Asiklovir bila herpes sering kambuh', 'Hindari asiklovir: gangguan ginjal']], ['Burning mouth', ['Amitriptilin, nortriptilin, klonazepam, gabapentin (dosis rendah)', 'Pantau dokter: efek samping, ketergantungan']], ['Periodontal & steroid', ['Utama: terapi non-bedah', 'Tetrasiklin/doksisiklin dosis rendah', 'Tetap makan normal', 'Steroid naikkan gula']]];
        tabs.forEach((tb, i) => { const on = i === k; const y = 132 + i * 102; panel(40, y, 440, 94, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); alpha(on ? 1 : 0.45, () => { text(tb[0], 58, y + 24, { size: 16, weight: 700, color: C.rose }); let yy = y + 30; tb[1].forEach(l => { yy += wrap('• ' + l, 58, yy, 410, { size: 13, lh: 13.5 }); }); }); });
        const X = 500, W = 720;
        panel(X, 132, W, 404, { fill: C.panel2, shadow: false });
        if (k === 0) {
          const P = mouth(720, 320, 0.95, { mucosa: '#A3727A' });
          for (let i = 0; i < 8; i++) ellipse(P.tongue[0] - 80 + i * 18, P.tongue[1] - 6 + (i % 2) * 10, 9, 6, i, rgba('#F8FAFC', 0.9));
          for (let i = 0; i < 5; i++) ellipse(P.palate[0] - 40 + i * 20, P.palate[1] + 4, 8, 5, i, rgba('#F8FAFC', 0.9));
          text('plak putih Candida', 720, 470, { size: 14, color: C.sub, align: 'center' });
          // lozenge bergula
          circle(1020, 210, 30, '#F59E0B'); hexG(1020, 210, 12, '#FEF3C7'); cross(1020, 210, 34);
          text('obat hisap bergula', 1020, 262, { size: 13, color: C.bad, align: 'center' });
          rr(970, 320, 100, 30, 8); ctx.fillStyle = '#E2E8F0'; ctx.fill(); rr(1070, 326, 20, 18, 3); ctx.fillStyle = '#94A3B8'; ctx.fill();
          text('krim steroid', 1020, 340, { size: 12, weight: 700, color: '#0F172A', align: 'center' });
          circle(1150, 400, 18 + Math.sin(t * 3) * 2, rgba(C.ok, 0.35), C.ok, 2); arrow(1060, 360, 1132, 392, { color: C.ok });
          text('area kecil saja', 1150, 440, { size: 13, color: C.ok, align: 'center' });
        }
        if (k === 1) {
          const P = mouth(700, 300, 0.85, { mucosa: '#A3727A' });
          for (let i = 0; i < 8; i++) { const ph = (t * 0.6 + i / 8) % 1; circle(P.tongue[0] - 80 + i * 22, lerp(170, P.tongue[1] - 20, ph), 5, rgba('#93C5FD', 1 - ph * 0.6)); }
          text('saliva pengganti / perangsang saliva', 700, 450, { size: 14, color: '#93C5FD', align: 'center' });
          // bibir HSV
          ellipse(1060, 220, 80, 26, 0, '#B4535E'); for (let i = 0; i < 4; i++) circle(1030 + i * 10, 200 + (i % 2) * 4, 5, '#FDE68A', '#B91C3C', 1.5);
          text('HSV sering kambuh → asiklovir', 1060, 272, { size: 13, color: C.text, align: 'center' });
          kidney(1060, 370, 1.4, '#9F4A54'); cross(1060, 370, 30, C.warn);
          wrap('Gangguan ginjal: hindari asiklovir', 960, 430, 200, { size: 13, color: C.warn, align: 'center', lh: 17 });
        }
        if (k === 2) {
          ellipse(720, 330, 170, 90, 0, '#C9636E'); line(720, 260, 720, 400, 'rgba(0,0,0,0.15)', 2);
          for (let i = 0; i < 6; i++) flame(620 + i * 40, 300 + (i % 2) * 40, 1.1, t);
          text('terbakar, kebas', 720, 450, { size: 15, color: '#FDBA74', align: 'center' });
          ['Amitriptilin', 'Nortriptilin', 'Klonazepam', 'Gabapentin'].forEach((d, i) => { const a = seg(p, 0.55 + i * 0.03, 0.6 + i * 0.03); alpha(a, () => pill(d + ' (dosis rendah)', 960, 170 + i * 50, { size: 13, fill: '#2E1065', stroke: '#C084FC' })); });
          alpha(seg(p, 0.66, 0.72), () => { panel(960, 380, 240, 80, { fill: C.panel, stroke: C.warn }); wrap('Dipantau dokter: efek samping dan ketergantungan', 976, 394, 210, { size: 14, lh: 19, color: '#FDE68A' }); });
        }
        if (k === 3) {
          // gigi + poket
          ctx.fillStyle = '#E0525E'; ctx.fillRect(560, 340, 280, 60); ctx.fillStyle = '#E9C2B3'; ctx.fillRect(560, 400, 280, 100);
          tooth(700, 330, 110, 260, {});
          ctx.fillStyle = '#3B0F17'; ctx.beginPath(); ctx.moveTo(646, 340); ctx.lineTo(660, 340); ctx.lineTo(656, 400); ctx.closePath(); ctx.fill();
          text('poket periodontal', 600, 525, { size: 12, color: C.sub });
          text('Utama: NON-BEDAH', 700, 160, { size: 17, weight: 800, color: C.ok, align: 'center' });
          pill('tetrasiklin/doksisiklin dosis rendah', 560, 176, { size: 13, fill: '#052E16', stroke: C.ok });
          // makan normal
          ellipse(940, 220, 50, 16, 0, '#E2E8F0'); circle(930, 212, 10, '#FBBF24'); circle(952, 214, 8, '#34D399');
          text('tetap makan normal', 940, 260, { size: 13, color: C.text, align: 'center' });
          // steroid -> gula naik
          rr(1080, 190, 40, 70, 8); ctx.fillStyle = '#E2E8F0'; ctx.fill(); text('steroid', 1100, 280, { size: 12, color: C.sub, align: 'center' });
          arrow(1100, 300, 1100, 340, { color: C.warn });
          const g = 0.5 + 0.4 * ((Math.sin(t * 1.5) + 1) / 2);
          rr(1060, 350, 80, 160, 10); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.strokeStyle = C.border; ctx.stroke();
          rr(1068, 502 - 144 * g, 64, 144 * g, 6); ctx.fillStyle = mix(C.warn, C.bad, g); ctx.fill();
          text('gula ↑ pantau', 990, 440, { size: 13, weight: 700, color: C.bad, align: 'center' });
        }
      }
    },
    {
      title: 'Bedah mulut pada pasien DM: sebelum, selama, sesudah', dur: 20,
      caps: [
        'Gerbang pertama: cek gula. ≤ 180 (80–180 mg/dL) relatif aman; 200–250 hanya tindakan minor dengan hati-hati; > 250 tunda tindakan elektif. Angka ini sudah dicoba di SK10-A, sekarang ikuti alurnya.',
        'Sebelum: pasien sudah makan dan minum obat seperti biasa, jadwal pagi, cek gula darah, riwayat hipoglikemia, dan waktu suntik insulin; siapkan glukosa oral.',
        'Selama: minimalkan stres dan cemas, anestesi lokal dengan vasokonstriktor secukupnya, dan pantau kondisi umum pasien.',
        'Sesudah: pantau luka (abses, osteomielitis = infeksi tulang), jangan lewatkan makan, parasetamol/ibuprofen (kecuali nefropati = gangguan ginjal), amoksisilin atau klindamisin bila ada indikasi.'
      ],
      ask: 'Komplikasi luka apa yang dipantau sesudah bedah mulut pada pasien DM?',
      draw(G, p) {
        const t = performance.now() / 1000; const k = Math.min(3, Math.floor(p * 4 * 0.999));
        // jalur
        const st = [['Cek gula', 120], ['Sebelum', 430], ['Selama', 740], ['Sesudah', 1050]];
        line(120, 170, 1050, 170, C.border, 4);
        st.forEach((s, i) => { const on = i <= k; circle(s[1], 170, 20, on ? (i === k ? C.maroon2 : C.maroon) : C.panel, on ? C.rose : C.border, 2); text(String(i), s[1], 176, { size: 15, weight: 800, align: 'center' }); text(s[0], s[1], 212, { size: 15, weight: 700, color: i === k ? C.rose : C.sub, align: 'center' }); });
        const kp = (p * 4) % 1; const tx = lerp(st[k][1], st[Math.min(3, k + 1)][1], k < 3 ? seg(kp, 0.85, 1) : 0);
        person(tx, 138, 0.4, { color: '#F9A8D4' });
        if (k === 0) {
          const vals = [140, 230, 280]; const vi = Math.floor(t / 2.2) % 3; const v = vals[vi];
          const res = v <= 180 ? ['RELATIF AMAN', '80–180 mg/dL: lanjut ke alur bedah', C.ok] : v <= 250 ? ['MINOR SAJA', '200–250: hanya tindakan minor, hati-hati', C.warn] : ['TUNDA ELEKTIF', '> 250: tunda tindakan elektif', C.bad];
          rr(100, 260, 180, 250, 22); ctx.fillStyle = '#0F172A'; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke();
          rr(118, 290, 144, 90, 10); ctx.fillStyle = '#064E3B'; ctx.fill();
          text(String(v), 190, 345, { size: 38, weight: 800, color: '#6EE7B7', align: 'center' }); text('mg/dL', 190, 368, { size: 12, color: '#A7F3D0', align: 'center' });
          rr(170, 470, 40, 60, 4); ctx.fillStyle = '#E2E8F0'; ctx.fill();
          [['≤ 180', 'Relatif aman (80–180)', C.ok], ['200–250', 'Hanya tindakan minor, hati-hati', C.warn], ['> 250', 'Tunda tindakan elektif', C.bad]].forEach((g, i) => { const on = i === vi; panel(330, 250 + i * 94, 420, 80, { fill: on ? rgba(g[2], 0.18) : C.panel, stroke: on ? g[2] : C.border }); text(g[0], 350, 284 + i * 94, { size: 20, weight: 800, color: g[2] }); text(g[1], 350, 310 + i * 94, { size: 15 }); });
          panel(780, 250, 440, 270, { fill: C.panel2, stroke: res[2] });
          text(res[0], 1000, 320, { size: 30, weight: 800, color: res[2], align: 'center' });
          text(res[1], 1000, 360, { size: 16, align: 'center' });
          wrap('Lolos gerbang ini baru masuk ke tiga tahap: sebelum, selama, sesudah.', 806, 420, 390, { size: 14, lh: 19, color: C.sub, align: 'center' });
          return;
        }
        const L = [
          [['Sudah makan dan minum obat biasa', 'Jadwal pagi', 'Cek gula, riwayat hipoglikemia, waktu insulin', 'Siapkan glukosa oral'], '#60A5FA'],
          [['Minimalkan stres/cemas', 'Anestesi lokal; vasokonstriktor secukupnya', 'Pantau kondisi umum'], '#F472B6'],
          [['Pantau luka: abses, osteomielitis', 'Jangan lewatkan makan', 'Parasetamol/ibuprofen (kecuali nefropati)', 'Amoksisilin atau klindamisin bila indikasi'], C.ok]
        ];
        L.forEach((l, i) => {
          const on = i + 1 === k; const x = 70 + i * 390, y = 240;
          alpha(i + 1 <= k ? 1 : 0.25, () => {
            panel(x, y, 370, 280, { fill: on ? '#2A1A24' : C.panel, stroke: on ? l[1] : C.border });
            text(st[i + 1][0], x + 20, y + 32, { size: 20, weight: 800, color: l[1] });
            let yy = y + 52;
            l[0].forEach((s, j) => { const a = on ? seg(p, 0.25 * k + 0.03 + j * 0.035, 0.25 * k + 0.06 + j * 0.035) : 1; text(a > 0.9 ? '✓' : '○', x + 26, yy + 16, { size: 18, weight: 800, color: a > 0.9 ? C.ok : C.dim, align: 'center' }); yy += wrap(s, x + 44, yy, 306, { size: 17, lh: 23, alpha: 0.35 + 0.65 * a }) + 14; });
          });
        });
      }
    }
  ],
  quiz: [
    { q: 'Faktor risiko genetik DM tipe 1 adalah…', o: ['HLA-DR3/DR4', 'PCOS', 'Dislipidemia', 'Usia ibu', 'Kurang gerak'], a: 0, ex: ['HLA-DR3/DR4 faktor genetik tipe 1, bersama virus dan autoimun lain.', 'PCOS faktor risiko DM tipe 2.', 'Dislipidemia (lemak darah abnormal) faktor risiko DM tipe 2.', 'Usia ibu faktor risiko DM gestasional.', 'Kurang gerak faktor risiko DM tipe 2.'] },
    { q: 'Subtipe DM tipe 1 menurut materi adalah…', o: ['Autoimun, idiopatik, fulminan', 'Ringan, sedang, berat', 'Gestasional, juvenil, dewasa', 'Obesitas dan non-obesitas', 'Basal dan bolus'], a: 0, ex: ['Subtipe tipe 1: autoimun, idiopatik (sebab tak diketahui), fulminan (cepat dan berat).', 'Ringan-sedang-berat bukan subtipe tipe 1 di materi.', 'Gestasional tipe DM tersendiri, bukan subtipe tipe 1.', 'Obesitas faktor risiko tipe 2/gestasional, bukan dasar subtipe tipe 1.', 'Basal-bolus itu cara pemberian insulin, bukan subtipe.'] },
    { q: 'PCOS dan dislipidemia adalah faktor risiko…', o: ['DM tipe 1', 'DM tipe 2', 'DM gestasional saja', 'Hipoglikemia', 'Bukan faktor risiko DM'], a: 1, ex: ['Faktor risiko tipe 1: HLA-DR3/DR4, virus, autoimun lain.', 'Tipe 2: obesitas, kurang gerak, hipertensi, dislipidemia, PCOS, keluarga.', 'Gestasional: obesitas, usia ibu, riwayat keluarga; PCOS tidak disebut.', 'Hipoglikemia itu gula darah terlalu rendah, bukan tipe DM.', 'Keduanya tercantum sebagai faktor risiko DM tipe 2.'] },
    { q: 'Anamnesis pasien yang BELUM terdiagnosis DM sebaiknya menanyakan…', o: ['Riwayat melahirkan bayi > 4 kg atau keguguran', 'Dosis insulin terakhir', 'Frekuensi cek gula di rumah', 'Jenis obat DM yang dipakai', 'Nilai gula darah biasanya'], a: 0, ex: ['Belum DM: gejala-tanda DM, orang tua DM, bayi > 4 kg/keguguran, obesitas, usia > 40.', 'Dosis insulin ditanyakan pada pasien yang sudah DM.', 'Frekuensi cek gula ditanyakan pada pasien yang sudah DM.', 'Jenis obat ditanyakan pada pasien yang sudah DM.', 'Gula biasanya ditanyakan pada pasien yang sudah DM.'] },
    { q: 'Temuan ekstraoral yang dicari pada pasien DM adalah…', o: ['Sialadenosis dan limfadenopati', 'Gingivitis', 'Kandidiasis palatum', 'Atrofi papila lidah', 'Gigi goyang'], a: 0, ex: ['Ekstraoral: sialadenosis (kelenjar ludah membesar) dan limfadenopati (kelenjar getah bening membesar).', 'Gingivitis temuan intraoral.', 'Kandidiasis temuan intraoral.', 'Atrofi papila temuan intraoral di lidah.', 'Gigi goyang temuan intraoral.'] },
    { q: 'Obat DM tipe 2 yang bisa menyebabkan retensi cairan dan memperberat gagal jantung adalah…', o: ['Tiazolidindion', 'Metformin', 'DPP-4 inhibitor', 'Penghambat α-glukosidase', 'GLP-1 agonis'], a: 0, ex: ['Tiazolidindion: retensi cairan, edema, memperberat gagal jantung.', 'Metformin: mual, diare, nyeri perut; asidosis laktat jarang.', 'DPP-4 inhibitor: sakit kepala, ISPA.', 'α-glukosidase: kembung, diare, mual.', 'GLP-1 agonis: mual, muntah, diare.'] },
    { q: 'Obat DM tipe 2 yang efek sampingnya hipoglikemia dan berat badan naik adalah…', o: ['Sulfonilurea dan glinid', 'Metformin', 'Tiazolidindion', 'DPP-4 inhibitor', 'GLP-1 agonis'], a: 0, ex: ['Sulfonilurea/glinid: hipoglikemia dan berat badan naik.', 'Metformin efeknya ke saluran cerna, asidosis laktat jarang.', 'Tiazolidindion: retensi cairan, edema, gagal jantung.', 'DPP-4 inhibitor: sakit kepala, ISPA.', 'GLP-1 agonis: mual, muntah, diare.'] },
    { q: 'Pada pasien DM, asiklovir…', o: ['Dipakai bila herpes sering kambuh, dihindari pada gangguan ginjal', 'Dipakai untuk kandidiasis', 'Wajib untuk semua pasien DM', 'Dipakai untuk burning mouth', 'Aman pada gangguan ginjal'], a: 0, ex: ['Asiklovir untuk HSV yang sering kambuh; hindari bila ada gangguan ginjal.', 'Kandidiasis: hindari obat hisap bergula, krim kombinasi steroid area kecil.', 'Hanya bila herpes sering kambuh, bukan untuk semua.', 'Burning mouth: amitriptilin, nortriptilin, klonazepam, gabapentin dosis rendah.', 'Justru dihindari pada gangguan ginjal.'] },
    { q: 'Terapi utama penyakit periodontal pada pasien DM adalah…', o: ['Terapi non-bedah', 'Bedah flap segera', 'Krim steroid luas', 'Puasa sebelum dan sesudah tindakan', 'Obat hisap bergula'], a: 0, ex: ['Utama non-bedah; tetrasiklin/doksisiklin dosis rendah membantu.', 'Materi menyebut terapi utama non-bedah, bukan bedah.', 'Steroid menaikkan gula; krim steroid hanya area kecil.', 'Pasca tindakan pasien tetap makan normal.', 'Obat hisap bergula justru dihindari.'] },
    { q: 'Sesudah bedah mulut pada pasien DM, luka dipantau terhadap…', o: ['Abses dan osteomielitis', 'Kandidiasis saja', 'Hipertiroid', 'Lidah geografik', 'Tidak perlu dipantau'], a: 0, ex: ['Pantau luka: abses dan osteomielitis (infeksi tulang).', 'Kandidiasis bukan yang disebut di pemantauan luka bedah.', 'Hipertiroid kelainan endokrin lain, bukan komplikasi luka.', 'Lidah geografik manifestasi oral, bukan komplikasi luka.', 'Luka tetap dipantau karena risiko abses dan osteomielitis.'] }
  ]
});
