const { C, ctx, ui, text, wrap, panel, pill, circle, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mouth } = G;
const K = { inv: true, g6pd: false, b12: false, hemo: false, scd: false, chk24: true, ancLong: false };

function gauge(x, y, w, label, val, min, max, bands, unit, f) {
  text(label, x, y, { size: 15, weight: 700 });
  bands.forEach(b => { const a = x + (b[0] - min) / (max - min) * w, c = x + (b[1] - min) / (max - min) * w; rr(a, y + 12, c - a, 16, 4); ctx.fillStyle = rgba(b[2], 0.55); ctx.fill(); });
  const vx = x + clamp((val - min) / (max - min), 0, 1) * w; circle(vx, y + 20, 10, C.text);
  text((f ? f(val) : val) + ' ' + unit, x + w, y, { size: 15, weight: 700, align: 'right', color: C.rose });
}
const id = v => Math.round(v).toLocaleString('id-ID');

function card(x, y, w, h, title, lines, on, col) {
  panel(x, y, w, h, { fill: on ? '#2A1A24' : C.panel, stroke: on ? (col || C.maroon2) : C.border });
  text(title, x + 18, y + 32, { size: 18, weight: 700, color: col || C.rose });
  lines.forEach((l, i) => { circle(x + 24, y + 60 + i * 30, 4, C.maroon2); wrap(l, x + 36, y + 50 + i * 30, w - 50, { size: 14, lh: 18 }); });
}

defineModule({
  code: 'SK7-D', sk: 7, skName: 'Kelainan darah',
  title: 'Kalkulator keputusan: aman dirawat hari ini?',
  scenes: [
    {
      title: 'Empat pertanyaan sebelum menyentuh pasien', dur: 10,
      caps: [
        'Sebelum merawat pasien kelainan darah, dokter gigi menjawab empat pertanyaan.',
        'Sel darah merah: cukupkah oksigen? Sel darah putih: cukupkah pertahanan terhadap infeksi?',
        'Trombosit dan koagulasi: bisakah darah membeku? Obat: apakah pasien minum antikoagulan atau antiplatelet?'
      ],
      ask: 'Sebutkan empat hal yang dinilai sebelum merawat pasien kelainan darah.',
      draw(G, p) {
        const q = [['Eritrosit', 'Hb, SpO₂ → oksigen cukup?', '#C2414B'], ['Leukosit', 'ANC → infeksi?', '#94A3B8'], ['Trombosit & koagulasi', 'Hitung trombosit, PT/INR, aPTT → bisa membeku?', '#C4B5FD'], ['Obat', 'Warfarin, aspirin, clopidogrel, DOAC?', C.warn]];
        q.forEach((c, i) => { const a = seg(p, 0.1 + i * 0.18, 0.3 + i * 0.18); alpha(a, () => { const x = 70 + i * 290; panel(x, 170 + (1 - a) * 30, 260, 260, { fill: C.panel }); circle(x + 130, 240, 38, rgba(c[2], 0.25), c[2], 3); text(String(i + 1), x + 130, 252, { size: 30, weight: 800, align: 'center', color: c[2] }); text(c[0], x + 130, 320, { size: 19, weight: 700, align: 'center' }); wrap(c[1], x + 24, 340, 212, { size: 15, lh: 20, align: 'center', color: C.sub }); }); });
      }
    },
    {
      title: 'Sel darah merah: kapan menunda?', dur: 11,
      caps: [
        'Tunda perawatan rutin bila Hb < 11 g/dL, pasien sesak, atau SpO₂ < 91%. Bila Hb < 10 g/dL: hanya perawatan paliatif.',
        'Hindari sulfonamid, aspirin, kloramfenikol (G6PD), prilokain, anestesi umum, dan sedatif yang menekan napas. Epinefrin maksimal 1:100.000.',
        'Defisiensi B12: hindari N₂O. Sickle cell: hidrasi, oksigenasi, janji singkat, hindari bedah elektif. Anemia aplastik: konsul medis.'
      ],
      ask: 'Berapa batas Hb untuk menunda perawatan rutin, dan berapa untuk hanya paliatif?',
      draw(G, p) {
        const hb = lerp(14, 9, seg(p, 0.05, 0.4));
        gauge(70, 160, 520, 'Hemoglobin', hb, 6, 16, [[6, 10, C.bad], [10, 11, C.warn], [11, 16, C.ok]], 'g/dL', v => v.toFixed(1).replace('.', ','));
        const st = hb < 10 ? ['Hanya paliatif', C.bad] : hb < 11 ? ['Tunda perawatan rutin', C.warn] : ['Rawat seperti biasa', C.ok];
        panel(70, 220, 520, 60, { fill: C.panel, stroke: st[1] }); text(st[0], 330, 258, { size: 20, weight: 700, align: 'center', color: st[1] });
        text('SpO₂ < 91% atau sesak → tunda juga', 70, 320, { size: 15, color: C.sub });
        card(640, 140, 580, 170, 'Hindari', ['Sulfonamid, aspirin, kloramfenikol (G6PD)', 'Prilokain, anestesi umum, sedatif depresan napas', 'Epinefrin maksimal 1:100.000'], p > 0.35 && p < 0.7);
        card(640, 330, 580, 170, 'Kondisi khusus', ['Defisiensi B12: hindari N₂O', 'Sickle cell: hidrasi, oksigen, janji singkat, tanpa bedah elektif', 'Aplastik: konsul medis (risiko perdarahan + infeksi)'], p >= 0.7);
        ui.tip(560, 320, 'SpO₂: saturasi oksigen darah yang diukur pulse oximeter di jari.');
      }
    },
    {
      title: 'Sel darah putih: ANC dan infeksi', dur: 11,
      caps: [
        'ANC (absolute neutrophil count) = jumlah neutrofil sebenarnya. Neutropenia bila ANC < 1.500/µL: ringan 1.000–1.500, sedang 500–1.000, berat < 500.',
        'Risiko infeksi naik bila ANC < 1.000. Beri antibiotik bila ANC < 1.000/µL lebih dari 7 hari.',
        'Sebelum kemo/radioterapi: eliminasi fokus infeksi. Ekstraksi idealnya ≥ 10–14 hari (ideal 3 minggu) sebelum kemoterapi.'
      ],
      ask: 'Kapan pasien neutropenia perlu antibiotik sebelum tindakan?',
      draw(G, p) {
        const anc = lerp(2500, 300, seg(p, 0.05, 0.6));
        gauge(70, 160, 1140, 'ANC (neutrofil absolut)', anc, 0, 3000, [[0, 500, C.bad], [500, 1000, '#F97316'], [1000, 1500, C.warn], [1500, 3000, C.ok]], '/µL', id);
        [['berat <500', 250], ['sedang 500–1.000', 750], ['ringan 1.000–1.500', 1250], ['normal ≥1.500', 2250]].forEach(l => text(l[0], 70 + l[1] / 3000 * 1140, 220, { size: 13, color: C.sub, align: 'center' }));
        const n = Math.round(clamp(anc / 2500, 0, 1) * 14); const now = performance.now() / 900;
        for (let i = 0; i < 14; i++) { const on = i < n; G.cellBlob(120 + i * 40, 290 + Math.sin(now + i) * 4, 14, on ? '#94A3B8' : rgba('#94A3B8', 0.12), on ? '#475569' : rgba('#475569', 0.15), { nr: 0.4, phase: i }); }
        if (anc < 1000) for (let i = 0; i < 10; i++) circle(720 + (i % 5) * 26 + Math.sin(now * 2 + i) * 6, 280 + Math.floor(i / 5) * 24, 5, C.ok);
        alpha(anc < 1000 ? 1 : 0.2, () => text('bakteri lolos', 770, 340, { size: 14, color: C.ok, align: 'center' }));
        panel(70, 380, 560, 110, { fill: C.panel }); wrap('Antibiotik bila ANC < 1.000/µL lebih dari 7 hari. Risiko infeksi mulai naik di bawah 1.000.', 90, 398, 520, { size: 16, lh: 22 });
        panel(660, 380, 560, 110, { fill: C.panel, stroke: p > 0.66 ? C.maroon2 : C.border }); wrap('Sebelum kemoterapi: eliminasi fokus infeksi; cabut ≥ 10–14 hari (ideal 3 minggu) sebelumnya.', 680, 398, 520, { size: 16, lh: 22 });
      }
    },
    {
      title: 'Trombosit, koagulasi, hemofilia', dur: 13,
      caps: [
        'Cek trombosit dan tes koagulasi, identifikasi antikoagulan. Hindari aspirin dan NSAID.',
        'Trombosit < 50.000/µL: hindari tindakan invasif. < 40.000: pertimbangkan transfusi (konsul).',
        'Hemofilia: rencanakan bersama unit hemofilia, scaling bertahap, cabut 1–2 gigi dulu. Kuretase butuh ±30% faktor; bedah invasif 50–100 IU/dL.',
        'Anestesi: infiltrasi bukal aman. Blok mandibula dan infiltrasi lingual berisiko hematoma yang dapat menyumbat jalan napas.'
      ],
      ask: 'Pada hemofilia, teknik anestesi apa yang aman dan apa yang berisiko?',
      draw(G, p) {
        const plt = lerp(160000, 30000, seg(p, 0.1, 0.45));
        gauge(70, 160, 520, 'Trombosit', plt, 0, 200000, [[0, 40000, C.bad], [40000, 50000, '#F97316'], [50000, 150000, C.warn], [150000, 200000, C.ok]], '/µL', id);
        const st = plt < 40000 ? ['Hindari invasif + pertimbangkan transfusi (konsul)', C.bad] : plt < 50000 ? ['Hindari tindakan invasif', '#F97316'] : plt < 150000 ? ['Di bawah normal, invasif dengan hati-hati + konsul', C.warn] : ['Normal', C.ok];
        panel(70, 220, 520, 60, { fill: C.panel, stroke: st[1] }); wrap(st[0], 90, 236, 480, { size: 16, lh: 20, weight: 700, color: st[1] });
        card(70, 310, 520, 180, 'Hemofilia', ['Rencana bersama unit hemofilia', 'Scaling bertahap; cabut 1–2 gigi dulu', 'Kuretase ±30% faktor; bedah 50–100 IU/dL'], p > 0.5 && p < 0.75);
        // anesthesia map
        const P = mouth(920, 330, 0.95, {});
        const k = seg(p, 0.75, 0.9);
        alpha(Math.max(0.3, k), () => {
          circle(P.buccal[0], P.buccal[1], 20, rgba(C.ok, 0.35), C.ok, 3); text('infiltrasi bukal: aman', P.buccal[0] - 30, P.buccal[1] + 46, { size: 14, weight: 700, color: C.ok, align: 'center' });
          circle(P.tongueR[0] + 20, P.tongueR[1] + 30, 22, rgba(C.bad, 0.35), C.bad, 3); text('blok mandibula / lingual: risiko hematoma', 920, 500, { size: 14, weight: 700, color: C.bad, align: 'center' });
        });
        text('Peta anestesi pada hemofilia', 920, 160, { size: 15, weight: 700, align: 'center', color: C.sub });
      }
    },
    {
      title: 'Coba sendiri: kalkulator keputusan', dur: 4, interactive: true,
      caps: 'Geser nilai pasien dan nyalakan kondisinya. Kotak kanan menyusun keputusan sesuai materi: tunda, rawat dengan modifikasi, atau aman.',
      init() { Object.assign(K, { inv: true, g6pd: false, b12: false, hemo: false, scd: false, chk24: true, ancLong: false }); },
      draw(G, p) {
        const hb = ui.slider('hb', 70, 150, 400, 6, 16, 12.5, { step: 0.1, label: 'Hb', fmt: v => v.toFixed(1).replace('.', ',') + ' g/dL', bands: [[6, 10, C.bad], [10, 11, C.warn], [11, 16, C.ok]] });
        const sp = ui.slider('sp', 70, 210, 400, 80, 100, 97, { step: 1, label: 'SpO₂', fmt: v => v + '%', bands: [[80, 91, C.bad], [91, 100, C.ok]] });
        const pl = ui.slider('pl', 70, 270, 400, 0, 300000, 200000, { step: 1000, label: 'Trombosit', fmt: v => id(v) + '/µL', bands: [[0, 40000, C.bad], [40000, 50000, '#F97316'], [50000, 150000, C.warn], [150000, 300000, C.ok]] });
        const an = ui.slider('an', 70, 330, 400, 0, 4000, 3000, { step: 50, label: 'ANC', fmt: v => id(v) + '/µL', bands: [[0, 1000, C.bad], [1000, 1500, C.warn], [1500, 4000, C.ok]] });
        const inr = ui.slider('inr', 70, 390, 400, 1, 6, 1, { step: 0.1, label: 'INR (warfarin)', fmt: v => v.toFixed(1).replace('.', ','), bands: [[1, 3.5, C.ok], [3.5, 4, C.warn], [4, 6, C.bad]] });
        const tg = (k, x, y, w, l) => { if (ui.button(k, x, y, w, 32, l, { active: K[k], size: 12 })) K[k] = !K[k]; };
        tg('inv', 70, 440, 150, 'Tindakan invasif'); tg('chk24', 230, 440, 150, 'INR dicek ≤24 jam'); tg('ancLong', 390, 440, 150, 'ANC rendah >7 hari');
        tg('g6pd', 70, 480, 100, 'G6PD'); tg('b12', 180, 480, 110, 'Defisiensi B12'); tg('hemo', 300, 480, 110, 'Hemofilia'); tg('scd', 420, 480, 120, 'Sickle cell');
        const R = [], M = [];
        if (hb < 10) R.push(['Hb < 10: hanya paliatif', 2]); else if (hb < 11) R.push(['Hb < 11: tunda perawatan rutin', 1]);
        if (sp < 91) R.push(['SpO₂ < 91%: tunda perawatan rutin', 1]);
        if (K.inv && pl < 40000) R.push(['Trombosit < 40.000: hindari invasif, pertimbangkan transfusi (konsul)', 2]); else if (K.inv && pl < 50000) R.push(['Trombosit < 50.000: hindari invasif', 2]);
        if (inr > 1.05) { if (!K.chk24) R.push(['INR belum dicek ≤ 24 jam: cek dulu', 1]); if (inr >= 4) R.push(['INR tinggi: tunda atau rujuk', 2]); else if (inr >= 3.5) R.push(['INR di zona 3,5–4: batas atas, pertimbangkan rujuk', 1]); else M.push('INR < 3,5: cabut sederhana tanpa hentikan warfarin + hemostasis lokal'); }
        if (an < 1000 && K.ancLong && K.inv) M.push('ANC < 1.000 > 7 hari: beri antibiotik'); else if (an < 1000) M.push('ANC < 1.000: risiko infeksi naik, konsul');
        if (K.g6pd) M.push('G6PD: hindari sulfonamid, aspirin, kloramfenikol');
        if (K.b12) M.push('Defisiensi B12: hindari N₂O');
        if (K.hemo) M.push('Hemofilia: unit hemofilia, infiltrasi bukal; hindari blok mandibula/lingual');
        if (K.scd) M.push('Sickle cell: hidrasi, oksigen, janji singkat, tanpa bedah elektif');
        if (K.inv && pl < 150000 && pl >= 50000) M.push('Trombosit di bawah normal: hemostasis lokal + konsul');
        if (K.inv) M.push('Hemostasis lokal; analgesik parasetamol, hindari aspirin/NSAID');
        const worst = R.reduce((m, r) => Math.max(m, r[1]), 0);
        const verdict = worst === 2 ? ['TUNDA / RUJUK', C.bad] : worst === 1 ? ['TUNDA PERAWATAN RUTIN', C.warn] : M.length > 1 ? ['BOLEH, DENGAN MODIFIKASI', C.ok] : ['AMAN DIRAWAT', C.ok];
        panel(600, 130, 620, 380, { fill: C.panel, stroke: verdict[1] });
        text(verdict[0], 910, 172, { size: 24, weight: 800, align: 'center', color: verdict[1] });
        let y = 200;
        R.forEach(r => { circle(624, y + 10, 5, r[1] === 2 ? C.bad : C.warn); y += wrap(r[0], 638, y, 560, { size: 14, lh: 18 }) + 8; });
        M.forEach(m => { if (y > 490) return; circle(624, y + 10, 5, C.ok); y += wrap(m, 638, y, 560, { size: 14, lh: 18, color: C.sub }) + 8; });
      }
    },
    {
      title: 'Kalau terjadi kegawatdaruratan', dur: 11,
      caps: [
        'Bila perdarahan atau kondisi pasien memburuk di kursi gigi, ikuti empat langkah.',
        '1. Primary survey ABCDE (airway, breathing, circulation, disability, exposure). 2. Evaluasi: tanda vital dan anamnesis singkat.',
        '3. Stabilisasi: periksa darah untuk penyebab dan derajat gangguan hemostasis. 4. Konsul dan rujuk ke hematologi-onkologi.',
        'Sambil itu kontrol perdarahan lokal: tekan kasa, jahit, oxidized cellulose atau fibrin glue, periodontal dressing, asam traneksamat. Rujuk bila tidak terkontrol.'
      ],
      ask: 'Apa kepanjangan ABCDE pada primary survey?',
      draw(G, p) {
        const s = [['Primary survey', 'ABCDE: airway, breathing, circulation, disability, exposure'], ['Evaluasi', 'Tanda vital dan anamnesis singkat'], ['Stabilisasi', 'Periksa darah: penyebab dan derajat gangguan hemostasis'], ['Konsul & rujuk', 'Hematologi-onkologi untuk tatalaksana definitif']];
        s.forEach((x, i) => { const a = seg(p, 0.2 + i * 0.13, 0.33 + i * 0.13); const X = 70 + i * 290; alpha(a, () => { panel(X, 140, 260, 200, { fill: C.panel }); circle(X + 34, 176, 18, C.maroon); text(String(i + 1), X + 34, 183, { size: 16, weight: 700, align: 'center' }); text(x[0], X + 62, 183, { size: 18, weight: 700 }); wrap(x[1], X + 20, 212, 225, { size: 15, lh: 20 }); }); if (i < 3) arrow(X + 262, 240, X + 288, 240, { p: seg(p, 0.33 + i * 0.13, 0.4 + i * 0.13), color: C.maroon2 }); });
        alpha(seg(p, 0.75, 0.9), () => { panel(70, 370, 1140, 120, { fill: '#2A1A24', stroke: C.maroon2 }); text('Kontrol perdarahan lokal', 94, 404, { size: 17, weight: 700, color: C.rose }); wrap('Tekan langsung dengan kasa, jahit, oxidized cellulose atau fibrin glue, periodontal dressing, asam traneksamat topikal/oral. Rujuk bila tidak terkontrol.', 94, 418, 1090, { size: 16, lh: 22 }); });
      }
    }
  ],
  quiz: [
    { q: 'Pasien anemia dengan Hb 10,5 g/dL datang untuk scaling rutin. Sikap yang tepat?', o: ['Lanjut seperti biasa', 'Tunda perawatan rutin', 'Langsung anestesi umum', 'Beri aspirin dulu', 'Cabut semua gigi sekaligus'], a: 1, ex: ['Hb <11 g/dL berarti perawatan rutin ditunda, jadi tidak bisa lanjut biasa.', 'Hb <11 g/dL (atau sesak, SpO₂ <91%): tunda perawatan rutin.', 'Anestesi umum (GA) justru masuk daftar yang dihindari pada kelainan sel darah merah.', 'Aspirin dihindari pada kelainan darah karena mengganggu hemostasis.', 'Mencabut banyak gigi sekaligus tidak sesuai; perawatan rutin ditunda dulu.'] },
    { q: 'Bila Hb < 10 g/dL, perawatan yang boleh dilakukan adalah…', o: ['Semua perawatan', 'Hanya paliatif', 'Bedah elektif', 'Implan', 'Scaling menyeluruh'], a: 1, ex: ['Tidak semua; Hb <10 g/dL cuma boleh paliatif.', 'Hb <10 g/dL: hanya perawatan paliatif.', 'Bedah elektif ditunda pada Hb <10 g/dL.', 'Implan termasuk tindakan elektif, jadi ditunda; Hb <10 cuma paliatif.', 'Scaling menyeluruh termasuk perawatan rutin, ditunda pada Hb <10.'] },
    { q: 'Batas trombosit untuk menghindari tindakan invasif adalah…', o: ['< 150.000/µL', '< 100.000/µL', '< 50.000/µL', '< 10.000/µL', 'Tidak ada batas'], a: 2, ex: ['<150.000/µL itu batas bawah normal, bukan batas hindari invasif.', '100.000 tidak dipakai sebagai batas di materi; batasnya 50.000.', 'Trombosit <50.000/µL: hindari invasif; <40.000 pertimbangkan transfusi (konsul).', '10.000 terlalu rendah sebagai batas; tindakan invasif sudah dihindari sejak <50.000.', 'Ada batasnya: <50.000/µL hindari invasif.'] },
    { q: 'Antibiotik diberikan pada pasien neutropenia bila…', o: ['ANC < 1.500 sehari', 'ANC < 1.000/µL lebih dari 7 hari', 'ANC > 4.000', 'Selalu tanpa melihat ANC', 'Hanya bila demam > 40 °C'], a: 1, ex: ['ANC <1.500 sehari belum memenuhi; kriterianya <1.000 lebih dari 7 hari.', 'Antibiotik bila ANC <1.000/µL lebih dari 7 hari.', 'ANC >4.000 tidak neutropenia, jadi bukan indikasi.', 'Antibiotik tidak diberikan tanpa melihat ANC; patokannya <1.000 lebih dari 7 hari.', 'Demam >40 °C bukan kriteria di materi; patokannya ANC <1.000 >7 hari.'] },
    { q: 'Pasien defisiensi B12 sebaiknya tidak diberi…', o: ['Parasetamol', 'N₂O (nitrous oxide)', 'Kasa tekan', 'Infiltrasi bukal', 'Air minum'], a: 1, ex: ['Parasetamol justru analgesik pilihan dan tidak dihindari pada defisiensi B12.', 'N₂O dihindari pada defisiensi B12.', 'Kasa tekan bagian hemostasis lokal, aman.', 'Infiltrasi bukal termasuk teknik anestesi yang aman.', 'Air minum aman; materi malah menekankan hidrasi (misal pada SCD).'] },
    { q: 'Pada pasien hemofilia, teknik anestesi yang aman adalah…', o: ['Blok mandibula', 'Infiltrasi lingual', 'Infiltrasi bukal', 'Anestesi umum rutin', 'Semua sama aman'], a: 2, ex: ['Blok mandibula berisiko hematoma jalan napas pada hemofilia.', 'Infiltrasi lingual juga berisiko hematoma jalan napas.', 'Pada hemofilia infiltrasi bukal aman; rencanakan dengan unit hemofilia.', 'Anestesi umum bukan pilihan rutin dan justru dihindari pada kelainan sel darah merah.', 'Tidak sama aman: blok mandibula dan infiltrasi lingual berisiko hematoma jalan napas.'] },
    { q: 'Ekstraksi sebelum kemoterapi idealnya dilakukan…', o: ['Sehari sebelum', '≥ 10–14 hari (ideal 3 minggu) sebelum', 'Saat kemoterapi', 'Setelah kemo selesai saja', 'Tidak perlu'], a: 1, ex: ['Sehari sebelum terlalu dekat; perlu ≥10–14 hari supaya soket sempat sembuh.', '≥10–14 hari (ideal 3 minggu) sebelum kemo, sebagai bagian eliminasi fokus infeksi.', 'Saat kemo sel darah rendah, risiko perdarahan dan infeksi tinggi.', 'Fokus infeksi justru harus dieliminasi sebelum kemo/radioterapi, bukan sesudah.', 'Perlu: eliminasi fokus infeksi sebelum kemo/radioterapi ada di materi.'] }
  ]
});
