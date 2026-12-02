const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, person, mouth, tooth } = G;

defineModule({
  code: 'SK8-E', sk: 8, skName: 'Penyakit pernapasan',
  title: 'Kasus SK 8: sariawan lidah yang tak kunjung sembuh',
  scenes: [
    {
      title: 'Pasien datang', dur: 13,
      caps: [
        'Laki-laki 55 tahun, teknisi lapangan. Sariawan di lidah tidak sembuh sejak 1 bulan, menyebabkan sulit menelan (disfagia) dan suara berubah (disfonia).',
        'Sariawan sering tergesek gigi yang tinggal akar sehingga makin sakit. Tiga bulan terakhir: berat badan turun, meriang hilang timbul, keringat malam banyak, batuk berdahak.',
        'Tinggal di kamar kontrakan 3×4 m, gang sempit, minim ventilasi, bersama istri.',
        'Ekstraoral: KGB submandibula kanan-kiri teraba, kenyal, sakit. Intraoral: OH buruk, karies dentin dan radiks 35, 34, 16, 17; fraktur insisal oblique 33 dengan tepi tajam.'
      ],
      ask: 'Sebutkan gejala sistemik pasien SK 8 yang mengarah ke TB.',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const P = mouth(300, 330, 1.0, {});
        ellipse(P.tongueR[0] - 10, P.tongueR[1] - 6, 26, 16, 0.3, '#E8C9A0', '#9F1239', 3);
        alpha(seg(p, 0.75, 0.9), () => { circle(P.gingL[0] - 40, P.gingL[1] + 2, 12, null, C.warn, 3); text('33 tepi tajam', P.gingL[0] - 40, P.gingL[1] + 70, { size: 13, color: C.warn, align: 'center' }); });
        text('ulkus lidah', P.tongueR[0] + 30, P.tongueR[1] - 40, { size: 14, weight: 700, color: C.rose });
        const G4 = [['Keluhan', ['Ulkus lidah 1 bulan tidak sembuh', 'Disfagia dan disfonia', 'Makin sakit tergesek radiks']], ['Sistemik (3 bulan)', ['Berat badan turun', 'Meriang hilang timbul', 'Keringat malam', 'Batuk berdahak']], ['Lingkungan', ['Kamar 3×4 m, gang sempit', 'Minim ventilasi, tinggal bersama istri']], ['Pemeriksaan', ['KGB submandibula kanan-kiri kenyal, sakit', 'OH buruk; radiks 35 34 16 17', 'Fraktur insisal oblique 33, tepi tajam']]];
        const g = G4[k]; panel(620, 150, 600, 320, { fill: k === 1 ? '#2A1A24' : C.panel, stroke: k === 1 ? C.maroon2 : C.border });
        text(g[0], 644, 190, { size: 20, weight: 700, color: C.rose });
        g[1].forEach((l, i) => { circle(654, 232 + i * 52, 6, C.maroon2); text(l, 672, 238 + i * 52, { size: 17 }); });
        G4.forEach((x, i) => pill(x[0], 620 + i * 150, 500, { fill: i === k ? C.maroon : C.panel, size: 12 }));
      }
    },
    {
      title: 'Anamnesis lesi: OLD CHARTS', dur: 6, interactive: true,
      caps: 'Klik tiap huruf untuk melihat pertanyaannya dan jawaban pasien SK 8. Tambahkan review of systems: umum, napas, cerna, limfatik.',
      init(S) { S.sel = 0; },
      draw(G, p, t, S) {
        const L = [['O', 'Onset', 'Kapan muncul dan bagaimana awalnya?', 'Sejak 1 bulan'], ['L', 'Location', 'Di mana? Satu atau beberapa?', 'Lidah'], ['D', 'Duration', 'Berapa lama? Menetap?', '1 bulan, tidak sembuh'], ['C', 'Character', 'Perih, nyeri, panas, atau tidak terasa?', 'Sakit, terutama saat tergesek'], ['A', 'Aggravating', 'Diperberat apa?', 'Tergesek gigi yang tinggal akar'], ['R', 'Relieving', 'Berkurang dengan apa?', '(ditanyakan ke pasien)'], ['T', 'Timing', 'Membesar, mengecil, tetap?', '(ditanyakan ke pasien)'], ['S', 'Severity', 'Mengganggu makan, bicara, menelan?', 'Disfagia, disfonia; mengganggu kerja'], ['H', 'Habits', 'Menggigit pipi, gigi tiruan, sikat terlalu keras?', 'OH buruk']];
        L.forEach((l, i) => { if (ui.button('l' + i, 70 + i * 82, 140, 72, 72, l[0], { active: S.sel === i, size: 30, weight: 800 })) S.sel = i; });
        const l = L[S.sel];
        panel(70, 236, 720, 250, { fill: C.panel, stroke: C.maroon2 });
        text(l[0] + ' · ' + l[1], 94, 276, { size: 24, weight: 800, color: C.rose });
        text('Pertanyaan', 94, 320, { size: 13, weight: 700, color: C.sub }); wrap(l[2], 94, 330, 670, { size: 18, lh: 24 });
        text('Pasien SK 8', 94, 400, { size: 13, weight: 700, color: C.sub }); wrap(l[3], 94, 410, 670, { size: 18, lh: 24, color: C.warn });
        panel(820, 236, 400, 250, { fill: C.panel });
        text('Review of systems', 840, 270, { size: 16, weight: 700, color: C.rose });
        [['Umum', 'demam, BB turun, keringat malam'], ['Napas', 'batuk, sesak, batuk darah'], ['Cerna', 'sulit menelan, nafsu makan turun'], ['Limfatik', 'pembesaran kelenjar']].forEach((r, i) => { text(r[0], 840, 312 + i * 42, { size: 15, weight: 700 }); text(r[1], 940, 312 + i * 42, { size: 14, color: C.sub }); });
      }
    },
    {
      title: 'Diagnosis banding ulkus lidah kronis', dur: 14,
      caps: [
        'Ulkus > 2 minggu = biopsi. Beberapa kemungkinan harus dibedakan.',
        'TB: kronis, tepi tidak rata, dasar granulasi, umumnya tidak nyeri; ada batuk kronis, keringat malam, BB turun. Karsinoma sel skuamosa: keras (indurasi), tepi menggulung, perokok.',
        'Ulkus traumatik/dekubitus: dekat gigi atau tepi tajam, sembuh 1–2 minggu setelah penyebab dihilangkan. Sifilis/jamur dalam: ulkus/gumma kronis, serologi, biopsi. Juga TUGSE.',
        'Pada pasien ini ada tepi tajam 33, tetapi gejala sistemik dan lingkungan mengarahkan ke TB. Diagnosis: ulkus tuberkulosis lingual (TB oral sekunder).'
      ],
      ask: 'Apa yang membedakan ulkus traumatik dari ulkus TB?',
      draw(G, p) {
        const D = [['Tuberkulosis', 'Tepi tidak rata, dasar granulasi, umumnya tidak nyeri', 'Batuk kronis, keringat malam, BB turun', 0.15], ['Karsinoma sel skuamosa', 'Keras (indurasi), tepi menggulung', 'Perokok; awalnya tidak nyeri; biopsi', 0.15], ['Ulkus traumatik', 'Dekat gigi atau tepi tajam', 'Sembuh 1–2 minggu setelah penyebab dihilangkan', 0.45], ['Sifilis / jamur dalam / TUGSE', 'Ulkus atau gumma kronis', 'Serologi, riwayat paparan; biopsi', 0.45]];
        const win = p > 0.75;
        D.forEach((d, i) => { const a = seg(p, d[3], d[3] + 0.12); const hl = win && i === 0; alpha(a * (win && i ? 0.45 : 1), () => { const X = 70 + (i % 2) * 580, Y = 140 + Math.floor(i / 2) * 170; panel(X, Y, 560, 150, { fill: hl ? '#2A1A24' : C.panel, stroke: hl ? C.maroon2 : C.border, lw: hl ? 2 : 1 }); text(d[0], X + 20, Y + 34, { size: 19, weight: 700, color: C.rose }); wrap('Ciri: ' + d[1], X + 20, Y + 50, 520, { size: 15, lh: 20 }); wrap('Pembeda: ' + d[2], X + 20, Y + 96, 520, { size: 15, lh: 20, color: C.sub }); }); });
        alpha(seg(p, 0.8, 0.95), () => pill('Diagnosis: ulkus TB lingual (TB oral sekunder)', 640, 500, { align: 'center', size: 15 }));
        alpha(seg(p, 0, 0.1), () => pill('Ulkus > 2 minggu = biopsi', 1230, 112, { align: 'right', size: 13 }));
      }
    },
    {
      title: 'Alur menegakkan diagnosis', dur: 15,
      caps: [
        'Curiga (batuk > 2 minggu, keringat malam, BB turun) → dahak (BTA atau tes cepat molekuler) → rontgen toraks → biopsi lesi mulut → rujuk dokter paru / DOTS.',
        'TCM (Xpert MTB/RIF): DNA M. tuberculosis dan resistensi rifampisin dalam ±2 jam, pemeriksaan diagnosis utama. BTA (Ziehl–Neelsen): murah, butuh ±5.000–10.000 basil/mL, dahak sewaktu-pagi, dipakai untuk pemantauan.',
        'Biakan (LJ/MGIT): standar baku, 2–8 minggu, uji kepekaan obat. Rontgen: infiltrat apeks, kavitas, kompleks Ghon, milier (pendukung, tidak spesifik).',
        'Mantoux positif ≥ 10 mm (≥ 5 mm pada HIV/imunosupresi) atau IGRA: menunjukkan infeksi (laten atau aktif). Biopsi lesi oral: granuloma kaseosa, BTA, menyingkirkan karsinoma.'
      ],
      ask: 'Apa kelebihan TCM dibanding BTA mikroskopis?',
      draw(G, p) {
        const F = ['Curiga', 'Dahak', 'Rontgen toraks', 'Biopsi lesi mulut', 'Rujuk'];
        F.forEach((f, i) => { const a = seg(p, i * 0.04, i * 0.04 + 0.1); alpha(a, () => { panel(70 + i * 232, 140, 210, 50, { fill: i === 4 ? C.maroon : C.panel }); text(f, 175 + i * 232, 171, { size: 15, weight: 700, align: 'center' }); if (i < 4) arrow(280 + i * 232, 165, 302 + i * 232, 165, { color: C.maroon2 }); }); });
        const T = [['TCM (Xpert MTB/RIF)', 'DNA kuman + resistensi rifampisin; ±2 jam; diagnosis utama', 1], ['BTA (Ziehl–Neelsen)', 'Murah; butuh ±5.000–10.000 basil/mL; untuk pemantauan', 1], ['Biakan (LJ / MGIT)', 'Standar baku; 2–8 minggu; uji kepekaan obat', 2], ['Rontgen toraks', 'Infiltrat apeks, kavitas, Ghon, milier; pendukung', 2], ['Mantoux / IGRA', 'Infeksi laten/aktif; Mantoux + ≥10 mm (≥5 mm HIV)', 3], ['Biopsi lesi oral', 'Granuloma kaseosa, BTA; singkirkan SCC', 3]];
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        T.forEach((x, i) => { const on = x[2] <= k; const X = 70 + (i % 2) * 580, Y = 220 + Math.floor(i / 2) * 96; alpha(on ? 1 : 0.15, () => { panel(X, Y, 560, 84, { fill: x[2] === k ? '#2A1A24' : C.panel, stroke: x[2] === k ? C.maroon2 : C.border }); text(x[0], X + 18, Y + 30, { size: 16, weight: 700, color: C.rose }); text(x[1], X + 18, Y + 58, { size: 14 }); }); });
      }
    },
    {
      title: 'Coba sendiri: hitung dosis OAT', dur: 4, interactive: true,
      caps: 'Geser berat badan. Dosis harian dewasa dihitung per kg BB, dengan batas maksimal untuk H dan R. Paduan: 2 bulan RHZE lalu 4 bulan RH.',
      init() { },
      draw(G, p) {
        const bb = ui.slider('bb', 70, 150, 520, 30, 90, 55, { step: 1, label: 'Berat badan pasien', fmt: v => Math.round(v) + ' kg' });
        const D = [['H', 'Isoniazid', 5, 300, 'Neuropati perifer, hepatotoksik', '#38BDF8'], ['R', 'Rifampisin', 10, 600, 'Cairan tubuh oranye-merah, hepatotoksik; menurunkan kadar obat lain', '#F97316'], ['Z', 'Pirazinamid', 25, null, 'Hepatotoksik, asam urat naik; batasi parasetamol dosis tinggi', '#A78BFA'], ['E', 'Etambutol', 15, null, 'Neuritis optik (penglihatan kabur)', '#34D399']];
        D.forEach((d, i) => { const raw = d[2] * bb, dose = d[3] ? Math.min(raw, d[3]) : raw; const cap = d[3] && raw > d[3]; const Y = 220 + i * 72;
          panel(70, Y, 1150, 62, { fill: C.panel });
          circle(106, Y + 31, 20, rgba(d[5], 0.3), d[5], 2); text(d[0], 106, Y + 37, { size: 17, weight: 800, align: 'center', color: d[5] });
          text(d[1], 140, Y + 28, { size: 16, weight: 700 }); text(d[2] + ' mg/kgBB' + (d[3] ? ' · maks ' + d[3] + ' mg' : ''), 140, Y + 50, { size: 13, color: C.sub });
          const w = 260 * Math.min(1, dose / 2200); rr(380, Y + 22, w, 20, 6); ctx.fillStyle = d[5]; ctx.fill();
          text(Math.round(dose).toLocaleString('id-ID') + ' mg', 660, Y + 38, { size: 18, weight: 800, color: cap ? C.warn : C.text });
          if (cap) text('kena batas maks', 660, Y + 56, { size: 11, color: C.warn });
          wrap(d[4], 800, Y + 12, 400, { size: 13, lh: 17, color: C.sub });
        });
        text('R dan H: perut kosong (1 jam sebelum / 2 jam sesudah makan) · Z dan E: sesudah makan · KDT, jangan putus', 640, 520, { size: 13, align: 'center', color: C.rose });
      }
    },
    {
      title: 'Paduan OAT dan kapan pasien tidak menular', dur: 14,
      caps: [
        'Fase intensif 2 bulan: H + R + Z + E. Fase lanjutan 4 bulan: H + R. Diminum sebagai kombinasi dosis tetap (KDT) tanpa putus.',
        'TB dianggap noninfeksius bila: MDR-TB sangat kecil kemungkinannya, terapi standar 2–3 minggu dan patuh, klinis membaik, BTA negatif 3× berturut-turut, dan kontak dekat sudah dievaluasi.',
        'Untuk dokter gigi: rifampisin menurunkan kadar obat lain, H-R-Z hepatotoksik (hati-hati obat yang membebani hati), pirazinamid → batasi parasetamol dosis tinggi.'
      ],
      ask: 'Sebutkan syarat pasien TB dianggap noninfeksius.',
      draw(G, p) {
        const x0 = 90, w = 1100, mo = m => x0 + m / 6 * w;
        const a = seg(p, 0.05, 0.3);
        rr(x0, 160, (mo(2) - x0) * Math.min(1, a * 3), 50, 10); ctx.fillStyle = C.maroon; ctx.fill();
        rr(mo(2) + 4, 160, (mo(6) - mo(2) - 4) * clamp(a * 3 - 1, 0, 1) , 50, 10); ctx.fillStyle = '#334155'; ctx.fill();
        text('Intensif 2 bulan: R H Z E', (x0 + mo(2)) / 2, 191, { size: 16, weight: 700, align: 'center' });
        alpha(clamp(a * 3 - 1, 0, 1), () => text('Lanjutan 4 bulan: R H', (mo(2) + mo(6)) / 2, 191, { size: 16, weight: 700, align: 'center' }));
        for (let m = 0; m <= 6; m++) text(m + ' bln', mo(m), 232, { size: 12, align: 'center', color: C.dim });
        const nc = seg(p, 0.35, 0.5);
        alpha(nc, () => { line(mo(0.6), 150, mo(0.6), 250, C.ok, 2, [4, 4]); text('±2–3 minggu', mo(0.6), 142, { size: 12, align: 'center', color: C.ok }); });
        const S = ['MDR-TB sangat kecil kemungkinannya', 'Terapi standar 2–3 minggu, patuh', 'Klinis membaik', 'BTA negatif 3× berturut-turut', 'Kontak dekat sudah dievaluasi'];
        S.forEach((s, i) => alpha(seg(p, 0.38 + i * 0.05, 0.45 + i * 0.05), () => { panel(70, 270 + i * 46, 560, 38, { fill: C.panel, r: 8, shadow: false }); text('✓', 94, 295 + i * 46, { size: 16, weight: 800, color: C.ok }); text(s, 120, 295 + i * 46, { size: 15 }); }));
        alpha(seg(p, 0.7, 0.85), () => { panel(660, 270, 560, 222, { fill: '#2A1A24', stroke: C.maroon2 }); text('Perhatian dokter gigi', 684, 304, { size: 17, weight: 700, color: C.rose }); wrap('Rifampisin menurunkan kadar obat lain. H, R, Z hepatotoksik: waspada obat yang membebani hati. Pirazinamid: batasi parasetamol dosis tinggi. Etambutol: keluhan penglihatan kabur.', 684, 320, 510, { size: 15, lh: 21 }); });
      }
    },
    {
      title: 'Tatalaksana pasien SK 8', dur: 15,
      caps: [
        '1. Konfirmasi: biopsi insisi, sputum TCM/BTA, foto toraks. 2. Terapi TB: rujuk Sp.P; OAT 2 bulan RHZE + 4 bulan RH.',
        '3. Lokal oral: haluskan tepi tajam 33, cabut bertahap 35, 34, 16, 17, scaling, kumur CHX. Simptomatik: parasetamol, anestesi topikal, gel asam hialuronat, makanan lunak bergizi.',
        '4. Edukasi: penularan, ventilasi rumah, kepatuhan minum obat, kontrol. Pencegahan infeksi di klinik: APD, N95, masker pasien, tunda elektif.',
        'Prognosis baik bila TB terkonfirmasi dan OAT tuntas; ulkus sembuh bersama terapi dan hilangnya trauma. Memburuk bila resisten, tidak patuh, atau organ lain terlibat. Lesi tidak membaik: biopsi ulang.'
      ],
      ask: 'Gigi mana yang dihaluskan dan mana yang dicabut bertahap pada pasien SK 8?',
      draw(G, p) {
        const S = [['Konfirmasi', 'Biopsi insisi, sputum TCM/BTA, foto toraks'], ['Terapi TB', 'Rujuk Sp.P; OAT 2 bln RHZE + 4 bln RH'], ['Lokal oral', 'Haluskan 33; cabut bertahap 35, 34, 16, 17; scaling; CHX'], ['Edukasi', 'Penularan, ventilasi, kepatuhan, kontrol']];
        S.forEach((x, i) => { const a = seg(p, 0.05 + i * 0.18, 0.2 + i * 0.18); const X = 70 + i * 290; alpha(a, () => { panel(X, 140, 260, 190, { fill: C.panel }); circle(X + 34, 176, 18, C.maroon); text(String(i + 1), X + 34, 183, { size: 16, weight: 700, align: 'center' }); text(x[0], X + 62, 183, { size: 18, weight: 700 }); wrap(x[1], X + 20, 214, 225, { size: 15, lh: 21 }); }); if (i < 3) arrow(X + 262, 235, X + 288, 235, { p: seg(p, 0.2 + i * 0.18, 0.26 + i * 0.18), color: C.maroon2 }); });
        alpha(seg(p, 0.75, 0.9), () => {
          panel(70, 350, 560, 140, { fill: '#123326', stroke: C.ok }); text('Prognosis baik bila', 90, 380, { size: 16, weight: 700, color: C.ok }); wrap('TB terkonfirmasi, OAT tuntas, trauma dihilangkan.', 90, 394, 520, { size: 15, lh: 20 });
          panel(660, 350, 560, 140, { fill: '#2A1218', stroke: C.bad }); text('Memburuk bila', 680, 380, { size: 16, weight: 700, color: C.bad }); wrap('Resistensi obat, tidak patuh, organ lain terlibat. Lesi tidak membaik → biopsi ulang.', 680, 394, 520, { size: 15, lh: 20 });
        });
      }
    }
  ],
  quiz: [
    { q: 'Diagnosis kerja pasien SK 8 adalah…', o: ['Ulkus traumatik karena gigi 33', 'Ulkus tuberkulosis lingual (TB oral sekunder)', 'Karsinoma sel skuamosa pasti', 'Stomatitis aftosa rekuren', 'Kandidiasis pseudomembran'], a: 1, ex: ['Tepi tajam 33 memang ada (DD ulkus dekubitus), tapi gejala sistemik mengarah ke TB.', 'Ulkus lidah kronis + batuk berdahak, keringat malam, BB turun, rumah padat, KGB → ulkus TB lingual.', 'SCC masuk DD dan perlu biopsi untuk menyingkirkan, belum bisa disebut pasti.', 'Stomatitis aftosa tidak masuk DD materi dan tidak menjelaskan gejala sistemik 3 bulan.', 'Kandidiasis berupa bercak putih yang bisa diusap, bukan ulkus kronis 1 bulan.'] },
    { q: 'Ulkus mulut yang tidak sembuh lebih dari … harus dibiopsi.', o: ['2 hari', '2 minggu', '2 bulan', '6 bulan', 'Tidak perlu biopsi'], a: 1, ex: ['2 hari terlalu cepat; ulkus traumatik saja butuh 1–2 minggu untuk sembuh.', 'Ulkus >2 minggu = biopsi, untuk menyingkirkan keganasan.', '2 bulan terlalu lama menunggu; batasnya 2 minggu.', '6 bulan terlalu lama; batasnya 2 minggu.', 'Biopsi perlu untuk menyingkirkan karsinoma sel skuamosa.'] },
    { q: 'Pemeriksaan diagnosis utama TB yang juga mendeteksi resistensi rifampisin adalah…', o: ['BTA Ziehl–Neelsen', 'TCM (Xpert MTB/RIF)', 'Mantoux', 'Rontgen toraks', 'Darah lengkap'], a: 1, ex: ['BTA tidak menilai resistensi; dipakai untuk pemantauan.', 'TCM (Xpert MTB/RIF): DNA kuman + resistensi rifampisin dalam ±2 jam; pemeriksaan diagnosis utama.', 'Mantoux menunjukkan infeksi (laten atau aktif), bukan resistensi.', 'Rontgen toraks cuma pendukung dan tidak spesifik.', 'Darah lengkap tidak spesifik TB; dipakai sebagai darah baseline saat rujukan.'] },
    { q: 'Paduan OAT untuk TB sensitif obat adalah…', o: ['6 bulan RHZE', '2 bulan RHZE lalu 4 bulan RH', '2 minggu HR', '1 bulan E saja', '12 bulan Z saja'], a: 1, ex: ['Fase lanjutan tanpa Z dan E; RHZE cuma 2 bulan pertama.', 'Fase intensif 2 bulan RHZE, lanjutan 4 bulan RH.', '2 minggu HR terlalu singkat; total pengobatan 6 bulan.', 'Etambutol saja tidak cukup; paduannya 4 obat lalu 2 obat.', 'Pirazinamid saja salah; Z cuma di fase intensif 2 bulan bersama R, H, E.'] },
    { q: 'Pasien 70 kg. Dosis rifampisin harian yang tepat adalah…', o: ['700 mg', '600 mg (batas maksimal)', '300 mg', '1.750 mg', '70 mg'], a: 1, ex: ['10 mg/kg × 70 = 700, tapi rifampisin maksimal 600 mg.', 'R 10 mg/kgBB dengan maksimal 600 mg, jadi 600 mg.', '300 mg itu batas maksimal isoniazid (H).', '1.750 mg itu hitungan dosis pirazinamid (25 mg/kg × 70).', '70 mg terlalu kecil; cuma 1 mg/kg.'] },
    { q: 'OAT yang menyebabkan cairan tubuh berwarna oranye-merah adalah…', o: ['Isoniazid', 'Rifampisin', 'Pirazinamid', 'Etambutol', 'Streptomisin'], a: 1, ex: ['Isoniazid efeknya neuropati perifer dan hepatotoksik.', 'Rifampisin bikin cairan tubuh oranye-merah dan menurunkan kadar obat lain.', 'Pirazinamid efeknya hepatotoksik dan asam urat naik.', 'Etambutol efeknya neuritis optik (penglihatan kabur).', 'Streptomisin tidak dibahas di materi; paduan materi RHZE.'] },
    { q: 'Salah satu syarat pasien TB dianggap noninfeksius adalah…', o: ['Baru minum OAT 1 hari', 'BTA negatif 3× berturut-turut', 'Batuk masih berdarah', 'Belum minum obat', 'Mantoux negatif'], a: 1, ex: ['Baru 1 hari belum cukup; butuh terapi standar 2–3 minggu dan patuh.', 'BTA negatif 3× berturut-turut termasuk syarat noninfeksius, bersama klinis membaik dan terapi 2–3 minggu.', 'Batuk masih berdarah berarti klinis belum membaik.', 'Belum minum obat berarti belum memenuhi syarat terapi standar 2–3 minggu.', 'Mantoux menilai infeksi, bukan syarat noninfeksius.'] }
  ]
});
