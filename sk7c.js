const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rbc, cellBlob, mouth, rgba, mix, rr, person, tooth } = G;
const ST = { pick: null };
const LAB = [
  ['Hemoglobin', 8.6, 12, 16, 'g/dL', 0, 20, 'Rendah → anemia'],
  ['Trombosit', 99000, 150000, 450000, '/µL', 0, 500000, 'Rendah → mudah berdarah'],
  ['Leukosit (WBC)', 71200, 4500, 10000, '/µL', 0, 80000, 'Sangat tinggi'],
  ['Neutrofil', 16530, 1500, 7500, '/µL', 0, 20000, 'Tinggi'],
  ['Monosit', 28050, 200, 800, '/µL', 0, 30000, 'Sangat tinggi']
];
const fmt = v => v >= 1000 ? v.toLocaleString('id-ID') : String(v).replace('.', ',');

function marrow(x, y, w, h, blast, now) {
  panel(x, y, w, h, { fill: 'rgba(127,29,29,0.14)', stroke: rgba(C.maroon2, 0.4), shadow: false });
  const nB = Math.round(blast * 34);
  for (let i = 0; i < 36; i++) {
    const cx = x + 30 + (i % 9) * ((w - 60) / 8), cy = y + 40 + Math.floor(i / 9) * ((h - 80) / 3);
    const jit = Math.sin(now + i) * 2;
    const isBlast = ((i * 7) % 36) < nB;
    if (isBlast) cellBlob(cx + jit, cy, 17, '#7C3AED', '#4C1D95', { nr: 0.62, phase: now + i, wob: 0.08 });
    else if (i % 3 === 0) rbc(cx + jit, cy, 13);
    else if (i % 3 === 1) circle(cx + jit, cy, 6, '#C4B5FD');
    else cellBlob(cx + jit, cy, 14, '#94A3B8', '#475569', { nr: 0.4, phase: i });
  }
}

defineModule({
  code: 'SK7-C', sk: 7, skName: 'Kelainan darah',
  title: 'Kasus SK 7: kenapa gusinya berdarah?',
  scenes: [
    {
      title: 'Pasien datang', dur: 10,
      caps: [
        'Perempuan 47 tahun datang ke RSGM. Gusinya merah dan berdarah spontan sejak 5 minggu. Ia sudah lama tidak ke dokter gigi.',
        'Ia mengira perdarahan berasal dari gigi belakang yang berlubang besar, jadi ia minta gigi itu dicabut.',
        'Kondisi umum: demam, pucat, lemah, dan ada hematoma (memar) di beberapa area kulit tangan dan kaki. Ini petunjuk bahwa masalahnya sistemik, bukan hanya gigi.'
      ],
      ask: 'Sebutkan temuan kondisi umum pasien yang mengarah ke masalah sistemik.',
      draw(G, p) {
        alpha(seg(p, 0, 0.15), () => { panel(70, 130, 380, 380, { fill: C.panel }); person(260, 360, 2.2, { color: '#475569' }); text('Perempuan, 47 tahun', 260, 480, { size: 16, weight: 700, align: 'center' }); });
        const items = [['Gusi merah, berdarah spontan 5 minggu', 0.05], ['Minta cabut gigi belakang yang berlubang besar', 0.35], ['Demam', 0.68], ['Pucat, lemah', 0.74], ['Hematoma di tangan dan kaki', 0.8]];
        items.forEach((it, i) => { const a = seg(p, it[1], it[1] + 0.12); alpha(a, () => { panel(500 + (1 - a) * 30, 140 + i * 74, 700, 60, { fill: i >= 2 ? '#2A1A24' : C.panel, stroke: i >= 2 ? C.maroon2 : C.border }); text(it[0], 524, 177 + i * 74, { size: 18, weight: 600 }); if (i >= 2) pill('sistemik', 1180, 154 + i * 74, { align: 'right', size: 12 }); }); });
        alpha(seg(p, 0.8, 0.9), () => { for (let i = 0; i < 3; i++) ellipse(200 + i * 70, 420 - (i % 2) * 90, 14, 10, 0, rgba('#6D28D9', 0.7)); });
        ui.tip(230, 330, 'Hematoma: kumpulan darah di bawah kulit akibat perdarahan, tampak sebagai memar biru-ungu.');
      }
    },
    {
      title: 'Hasil darah: tiga hal tidak normal', dur: 13,
      caps: [
        'Tiap bar menunjukkan nilai pasien (titik) dibanding rentang normal (pita hijau).',
        'Hemoglobin 8,6 g/dL (normal 12–16): rendah → anemia. Ini yang membuat pasien pucat dan lemah.',
        'Trombosit 99.000/µL (normal 150.000–450.000): rendah (trombositopenia) → mudah berdarah, memar.',
        'Leukosit 71.200/µL (normal 4.500–10.000): sangat tinggi, dengan monosit 28.050/µL. Leukositosis setinggi ini dengan anemia dan trombositopenia mengarah ke leukemia.'
      ],
      ask: 'Sebutkan tiga kelainan hasil darah pasien dan artinya.',
      draw(G, p) {
        LAB.forEach((r, i) => {
          const a = seg(p, 0.05 + i * 0.12, 0.2 + i * 0.12); const y = 150 + i * 76;
          alpha(a, () => {
            text(r[0], 70, y + 24, { size: 17, weight: 700 });
            const x0 = 280, w = 520; rr(x0, y + 10, w, 20, 10); ctx.fillStyle = C.panel; ctx.fill();
            const nx = x0 + (r[2] - r[5]) / (r[6] - r[5]) * w, nw = (r[3] - r[2]) / (r[6] - r[5]) * w;
            rr(nx, y + 10, Math.max(nw, 6), 20, 6); ctx.fillStyle = rgba(C.ok, 0.45); ctx.fill();
            const vx = x0 + clamp((r[1] - r[5]) / (r[6] - r[5]), 0, 1) * w * a;
            const bad = r[1] < r[2] || r[1] > r[3];
            circle(vx, y + 20, 11, bad ? C.bad : C.ok, C.text, 2);
            text(fmt(r[1]) + ' ' + r[4], 830, y + 18, { size: 16, weight: 700, color: C.rose });
            text('normal ' + fmt(r[2]) + '–' + fmt(r[3]), 830, y + 38, { size: 12, color: C.sub });
            text(r[7], 1210, y + 26, { size: 14, weight: 700, color: bad ? C.bad : C.ok, align: 'right' });
          });
        });
      }
    },
    {
      title: 'Di dalam sumsum tulang', dur: 13,
      caps: [
        'Normalnya sumsum tulang membuat eritrosit, trombosit, dan leukosit dalam jumlah seimbang.',
        'Pada leukemia, muncul satu klon sel abnormal: sel blast (sel muda yang tidak matang). Pada AML, blast-nya dari jalur mieloid.',
        'Blast terus membelah dan memenuhi sumsum. Sel normal tergeser, jadi produksi eritrosit dan trombosit turun.',
        'Blast juga tumpah ke darah: leukosit tinggi tetapi sel-selnya tidak berfungsi normal melawan infeksi.'
      ],
      ask: 'Apa yang dimaksud sel blast, dan dari jalur apa blast pada AML?',
      draw(G, p) {
        const now = performance.now() / 900; const b = seg(p, 0.3, 0.85);
        marrow(70, 130, 620, 380, b, now);
        text('Sumsum tulang', 90, 158, { size: 14, weight: 700, color: C.rose });
        const leg = [['#C2414B', 'Eritrosit'], ['#C4B5FD', 'Trombosit'], ['#94A3B8', 'Leukosit normal'], ['#7C3AED', 'Blast mieloid (AML)']];
        leg.forEach((l, i) => { circle(740, 170 + i * 36, 9, l[0]); text(l[1], 760, 176 + i * 36, { size: 15 }); });
        const pct = Math.round(b * 94);
        panel(740, 330, 470, 170, { fill: C.panel });
        text('Isi sumsum yang ditempati blast', 760, 362, { size: 14, color: C.sub, weight: 700 });
        rr(760, 380, 430, 24, 12); ctx.fillStyle = C.border; ctx.fill(); rr(760, 380, 430 * b * 0.94, 24, 12); ctx.fillStyle = '#7C3AED'; ctx.fill();
        text('Sel normal tergeser keluar → produksi turun', 760, 440, { size: 15, color: C.rose, alpha: b });
        text('Blast tumpah ke darah → leukosit tinggi, tidak berfungsi', 760, 470, { size: 15, color: C.rose, alpha: seg(p, 0.75, 0.95) });
        ui.tip(400, 140, 'Sel blast: sel darah muda yang belum matang. Pada leukemia akut, blast terus membelah tanpa menjadi sel dewasa yang berfungsi.');
      }
    },
    {
      title: 'Dari sumsum ke gejala pasien', dur: 14,
      caps: [
        'Leukemia = klon abnormal menggeser sel normal → sumsum gagal. Tiga cabang akibatnya bisa ditelusuri ke gejala pasien.',
        'Eritrosit turun → anemia → pucat, lemah (Hb 8,6).',
        'Trombosit turun → gusi berdarah spontan, hematoma (trombosit 99.000).',
        'Leukosit fungsional kurang → infeksi → demam. Sel leukemia juga bisa menyusup ke gingiva sehingga gusi membesar.'
      ],
      ask: 'Hubungkan: trombosit rendah menyebabkan gejala apa pada pasien?',
      draw(G, p) {
        panel(70, 250, 240, 110, { fill: '#2A1A24', stroke: C.maroon2 });
        text('Sumsum dipenuhi', 190, 292, { size: 16, weight: 700, align: 'center' }); text('blast AML', 190, 318, { size: 16, weight: 700, align: 'center', color: '#A78BFA' });
        const br = [['Eritrosit ↓', 'Anemia', 'Pucat, lemah', '#C2414B', 170], ['Trombosit ↓', 'Trombositopenia', 'Gusi berdarah spontan, hematoma', '#C4B5FD', 305], ['Leukosit tak berfungsi', 'Imunitas turun', 'Demam / infeksi', '#94A3B8', 440]];
        br.forEach((b, i) => {
          const a = seg(p, 0.25 + i * 0.22, 0.42 + i * 0.22);
          arrow(310, 305, 400, b[4] , { p: a, color: b[3], lw: 2.5 });
          alpha(a, () => {
            panel(400, b[4] - 34, 220, 68, { fill: C.panel }); circle(424, b[4], 10, b[3]); text(b[0], 444, b[4] - 4, { size: 15, weight: 700 }); text(b[1], 444, b[4] + 18, { size: 13, color: C.sub });
            arrow(620, b[4], 690, b[4], { color: b[3] });
            panel(690, b[4] - 34, 520, 68, { fill: '#2A1A24', stroke: C.maroon2 }); text(b[2], 714, b[4] + 6, { size: 18, weight: 700, color: C.rose });
          });
        });
      }
    },
    {
      title: 'Gingiva pada AML', dur: 11,
      caps: [
        'Gusi berdarah adalah keluhan oral tersering pada leukemia akut: sekitar 43% pada AML dan 29% pada ALL.',
        'Sel leukemia bisa menginfiltrasi (menyusup ke) gingiva sehingga gusi membesar, merah, dan mudah berdarah. Ini khas pada subtipe monositik M4/M5, cocok dengan monosit pasien yang sangat tinggi.',
        'Tanda lain: ulser, petekie, perdarahan dan ekimosis di lidah.'
      ],
      ask: 'Subtipe AML apa yang khas dengan pembesaran gingiva?',
      draw(G, p) {
        const sw = seg(p, 0.35, 0.7);
        const gU = mix('#D07C84', '#B23A48', sw), gL = mix('#D07C84', '#B23A48', sw);
        const P = mouth(380, 330, 1.1, { gingivaU: gU, gingivaL: gL });
        if (sw > 0) { ctx.fillStyle = rgba('#9F1239', 0.55 * sw); ctx.beginPath(); ctx.ellipse(380, 330 - 80 * 1.1, 165 * 1.1, 26 * sw * 1.1 + 4, 0, 0, Math.PI); ctx.fill(); ctx.beginPath(); ctx.ellipse(380, 330 + 82 * 1.1, 165 * 1.1, 22 * sw * 1.1 + 4, 0, Math.PI, Math.PI * 2); ctx.fill(); }
        const now = performance.now() / 700;
        for (let i = 0; i < 8; i++) { const ph = (now + i * 0.37) % 1; circle(250 + i * 34, 250 + ph * 30, 3 * (1 - ph), '#DC2626'); }
        const bars = [['AML', 43], ['ALL', 29]];
        text('Gusi berdarah pada leukemia akut', 760, 170, { size: 15, weight: 700, color: C.sub });
        bars.forEach((b, i) => { const w = 380 * b[1] / 50 * seg(p, 0.05, 0.3); text(b[0], 760, 214 + i * 50, { size: 16, weight: 700 }); rr(830, 200 + i * 50, w, 22, 8); ctx.fillStyle = i ? C.border : C.maroon2; ctx.fill(); text(b[1] + '%', 840 + w, 217 + i * 50, { size: 15, weight: 700, color: C.rose }); });
        alpha(sw, () => { panel(760, 320, 450, 150, { fill: '#2A1A24', stroke: C.maroon2 }); text('Infiltrasi leukemia ke gingiva', 780, 352, { size: 16, weight: 700, color: C.rose }); wrap('Gingiva membesar, merah, mudah berdarah. Khas M4/M5 (monositik), cocok dengan monosit pasien 28.050/µL.', 780, 364, 410, { size: 15, lh: 20 }); });
        ui.tip(P.gingU[0], P.gingU[1] - 20, 'Infiltrasi: sel leukemia keluar dari pembuluh dan menumpuk di jaringan gingiva.');
      }
    },
    {
      title: 'Empat jenis leukemia', dur: 11,
      caps: [
        'Leukemia dibagi berdasar asal sel (mieloid atau limfoid) dan kecepatannya (akut atau kronis).',
        'AML: blast mieloid, median usia 66 tahun. ALL: tersering pada anak (75% leukemia akut anak), sembuh sekitar 90%.',
        'CML: indolen, ada BCR-ABL, terapi imatinib. CLL: limfosit B klonal, median usia 65 tahun. Pasien kita: akut + mieloid + monosit tinggi → AML.'
      ],
      ask: 'Leukemia akut apa yang paling sering pada anak?',
      draw(G, p) {
        const L = [['AML', 'akut mieloid', 'Blast mieloid; median usia 66 th; kemoterapi induksi intensif'], ['ALL', 'akut limfoid', 'Tersering pada anak (75% leukemia akut anak); sembuh ±90%'], ['CML', 'kronis mieloid', 'Indolen; BCR-ABL; imatinib lini pertama'], ['CLL', 'kronis limfoid', 'Limfosit B klonal (95%); median 65 th']];
        text('MIELOID', 420, 150, { size: 14, weight: 700, color: C.sub, align: 'center' }); text('LIMFOID', 860, 150, { size: 14, weight: 700, color: C.sub, align: 'center' });
        text('AKUT', 110, 260, { size: 14, weight: 700, color: C.sub, align: 'center' }); text('KRONIS', 110, 430, { size: 14, weight: 700, color: C.sub, align: 'center' });
        const pos = [[200, 170], [640, 170], [200, 345], [640, 345]];
        L.forEach((l, i) => { const a = seg(p, 0.15 + i * 0.12, 0.3 + i * 0.12); const hl = i === 0 && p > 0.7; alpha(a, () => { panel(pos[i][0], pos[i][1], 420, 160, { fill: hl ? '#2A1A24' : C.panel, stroke: hl ? C.maroon2 : C.border, lw: hl ? 2 : 1 }); text(l[0], pos[i][0] + 22, pos[i][1] + 42, { size: 28, weight: 800, color: C.rose }); text(l[1], pos[i][0] + 110, pos[i][1] + 40, { size: 15, color: C.sub }); wrap(l[2], pos[i][0] + 22, pos[i][1] + 62, 380, { size: 15, lh: 20 }); }); });
        alpha(seg(p, 0.75, 0.9), () => pill('Pasien = AML', 1075, 260, { size: 15 }));
      }
    },
    {
      title: 'Coba sendiri: boleh cabut sekarang?', dur: 4, interactive: true,
      init() { ST.pick = null; },
      caps: 'Pasien minta giginya dicabut hari ini. Pilih keputusanmu dan lihat akibatnya.',
      draw(G, p) {
        text('Trombosit 99.000/µL · neutrofil abnormal · Hb 8,6 g/dL · diagnosis AML belum dikonfirmasi', 640, 150, { size: 16, align: 'center', color: C.sub });
        if (ui.button('yes', 330, 180, 280, 54, 'Cabut sekarang', { active: ST.pick === 'y', size: 16 })) ST.pick = 'y';
        if (ui.button('no', 670, 180, 280, 54, 'Tunda, konsul dulu', { active: ST.pick === 'n', size: 16 })) ST.pick = 'n';
        if (ST.pick === 'y') {
          const now = performance.now() / 600;
          panel(80, 260, 520, 260, { fill: '#2A1218', stroke: C.bad });
          tooth(340, 360, 60, 90, {}); ctx.fillStyle = '#3B0F17'; rr(300, 400, 80, 60, 20); ctx.fill();
          for (let i = 0; i < 10; i++) { const ph = (now + i * 0.2) % 1; circle(330 + Math.sin(i) * 25, 410 + ph * 90, 5 * (1 - ph * 0.5), '#DC2626'); }
          text('Perdarahan sulit berhenti', 340, 500, { size: 16, weight: 700, align: 'center', color: C.bad });
          panel(640, 260, 560, 260, { fill: C.panel });
          text('Kenapa berbahaya', 664, 296, { size: 17, weight: 700, color: C.bad });
          wrap('Trombosit rendah → risiko perdarahan. Leukosit tidak berfungsi → risiko infeksi pasca cabut. Penyakit dasarnya (leukemia) belum ditangani. Pilihan yang tepat: tunda.', 664, 312, 510, { size: 16, lh: 22 });
        } else if (ST.pick === 'n') {
          panel(80, 260, 1120, 260, { fill: C.panel, stroke: C.ok });
          text('Tepat. Tunda pencabutan dan konsul penyakit dalam / hematologi-onkologi.', 104, 296, { size: 18, weight: 700, color: C.ok });
          text('Bila nanti gigi harus dicabut:', 104, 340, { size: 15, weight: 700, color: C.sub });
          ['Trombosit ≥ 50.000/µL (konsul)', 'Antibiotik bila ANC rendah', 'Cabut satu–dua gigi dulu, jahit, hemostatik lokal', 'Idealnya ≥ 10–14 hari (ideal 3 minggu) sebelum kemoterapi'].forEach((s, i) => { circle(116, 368 + i * 36, 5, C.maroon2); text(s, 132, 374 + i * 36, { size: 16 }); });
        } else {
          text('Pilih salah satu tombol di atas.', 640, 380, { size: 18, align: 'center', color: C.dim });
        }
      }
    },
    {
      title: 'Diagnosis dan tatalaksana', dur: 14,
      caps: [
        'Diagnosis: Acute Myelogenous Leukemia (AML). Dasarnya: gusi merah berdarah spontan, hematoma, demam, pucat-lemah, plus anemia + trombositopenia + leukositosis dengan monosit sangat tinggi.',
        'Langkah 1, konfirmasi: lab, aspirasi dan biopsi sumsum tulang. Langkah 2, kemoterapi oleh hematologi-onkologi.',
        'Langkah 3, dokter gigi menunda pencabutan sampai kondisi aman dan berkonsultasi dengan penyakit dalam / hematologi-onkologi.',
        'Langkah 4, perawatan suportif dan edukasi: jaga kebersihan mulut, kumur antiseptik, kenali tanda infeksi dan perdarahan.'
      ],
      ask: 'Sebutkan empat langkah tatalaksana pasien ini.',
      draw(G, p) {
        alpha(seg(p, 0, 0.15), () => { panel(70, 130, 1140, 80, { fill: '#2A1A24', stroke: C.maroon2 }); text('Diagnosis: Acute Myelogenous Leukemia (AML)', 640, 180, { size: 24, weight: 700, align: 'center', color: C.rose }); });
        const s = [['Konfirmasi', 'Lab, aspirasi dan biopsi sumsum tulang'], ['Kemoterapi', 'Ditangani hematologi-onkologi'], ['Tunda invasif', 'Tunda cabut sampai aman; konsul Sp.PD / hemato-onkologi'], ['Suportif', 'Edukasi kebersihan mulut, kumur antiseptik, kenali tanda infeksi & perdarahan']];
        s.forEach((x, i) => { const a = seg(p, 0.25 + i * 0.17, 0.4 + i * 0.17); alpha(a, () => { const X = 70 + i * 290; panel(X, 250, 260, 230, { fill: C.panel }); circle(X + 36, 290, 20, C.maroon); text(String(i + 1), X + 36, 297, { size: 18, weight: 700, align: 'center' }); text(x[0], X + 68, 297, { size: 19, weight: 700 }); wrap(x[1], X + 20, 330, 225, { size: 15, lh: 21 }); }); if (i < 3) arrow(70 + i * 290 + 262, 365, 70 + (i + 1) * 290 - 2, 365, { p: seg(p, 0.4 + i * 0.17, 0.5 + i * 0.17), color: C.maroon2 }); });
      }
    }
  ],
  quiz: [
    { q: 'Tiga kelainan hasil darah pasien SK 7 adalah…', o: ['Hb tinggi, trombosit tinggi, leukosit rendah', 'Hb rendah, trombosit rendah, leukosit sangat tinggi', 'Hb normal, trombosit rendah, leukosit normal', 'Hb rendah, trombosit tinggi, leukosit rendah', 'Semua normal kecuali monosit'], a: 1, ex: ['Kebalikan dari temuan pasien.', 'Hb 8,6 (anemia), trombosit 99.000 (trombositopenia), WBC 71.200 (leukositosis) dengan monosit 28.050.', 'Hb pasien rendah dan leukosit sangat tinggi.', 'Trombosit pasien rendah, leukosit tinggi.', 'Hb, trombosit, leukosit, neutrofil juga abnormal.'] },
    { q: 'Mengapa permintaan pencabutan gigi pasien ditunda?', o: ['Karena gigi masih bisa ditambal', 'Karena risiko perdarahan dan infeksi tinggi; perlu konsul hematologi dulu', 'Karena pasien demam akibat gigi berlubang', 'Karena anestesi lokal dikontraindikasikan pada leukemia', 'Karena pasien belum puasa'], a: 1, ex: ['Alasannya bukan soal restorasi.', 'Trombosit rendah dan leukosit tidak berfungsi membuat pencabutan berisiko; penyakit dasar harus dikonfirmasi dan ditangani.', 'Demam terkait leukemia/infeksi sistemik, bukan sekadar gigi.', 'Bukan alasan yang disebut di materi.', 'Tidak relevan untuk cabut dengan anestesi lokal.'] },
    { q: 'Subtipe AML yang khas dengan pembesaran gingiva adalah…', o: ['M0', 'M3', 'M4/M5 (monositik)', 'CLL', 'ALL'], a: 2, ex: ['Tidak disebut khas.', 'Tidak disebut khas untuk pembesaran gingiva di materi.', 'Infiltrasi gingiva khas pada M4/M5, cocok dengan monosit yang tinggi.', 'CLL bukan subtipe AML.', 'ALL bukan subtipe AML.'] },
    { q: 'Batas trombosit agar pencabutan bisa dipertimbangkan (dengan konsul) adalah…', o: ['≥ 10.000/µL', '≥ 20.000/µL', '≥ 50.000/µL', '≥ 150.000/µL wajib', 'Tidak ada batas'], a: 2, ex: ['Terlalu rendah, risiko perdarahan spontan.', 'Masih terlalu rendah.', 'Bila gigi harus dicabut: trombosit ≥ 50.000/µL dengan konsultasi.', 'Itu batas bawah normal, bukan syarat minimal tindakan.', 'Ada batas yang jelas.'] },
    { q: 'Leukemia akut yang paling sering pada anak adalah…', o: ['AML', 'CML', 'CLL', 'ALL', 'Mieloma multipel'], a: 3, ex: ['AML median usia 66 tahun.', 'CML rata-rata 65 tahun.', 'CLL median 65 tahun.', 'ALL: 75% leukemia akut anak, angka sembuh ±90%.', 'Mieloma bukan leukemia dan terjadi pada usia lanjut.'] },
    { q: 'Siapa yang menangani kemoterapi pasien ini?', o: ['Dokter gigi umum', 'Spesialis bedah mulut', 'Hematologi-onkologi', 'Spesialis periodonsia', 'Ahli gizi'], a: 2, ex: ['Dokter gigi berperan mengenali, menunda invasif, dan merujuk.', 'Bukan penanganan leukemia.', 'Kemoterapi ditangani hematologi-onkologi.', 'Bukan penanganan leukemia.', 'Bukan penanganan leukemia.'] }
  ]
});
