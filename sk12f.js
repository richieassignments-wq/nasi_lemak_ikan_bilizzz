const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, tooth } = G;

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
function face(cx, cy, s, o) {
  o = o || {};
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  rr(-40, 70, 80, 60, 20); ctx.fillStyle = o.skin || '#D9A67E'; ctx.fill();
  ellipse(0, 0, 86, 104, 0, o.skin || '#D9A67E');
  ctx.beginPath(); ctx.ellipse(0, -60, 90, 56, 0, Math.PI, Math.PI * 2); ctx.fillStyle = o.hair || '#1F1A17'; ctx.fill();
  if (o.long) { rr(-96, -60, 30, 150, 14); ctx.fill(); rr(66, -60, 30, 150, 14); ctx.fill(); }
  [-32, 32].forEach(x => { ellipse(x, -10, 16, 9, 0, o.sclera || '#F8FAFC'); circle(x, -10, 6, '#3F2A1E'); });
  line(0, -4, -6, 26, 'rgba(0,0,0,0.25)', 2);
  const lip = o.lipSwell || 0;
  ellipse(0, 52, 30 + lip * 14, 9 + lip * 9, 0, o.lipCol || '#B4535E');
  line(-28 - lip * 12, 52, 28 + lip * 12, 52, 'rgba(0,0,0,0.3)', 2);
  if (o.beard) for (let i = 0; i < 40; i++) circle(-50 + (i * 37) % 100, 60 + (i * 13) % 34, 1.5, 'rgba(0,0,0,0.35)');
  ctx.restore();
}

defineModule({
  code: 'SK12-F', sk: 12, skName: 'Hepar dan gastrointestinal',
  title: 'Kasus SK 12: bibir bengkak dan nyeri perut',
  scenes: [
    {
      title: 'Pasien 1 datang: bibir bengkak dan nyeri perut', dur: 16,
      caps: [
        'Laki-laki 30 tahun datang ke RSGM: bibir bengkak, ada sariawan di dalam mulut, dan mulut terasa berbenjol-benjol. Riwayat nyeri perut dan diare sejak beberapa bulan ini.',
        'Ekstraoral: bibir membesar dengan konsistensi kenyal. Intraoral: ulserasi multipel di lidah, dan mukosa bukal tampak cobblestoning (berbenjol seperti batu bulat).',
        'Petunjuknya ada dua: mulut dan perut. Lesi mulut seperti ini bisa muncul sebelum lesi usus. Penyakit apa yang menghubungkan keduanya?'
      ],
      ask: 'Penyakit apa yang cocok dengan bibir bengkak, cobblestoning, dan diare kronis?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        face(230, 300, 1.25, { lipSwell: k >= 1 ? seg(p, 0.33, 0.45) : 0.35, beard: true });
        text('Laki-laki, 30 tahun', 230, 490, { size: 16, weight: 700, align: 'center' });
        if (k >= 1) alpha(seg(p, 0.35, 0.45), () => { arrow(330, 420, 280, 375, { color: C.warn, lw: 2 }); text('bibir membesar, kenyal', 340, 432, { size: 13, color: C.warn }); });
        const K = [['Bibir bengkak', 0], ['Sariawan di dalam mulut', 0], ['Mulut terasa berbenjol-benjol', 0], ['Nyeri perut + diare berbulan-bulan', 0]];
        if (k === 0) K.forEach((c, i) => alpha(seg(p, 0.03 + i * 0.04, 0.09 + i * 0.04), () => { panel(500, 150 + i * 88, 720, 72, { fill: i === 3 ? '#3B2A12' : C.panel, stroke: i === 3 ? C.warn : C.border }); text(c[0], 524, 194 + i * 88, { size: 19, weight: 600 }); }));
        if (k >= 1) {
          panel(500, 140, 340, 380, { fill: C.panel2 });
          text('Mukosa bukal', 670, 168, { size: 15, weight: 700, color: C.sub, align: 'center' });
          rr(520, 184, 300, 180, 18); ctx.fillStyle = '#C9787F'; ctx.fill();
          for (let i = 0; i < 30; i++) { const x = 545 + (i % 6) * 50 + (Math.floor(i / 6) % 2) * 22, y = 205 + Math.floor(i / 6) * 34; circle(x, y, 17, '#D99AA0', '#9F4A54', 1.5); }
          text('cobblestoning', 670, 390, { size: 16, weight: 700, color: C.rose, align: 'center' });
          panel(860, 140, 360, 380, { fill: C.panel2 });
          text('Lidah', 1040, 168, { size: 15, weight: 700, color: C.sub, align: 'center' });
          ellipse(1040, 290, 130, 100, 0, '#D07C84');
          [[990, 250], [1080, 270], [1020, 330], [1100, 330], [960, 310]].forEach((u, i) => ellipse(u[0], u[1], 14, 9, i, '#F5F5DC', '#B91C3C', 2));
          text('ulserasi multipel', 1040, 430, { size: 16, weight: 700, color: C.rose, align: 'center' });
          if (k === 2) { const pl = 0.5 + 0.5 * Math.sin(tt * 3); panel(500, 450, 720, 64, { fill: rgba('#3B2A12', 0.95), stroke: C.warn }); text('mulut  +  nyeri perut & diare  =  ?', 860, 490, { size: 20, weight: 800, align: 'center', color: mix('#FBBF24', '#FDE68A', pl) }); }
        }
      }
    },
    {
      title: 'Diagnosis pasien 1: penyakit Crohn', dur: 18,
      caps: [
        'Diagnosis kerja: penyakit Crohn. Pembengkakan difus bibir bawah, cobblestoning mukosa bukal, dan ulserasi multipel (aftosa) adalah ciri khas Crohn, didukung gejala sistemik nyeri perut kronis dan diare.',
        'Diagnosis banding: orofacial granulomatosis (OFG). Tampilannya sangat sulit dibedakan: bibir bengkak, nodul bulat multipel di lidah, tapi tanpa keterlibatan usus. Bisa karena organ transplant atau alergi makanan.',
        'Pembedanya: pemeriksaan gastrointestinal (endoskopi dan kolonoskopi). Prognosis pasien 1 cenderung baik (dubia ad bonam).'
      ],
      ask: 'Apa diagnosis banding pasien 1, dan bagaimana membedakannya?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const clues = ['Bibir bengkak difus', 'Cobblestoning mukosa bukal', 'Ulserasi multipel (aftosa)', 'Nyeri perut kronis + diare'];
        clues.forEach((c, i) => alpha(seg(p, 0.02 + i * 0.03, 0.08 + i * 0.03), () => { panel(70, 140 + i * 96, 360, 76, { fill: C.panel }); text(c, 90, 184 + i * 96, { size: 16, weight: 600 }); arrow(434, 178 + i * 96, 520, 300, { color: rgba(C.maroon2, 0.7), lw: 2 }); }));
        alpha(seg(p, 0.15, 0.25), () => { panel(530, 220, 330, 160, { fill: '#2A1A24', stroke: C.maroon2, lw: 2 }); text('Diagnosis kerja', 695, 262, { size: 15, weight: 700, color: C.sub, align: 'center' }); text('Penyakit Crohn', 695, 310, { size: 28, weight: 800, color: C.rose, align: 'center' }); text('ciri khas oral + gejala sistemik', 695, 346, { size: 13, color: C.sub, align: 'center' }); });
        if (k >= 1) alpha(seg(p, 0.36, 0.46), () => {
          card(890, 140, 330, 250, 'Diagnosis banding: OFG', 'Orofacial granulomatosis. Sangat sulit dibedakan secara klinis: bibir bengkak, nodul bulat multipel di lidah; tanpa keterlibatan usus. Bisa karena organ transplant atau alergi makanan.', { on: true, col: C.warn, bs: 14 });
        });
        if (k === 2) {
          card(530, 410, 690, 116, 'Pembeda', 'Pemeriksaan gastrointestinal: endoskopi dan kolonoskopi. Ada lesi usus → Crohn; tanpa keterlibatan usus → OFG.', { on: true, col: C.ok, bs: 15 });
          pill('Prognosis: dubia ad bonam (cenderung baik)', 530, 396 - 34, { size: 14, fill: '#052E1A', stroke: C.ok });
        }
      }
    },
    {
      title: 'Tatalaksana pasien 1', dur: 20,
      caps: [
        'Lesi mulut: benzydamine HCl untuk mengurangi radang ulser dan bibir bengkak; kumur chlorhexidine glukonat 0,12% untuk mengurangi risiko superinfeksi dan mempercepat penyembuhan. Hindari pemicu: pedas, asam, alkohol. Cobblestoning membaik saat radang sistemik terkontrol.',
        'KIE (komunikasi, informasi, edukasi): penyakitnya jangka panjang sehingga butuh monitoring rutin, ditangani bersama gastroenterolog dan dokter gigi. Kontrol stres dan pola makan bisa mengurangi flare (kambuh).',
        'Rujuk ke SpPD-Gastroenterologi: kolonoskopi + biopsi, darah lengkap (CRP, ESR, fecal calprotectin), lalu terapi: 5-ASA (lini pertama), kortikosteroid sistemik seperti prednisolon (induksi remisi), imunosupresan (azatioprin, 6-MP, metotreksat), anti-TNF (infliximab, adalimumab).'
      ],
      ask: 'Obat kumur apa yang dipakai untuk lesi mulut pasien 1?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const T = [['Lesi oral', 'dokter gigi'], ['KIE', 'pasien'], ['Rujukan', 'SpPD-Gastroenterologi']];
        T.forEach((s, i) => { const on = i === k; panel(70 + i * 390, 134, 370, 56, { fill: on ? C.maroon : C.panel, stroke: on ? C.rose : C.border, shadow: false }); text(s[0], 90 + i * 390, 168, { size: 17, weight: 700 }); text(s[1], 420 + i * 390, 168, { size: 13, color: on ? C.rose : C.sub, align: 'right' }); });
        if (k === 0) {
          card(70, 206, 560, 150, 'Benzydamine HCl', 'Membantu mengurangi inflamasi pada ulserasi dan pembengkakan bibir.', { on: true, ts: 19, bs: 16 });
          card(70, 372, 560, 150, 'Chlorhexidine glukonat 0,12%', 'Obat kumur antiseptik: mengurangi risiko superinfeksi dan mempercepat penyembuhan lesi.', { on: true, ts: 19, bs: 16 });
          card(660, 206, 560, 150, 'Hindari pemicu', 'Makanan pedas, asam, dan alkohol.', { col: C.warn, ts: 19, bs: 16 });
          card(660, 372, 560, 150, 'Cobblestoning', 'Membaik saat inflamasi sistemik terkontrol.', { col: C.ok, ts: 19, bs: 16 });
        }
        if (k === 1) {
          bullets(['Penyakit bersifat jangka panjang → butuh monitoring rutin', 'Harus ditangani kolaborasi gastroenterolog + dokter gigi', 'Kontrol stres dan pola makan dapat mengurangi flare', 'Hindari makanan pedas/asam, alkohol, rokok'], 90, 230, 1100, { size: 20, lh: 26, gap: 22 });
        }
        if (k === 2) {
          card(70, 206, 560, 316, 'Pemeriksaan konfirmasi', '', { on: true });
          bullets(['Kolonoskopi + biopsi', 'Tes darah lengkap: CRP, ESR, fecal calprotectin'], 92, 250, 516, { size: 17, lh: 22, gap: 14 });
          const L = [['5-ASA', 'mesalamine / sulfasalazine · lini pertama'], ['Kortikosteroid sistemik', 'misal prednisolon · induksi remisi'], ['Imunosupresan', 'azatioprin, 6-merkaptopurin, metotreksat'], ['Anti-TNF', 'infliximab, adalimumab · sedang–berat / tak respons']];
          L.forEach((l, i) => alpha(seg(p, 0.7 + i * 0.03, 0.76 + i * 0.03), () => { const Y = 206 + i * 80; panel(660, Y, 560, 70, { fill: C.panel }); circle(690, Y + 35, 15, C.maroon2); text(String(i + 1), 690, Y + 41, { size: 14, weight: 800, align: 'center' }); text(l[0], 716, Y + 30, { size: 16, weight: 700, color: C.rose }); text(l[1], 716, Y + 54, { size: 14 }); }));
        }
      }
    },
    {
      title: 'Pasien 2: adiknya ingin cabut gigi', dur: 17,
      caps: [
        'Perempuan 26 tahun, adik pasien 1, ingin mencabut gigi belakang kiri bawah yang berlubang besar. Gusinya mudah berdarah saat menyikat gigi.',
        'Riwayat maag yang sering kambuh bila telat makan. Ada tindikan di lidah dan tato di tangan, sering minum soju. Akhir-akhir ini sering mual dan air seninya berwarna gelap.',
        'Ekstraoral: jaundice di mata dan kulit. Intraoral: kebersihan mulut buruk, kalkulus sub- dan supragingiva, gigi 36 dan 37 nekrosis pulpa (rencana ekstraksi).'
      ],
      ask: 'Mengapa sklera pasien 2 kuning dan urinenya gelap?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const yel = k === 2 ? seg(p, 0.68, 0.8) : 0.25;
        face(220, 300, 1.25, { long: true, skin: mix('#D9A67E', '#D8B254', yel * 0.6), sclera: mix('#F8FAFC', '#E9C84A', yel), hair: '#2B1D16' });
        text('Perempuan, 26 tahun', 220, 490, { size: 16, weight: 700, align: 'center' });
        if (k === 0) {
          panel(470, 140, 750, 380, { fill: C.panel2 });
          [36, 37].forEach((n, i) => { tooth(700 + i * 130, 340, 100, 160, {}); ellipse(700 + i * 130, 290, 26, 18, 0, '#1F1A17'); text(String(n), 700 + i * 130, 460, { size: 18, weight: 800, align: 'center', color: C.rose }); });
          rr(620, 360, 270, 30, 10); ctx.fillStyle = '#E58A9A'; ctx.fill();
          for (let i = 0; i < 5; i++) circle(650 + i * 50, 396 + (performance.now() / 20 + i * 30) % 40, 4, '#DC2626');
          text('ingin dicabut', 765, 180, { size: 18, weight: 700, align: 'center' });
          text('gusi mudah berdarah', 1060, 380, { size: 15, color: C.bad, align: 'center' });
        }
        if (k === 1) {
          const R = [['Maag sering kambuh bila telat makan', C.sub], ['Tindikan di lidah', C.warn], ['Tato di tangan', C.warn], ['Sering minum soju', C.bad], ['Sering mual', C.sub], ['Air seni berwarna gelap', '#B45309']];
          R.forEach((r, i) => alpha(seg(p, 0.35 + i * 0.03, 0.41 + i * 0.03), () => { const X = 470 + (i % 2) * 380, Y = 150 + Math.floor(i / 2) * 120; panel(X, Y, 360, 100, { fill: C.panel, stroke: r[1] }); wrap(r[0], X + 20, Y + 34, 320, { size: 18, lh: 23, weight: 600 }); }));
        }
        if (k === 2) {
          card(470, 140, 360, 380, 'Ekstraoral', '', { on: true, col: C.warn, ts: 19 });
          bullets(['Jaundice di mata', 'Jaundice di kulit'], 492, 190, 320, { size: 18, gap: 14, dot: C.warn });
          card(860, 140, 360, 380, 'Intraoral', '', { on: true, ts: 19 });
          bullets(['Oral hygiene buruk', 'Kalkulus sub- dan supragingiva', 'Gigi 36 dan 37 nekrosis pulpa', 'Rencana: ekstraksi'], 882, 190, 320, { size: 18, gap: 14 });
        }
      }
    },
    {
      title: 'Diagnosis pasien 2: hepatitis alkoholik', dur: 17,
      caps: [
        'Sklera ikterik (mata kuning) + urine gelap: bilirubin meningkat karena kerusakan sel hati (hepatoseluler).',
        'Gusi mudah berdarah: faktor koagulasi menurun, karena hati yang membuatnya sedang rusak. Ditambah riwayat konsumsi alkohol yang signifikan, diagnosis kerjanya alcoholic hepatitis.',
        'Hepatitis B/C juga dipertimbangkan karena ada tindikan dan tato, dengan temuan yang mirip: jaundice, urine gelap, risiko perdarahan, gangguan koagulasi. Prognosis cenderung baik (dubia ad bonam).'
      ],
      ask: 'Mengapa gusi pasien 2 mudah berdarah?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const R = [['Sklera ikterik + urine gelap', 'bilirubin ↑ (kerusakan hepatoseluler)', 0], ['Gingiva mudah berdarah', 'faktor koagulasi ↓', 1], ['Riwayat alkohol (soju)', 'konsumsi alkohol signifikan', 1]];
        R.forEach((r, i) => alpha(r[2] <= k ? 1 : 0.25, () => { panel(70, 140 + i * 118, 440, 100, { fill: C.panel, stroke: r[2] === k ? C.maroon2 : C.border }); text(r[0], 92, 178 + i * 118, { size: 17, weight: 700 }); text('→ ' + r[1], 92, 208 + i * 118, { size: 15, color: C.rose }); arrow(514, 190 + i * 118, 580, 300, { color: rgba(C.maroon2, 0.7), lw: 2 }); }));
        alpha(k >= 1 ? seg(p, 0.4, 0.5) : 0, () => { panel(590, 220, 330, 160, { fill: '#2A1A24', stroke: C.maroon2, lw: 2 }); text('Diagnosis kerja', 755, 262, { size: 15, weight: 700, color: C.sub, align: 'center' }); text('Alcoholic hepatitis', 755, 310, { size: 26, weight: 800, color: C.rose, align: 'center' }); text('hepatitis alkoholik', 755, 346, { size: 13, color: C.sub, align: 'center' }); });
        if (k === 0) { panel(590, 150, 630, 300, { fill: C.panel2 }); text('Bilirubin', 905, 190, { size: 18, weight: 700, color: C.warn, align: 'center' }); rr(800, 220, 60, 200, 10); ctx.fillStyle = C.border; ctx.fill(); const b = seg(p, 0.05, 0.25); rr(800, 420 - 190 * b, 60, 190 * b, 10); ctx.fillStyle = '#E9C84A'; ctx.fill(); text('mata & kulit kuning', 1000, 300, { size: 15, color: C.warn }); text('urine gelap', 1000, 340, { size: 15, color: '#D97706' }); }
        if (k === 2) {
          alpha(seg(p, 0.7, 0.8), () => card(950, 140, 270, 250, 'Juga dipikirkan: Hepatitis B/C', 'Karena tindikan dan tato. Temuan mirip: jaundice, urine gelap, risiko perdarahan, gangguan koagulasi.', { on: true, col: C.warn, bs: 14 }));
          alpha(seg(p, 0.8, 0.9), () => pill('Prognosis: dubia ad bonam (cenderung baik)', 590, 410, { size: 14, fill: '#052E1A', stroke: C.ok }));
        }
      }
    },
    {
      title: 'Coba sendiri: amankah scaling hari ini?', dur: 6, interactive: true,
      caps: 'Geser hasil lab pasien 2. Scaling hanya boleh bila INR ≤ 3,5 dan trombosit ≥ 50.000/µL. Ekstraksi 36 dan 37 (tindakan invasif) ditunda sampai status hepar dan koagulasi dinyatakan aman.',
      init(S) { ui.set('inr', 2.0); ui.set('plt', 120); },
      draw(G, p, t, S) {
        const inr = ui.slider('inr', 90, 146, 480, 1, 5, 2.0, { step: 0.1, label: 'INR', fmt: v => v.toFixed(1).replace('.', ','), bands: [[1, 3.5, C.ok], [3.5, 5, C.bad]] });
        const plt = ui.slider('plt', 90, 216, 480, 10, 300, 120, { step: 5, label: 'Trombosit (ribu/µL)', fmt: v => Math.round(v * 1000).toLocaleString('id-ID') + '/µL', bands: [[10, 50, C.bad], [50, 300, C.ok]] });
        const okI = inr <= 3.5 + 1e-9, okP = plt >= 50 - 1e-9;
        const ok = okI && okP;
        panel(70, 290, 520, 240, { fill: C.panel2 });
        text('Syarat scaling', 92, 322, { size: 15, weight: 700, color: C.sub });
        text((okI ? '✓' : '✗') + '  INR ≤ 3,5', 92, 364, { size: 20, weight: 700, color: okI ? C.ok : C.bad });
        text((okP ? '✓' : '✗') + '  Trombosit ≥ 50.000/µL', 92, 404, { size: 20, weight: 700, color: okP ? C.ok : C.bad });
        wrap('Lab sebelum prosedur apa pun: fungsi hepar (bilirubin, albumin), koagulasi (PT/INR, aPTT), CBC.', 92, 440, 480, { size: 14, lh: 19, color: C.sub });
        panel(620, 140, 600, 190, { fill: ok ? '#052E1A' : '#3B0D0D', stroke: ok ? C.ok : C.bad });
        text('Scaling', 644, 176, { size: 16, weight: 700, color: C.sub });
        text(ok ? 'BOLEH' : 'TUNDA', 644, 232, { size: 44, weight: 800, color: ok ? C.ok : C.bad });
        wrap(ok ? 'Siapkan hemostatik lokal (gelatin sponge, oxidized cellulose). Hindari trauma mekanis.' : 'Belum memenuhi syarat. Konsultasi dengan internis.', 644, 256, 556, { size: 15, lh: 20 });
        panel(620, 346, 600, 184, { fill: '#3B2A12', stroke: C.warn });
        text('Ekstraksi 36 dan 37', 644, 382, { size: 16, weight: 700, color: C.sub });
        text('TUNDA', 644, 432, { size: 34, weight: 800, color: C.warn });
        wrap('Tindakan invasif ditunda sampai status hepar dan koagulasi aman, apa pun angka hari ini.', 644, 454, 556, { size: 15, lh: 20 });
      }
    },
    {
      title: 'Tatalaksana pasien 2', dur: 18,
      caps: [
        'Konsultasi dengan internis dan periksa lab sebelum prosedur apa pun: fungsi hepar lengkap (bilirubin, albumin, dll), fungsi koagulasi (PT/INR, aPTT), dan hitung darah lengkap (CBC).',
        'Tunda ekstraksi 36 dan 37 sampai status hepar dan koagulasi aman. Scaling hanya bila INR ≤ 3,5 dan trombosit ≥ 50.000/µL; siapkan hemostatik lokal. Kumur chlorhexidine glukonat 0,12% 2× sehari, hindari trauma mekanis karena gusi mudah berdarah.',
        'Kolaborasi medis wajib: rujuk ke SpPD-KGEH / hepatologi. Terapi kondisi akut alcoholic hepatitis: stop alkohol + glukokortikoid seperti prednisolon.'
      ],
      ask: 'Apa terapi kondisi akut alcoholic hepatitis pada pasien 2?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const S = [['1. Konsul & lab', ['Konsultasi dengan internis', 'Fungsi hepar lengkap: bilirubin, albumin', 'Koagulasi: PT/INR, aPTT', 'Hitung darah lengkap (CBC)']], ['2. Tatalaksana dental', ['Tunda ekstraksi 36 & 37 sampai hepar & koagulasi aman', 'Scaling hanya bila INR ≤ 3,5 dan trombosit ≥ 50.000/µL', 'Hemostatik lokal: gelatin sponge, oxidized cellulose', 'Chlorhexidine 0,12% kumur 2×/hari; hindari trauma mekanis']], ['3. Kolaborasi medis', ['Wajib rujuk ke SpPD-KGEH / hepatologi', 'Alcoholic hepatitis akut: stop alkohol', '+ glukokortikoid, misal prednisolon']]];
        S.forEach((s, i) => { const on = i === k; const X = 70 + i * 390; alpha(i <= k ? 1 : 0.3, () => { panel(X, 140, 370, 390, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); text(s[0], X + 20, 176, { size: 18, weight: 800, color: C.rose }); bullets(s[1], X + 20, 200, 334, { size: 16, lh: 21, gap: 14 }); if (i < 2) arrow(X + 372, 335, X + 388, 335, { color: C.maroon2, lw: 3 }); }); });
      }
    }
  ],
  quiz: [
    { q: 'Diagnosis kerja pasien 1 (bibir bengkak, cobblestoning, ulser multipel, nyeri perut dan diare kronis) adalah…', o: ['Kolitis ulseratif', 'Penyakit Crohn', 'GERD', 'Alcoholic hepatitis', 'Kolitis pseudomembranosa'], a: 1, ex: ['Kolitis ulseratif khasnya pyostomatitis vegetans, bukan bibir bengkak dan cobblestoning.', 'Bibir bengkak difus, cobblestoning, ulser aftosa + nyeri perut dan diare kronis adalah ciri khas Crohn.', 'GERD menyebabkan erosi gigi dan rasa asam, tanpa bibir bengkak.', 'Alcoholic hepatitis adalah diagnosis pasien 2 (jaundice, alkohol).', 'Kolitis pseudomembranosa terjadi setelah antibiotik, bukan pola ini.'] },
    { q: 'Diagnosis banding pasien 1 dan cara membedakannya adalah…', o: ['GERD, dengan urea breath test', 'Orofacial granulomatosis, dengan endoskopi dan kolonoskopi', 'Hepatitis B, dengan HBsAg', 'Ulkus duodenum, dengan biopsi lidah', 'Tidak ada diagnosis banding'], a: 1, ex: ['GERD bukan DD pasien 1; UBT untuk H. pylori.', 'OFG sangat mirip secara klinis tapi tanpa keterlibatan usus; dibedakan lewat endoskopi dan kolonoskopi.', 'Hepatitis B dipertimbangkan pada pasien 2, bukan pasien 1.', 'Ulkus duodenum bukan DD dan tidak didiagnosis dengan biopsi lidah.', 'Ada: orofacial granulomatosis.'] },
    { q: 'Obat kumur untuk lesi mulut pasien 1 adalah…', o: ['Chlorhexidine glukonat 0,12%', 'Alkohol 70%', 'Benzydamine HCl', 'Vankomisin oral', 'Antasida'], a: 0, ex: ['Chlorhexidine 0,12% untuk mengurangi risiko superinfeksi dan mempercepat penyembuhan.', 'Alkohol justru termasuk pemicu yang dihindari.', 'Benzydamine dipakai untuk mengurangi radang, tapi yang disebut obat kumur antiseptik adalah chlorhexidine.', 'Vankomisin oral untuk kolitis pseudomembranosa.', 'Antasida bukan obat kumur untuk lesi oral.'] },
    { q: 'Terapi lini pertama yang diberikan SpPD-Gastroenterologi untuk pasien 1 adalah…', o: ['5-ASA (mesalamine/sulfasalazine)', 'Infliximab', 'Interferon alfa', 'Transplantasi hati', 'Ribavirin'], a: 0, ex: ['5-ASA (mesalamine/sulfasalazine) lini pertama.', 'Anti-TNF untuk kasus sedang–berat atau tak respons terapi lain.', 'Interferon alfa dipakai pada hepatitis virus.', 'Transplantasi hati untuk sirosis tahap akhir, bukan Crohn.', 'Ribavirin obat hepatitis C.'] },
    { q: 'Sklera ikterik dan urine gelap pada pasien 2 disebabkan…', o: ['Bilirubin meningkat karena kerusakan sel hati', 'Kurang minum', 'Efek tato', 'Infeksi saluran kemih', 'Anemia defisiensi besi'], a: 0, ex: ['Kerusakan hepatoseluler membuat bilirubin naik: mata kuning dan urine gelap.', 'Dehidrasi tidak menjelaskan mata kuning.', 'Tato jadi alasan mencurigai HBV/HCV, bukan langsung penyebab kuning.', 'Infeksi saluran kemih tidak disebut di kasus.', 'Anemia defisiensi besi menyebabkan pucat, bukan kuning.'] },
    { q: 'Diagnosis kerja pasien 2 adalah…', o: ['Alcoholic hepatitis', 'Penyakit Crohn', 'NAFLD', 'Ulkus duodenum', 'Hepatitis A'], a: 0, ex: ['Jaundice, urine gelap, gusi mudah berdarah + riwayat alkohol signifikan → alcoholic hepatitis.', 'Crohn adalah diagnosis pasien 1.', 'NAFLD terjadi pada orang yang sedikit/tidak minum alkohol; pasien 2 sering minum soju.', 'Maag sering kambuh, tapi diagnosis kerja di kasus adalah hepatitis alkoholik.', 'Hepatitis A tidak disebut; yang ikut dipertimbangkan Hepatitis B/C karena tato dan tindikan.'] },
    { q: 'Gusi pasien 2 mudah berdarah karena…', o: ['Faktor koagulasi menurun', 'Terlalu banyak trombosit', 'Kekurangan kalsium', 'Efek GERD', 'Vitamin B12 berlebih'], a: 0, ex: ['Hati yang rusak membuat faktor koagulasi lebih sedikit, jadi gusi mudah berdarah.', 'Masalahnya justru trombosit bisa turun pada penyakit hati, bukan berlebih.', 'Kalsium tidak disebut sebagai penyebab perdarahan di kasus.', 'GERD menyebabkan erosi gigi, bukan gusi berdarah.', 'B12 berlebih tidak berkaitan dengan perdarahan.'] },
    { q: 'Scaling pada pasien 2 hanya boleh dilakukan bila…', o: ['INR ≤ 3,5 dan trombosit ≥ 50.000/µL', 'INR ≥ 5', 'Trombosit < 20.000/µL', 'Kapan saja tanpa lab', 'Setelah ekstraksi 36 dan 37'], a: 0, ex: ['Syarat scaling: INR ≤ 3,5 dan trombosit ≥ 50.000/µL, siapkan hemostatik lokal.', 'INR setinggi itu justru berisiko perdarahan.', 'Trombosit < 20.000 di bawah syarat 50.000/µL.', 'Lab wajib sebelum prosedur apa pun.', 'Ekstraksi justru ditunda sampai status hepar dan koagulasi aman.'] },
    { q: 'Terapi kondisi akut alcoholic hepatitis pasien 2 adalah…', o: ['Stop alkohol + glukokortikoid seperti prednisolon', 'Lanjut minum alkohol sedikit', 'Interferon + ribavirin', '5-ASA', 'Vankomisin oral'], a: 0, ex: ['Stop alkohol + glukokortikoid (prednisolon), lewat rujukan ke SpPD-KGEH/hepatologi.', 'Abstinensi total adalah kunci; minum sedikit tetap tidak dianjurkan.', 'Interferon + ribavirin untuk hepatitis C kronis.', '5-ASA untuk IBD (pasien 1).', 'Vankomisin oral untuk kolitis pseudomembranosa.'] }
  ]
});
