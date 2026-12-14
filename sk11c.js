const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, mouth, tooth } = G;

const DRUGS = [
  ['Midazolam, triazolam', 'Sedasi dalam dan gangguan napas bersama PI', 'Hindari; nitrous oksida atau konsul dokter', 'cyp'],
  ['Opioid (pethidin, fentanil, tramadol)', 'Kadar berubah, toksisitas', 'Hindari pethidin dan propoksifen; parasetamol dahulu', 'cyp'],
  ['Klaritromisin, eritromisin', 'Naik dengan PI, turun dengan efavirenz', 'Amoksisilin atau azitromisin', 'cyp'],
  ['Ketokonazol, itrakonazol', 'Naik dengan PI', 'Flukonazol atau nistatin topikal', 'cyp'],
  ['NSAID', 'Risiko ginjal tambahan dengan tenofovir', 'Parasetamol dahulu (hati-hati dengan zidovudin); hindari NSAID bila trombositopenia', 'kid'],
  ['Antasida, kalsium, zat besi, Mg', 'Menurunkan serapan integrase inhibitor', 'Beri jarak: dolutegravir 2 jam sebelum / 6 jam sesudah', 'abs'],
  ['Steroid dosis tinggi/lama', 'Penumpukan steroid, supresi adrenal dengan ritonavir', 'Kuur topikal singkat saja', 'cyp'],
  ['Lidokain, artikain + epinefrin', 'Tak bermasalah pada dosis lazim', 'Jangan overdosis', 'ok'],
  ['Metronidazol', 'Alkohol di sediaan ritonavir cair: reaksi mirip disulfiram', 'Cek formulasi dengan dokter', 'alc']
];

defineModule({
  code: 'SK11-C', sk: 11, skName: 'Imunodefisiensi (HIV)',
  title: 'ARV dan dokter gigi, PEP, dan kasus perikoronitis',
  scenes: [
    {
      title: 'Efek samping ARV di rongga mulut', dur: 16,
      caps: [
        'Xerostomia (PI, NRTI lama): risiko karies dan kandidiasis. Minum air sedikit-sedikit, permen karet bebas gula, pengganti saliva, fluor topikal.',
        'Perubahan rasa dan kesemutan (PI: ritonavir, saquinavir), biasanya ringan. Bercak coklat-hitam di mukosa karena zidovudin: pigmentasi tidak berbahaya. Zidovudin juga bisa menyebabkan anemia dan neutropenia: cek darah sebelum tindakan invasif.',
        'Ruam disertai ulser mulut (SJS, eritema multiforme) karena nevirapin, abakavir, efavirenz (jarang): darurat, rujuk segera.',
        'Setelah ARV, kandidiasis berkurang, tetapi kutil dan pembesaran kelenjar ludah bisa bertambah (efek pemulihan imun). Jangan pernah menyuruh pasien menghentikan atau mengubah ARV; rujuk ke dokternya.'
      ],
      ask: 'ARV apa yang menyebabkan bercak coklat-hitam di mukosa?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const P = mouth(330, 320, 0.95, { mucosa: k === 0 ? '#D9B4B8' : undefined });
        const tt = performance.now() / 1000;
        if (k === 0) for (let i = 0; i < 6; i++) line(260 + i * 26, 300, 270 + i * 26, 312, '#A8A29E', 2);
        if (k === 1) for (let i = 0; i < 9; i++) ellipse(P.buccal[0] + 10 + (i % 3) * 14, P.buccal[1] - 20 + Math.floor(i / 3) * 16, 7, 5, i, '#3F2A1E');
        if (k === 2) { for (let i = 0; i < 8; i++) ellipse(260 + (i * 31) % 140, 300 + (i * 17) % 40, 9, 6, i, rgba('#DC2626', 0.6)); text('DARURAT: rujuk segera', 330, 470, { size: 16, weight: 800, color: C.bad, align: 'center' }); }
        if (k === 3) { alpha(0.5 + 0.3 * Math.sin(tt * 3), () => { circle(P.lipL[0] + 20, P.lipL[1] - 20, 8, '#E7E5E4'); circle(P.lipL[0] + 32, P.lipL[1] - 14, 6, '#E7E5E4'); }); }
        const R = [['Xerostomia', 'PI, NRTI lama', 'Air sedikit-sedikit, permen karet bebas gula, pengganti saliva, fluor topikal'], ['Rasa berubah; pigmentasi; darah', 'PI (ritonavir, saquinavir); zidovudin', 'Pigmentasi tidak berbahaya; zidovudin: cek darah sebelum invasif'], ['Ruam + ulser (SJS, EM)', 'Nevirapin, abakavir, efavirenz', 'Darurat: rujuk segera'], ['Pemulihan imun', 'Setelah ARV', 'Kandidiasis ↓; kutil dan pembesaran kelenjar ludah ↑']];
        R.forEach((r, i) => { const on = i === k; const Y = 140 + i * 86; panel(640, Y, 580, 78, { fill: on ? '#2A1A24' : C.panel, stroke: on ? (i === 2 ? C.bad : C.maroon2) : C.border }); alpha(on ? 1 : 0.4, () => { text(r[0], 660, Y + 26, { size: 15, weight: 700, color: C.rose }); text(r[1], 1200, Y + 26, { size: 12, color: C.sub, align: 'right' }); wrap(r[2], 660, Y + 38, 540, { size: 13, lh: 17 }); }); });
        alpha(seg(p, 0.85, 0.95), () => text('Jangan suruh pasien hentikan/ubah ARV → rujuk dokternya', 330, 520, { size: 13, weight: 700, color: C.warn, align: 'center' }));
      }
    },
    {
      title: 'Kenapa PI bikin obat lain menumpuk? (CYP3A4)', dur: 15,
      caps: [
        'Banyak obat dibuang tubuh lewat enzim hati CYP3A4. Bayangkan CYP3A4 sebagai pintu keluar.',
        'Protease inhibitor (PI), misalnya ritonavir, menghambat CYP3A4: pintunya tertutup sebagian.',
        'Obat dental yang dibuang lewat pintu itu (midazolam, klaritromisin, ketokonazol, steroid) jadi menumpuk di darah dan bisa toksik: midazolam → sedasi dalam dan gangguan napas.'
      ],
      ask: 'Mengapa midazolam dan klaritromisin dihindari pada pasien yang memakai PI?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const block = k >= 1 ? seg(p, 0.33, 0.45) : 0;
        // liver
        ctx.beginPath(); ctx.ellipse(640, 300, 240, 120, -0.1, 0, Math.PI * 2); ctx.fillStyle = '#5B2333'; ctx.fill(); ctx.strokeStyle = C.maroon2; ctx.lineWidth = 3; ctx.stroke();
        text('Hati', 640, 210, { size: 16, weight: 700, color: C.rose, align: 'center' });
        // door
        const dx = 860, dy = 300; rr(dx - 20, dy - 50, 40, 100, 8); ctx.fillStyle = '#1E293B'; ctx.fill();
        rr(dx - 20, dy - 50, 40, 100 * block, 8); ctx.fillStyle = C.bad; ctx.fill();
        text('CYP3A4', dx, dy + 74, { size: 14, weight: 700, align: 'center', color: '#60A5FA' });
        if (k >= 1) { virionPI(dx - 60, dy - 80, block); }
        // drug molecules
        const n = 14; let inside = 0;
        for (let i = 0; i < n; i++) {
          const ph = (tt * 0.25 + i / n) % 1;
          let x, y;
          const pass = Math.random() > block * 0.9;
          if (k === 0 || i % 4 === 0) { x = lerp(420, 1100, ph); y = 300 + Math.sin(i * 2 + ph * 6) * 50; if (x > dx - 20 && k >= 1) x = dx - 30 - (i % 3) * 10; }
          else { x = 470 + ((i * 53) % 340); y = 230 + ((i * 37) % 140); inside++; }
          circle(x, y, 9, '#FDE047', '#A16207', 1.5);
        }
        text('obat (misal midazolam)', 470, 450, { size: 13, color: '#FDE047', align: 'center' });
        panel(70, 140, 260, 360, { fill: C.panel });
        text('Kadar obat di darah', 200, 176, { size: 14, weight: 700, color: C.sub, align: 'center' });
        const lvl = k === 0 ? 0.35 : lerp(0.35, 0.95, seg(p, 0.45, 0.8));
        rr(160, 470 - 260 * lvl, 80, 260 * lvl, 8); ctx.fillStyle = lvl > 0.7 ? C.bad : '#FDE047'; ctx.fill();
        line(140, 470 - 260 * 0.7, 260, 470 - 260 * 0.7, C.bad, 2, [5, 5]); text('toksik', 270, 470 - 260 * 0.7 + 5, { size: 12, color: C.bad });
        if (k === 2) { panel(940, 400, 280, 100, { fill: '#2A1A24', stroke: C.bad }); wrap('Midazolam menumpuk → sedasi dalam, gangguan napas', 958, 416, 250, { size: 15, lh: 20, weight: 700 }); }
        function virionPI(x, y, a) { alpha(a, () => { pill('PI (ritonavir)', x, y, { size: 13, fill: C.maroon, stroke: C.rose }); arrow(x + 20, y + 14, dx - 6, dy - 40, { color: C.rose, lw: 2 }); }); }
      }
    },
    {
      title: 'Coba sendiri: obat dental untuk pasien ARV', dur: 6, interactive: true,
      caps: 'Pilih obat yang mau diresepkan atau dipakai. Lihat masalahnya dengan ARV dan pilihan yang lebih aman.',
      init(S) { S.d = 0; },
      draw(G, p, t, S) {
        DRUGS.forEach((d, i) => { const col = d[3] === 'ok' ? C.ok : null; if (ui.button('d' + i, 70, 136 + i * 41, 380, 36, d[0], { active: S.d === i, size: 12 })) S.d = i; });
        const d = DRUGS[S.d];
        const tag = { cyp: 'Mekanisme: hambatan CYP3A4 (PI/ritonavir)', kid: 'Mekanisme: beban ginjal (tenofovir)', abs: 'Mekanisme: serapan obat turun', ok: 'Aman pada dosis lazim', alc: 'Mekanisme: alkohol di sediaan cair' }[d[3]];
        panel(490, 136, 730, 364, { fill: C.panel, stroke: d[3] === 'ok' ? C.ok : C.maroon2 });
        text(d[0], 514, 176, { size: 22, weight: 800, color: C.rose });
        pill(tag, 514, 208, { size: 12, fill: '#1E293B', stroke: C.border });
        text('Masalah', 514, 262, { size: 15, weight: 700, color: C.warn }); wrap(d[1], 514, 274, 680, { size: 18, lh: 24 });
        text('Pilihan lebih aman', 514, 376, { size: 15, weight: 700, color: C.ok }); wrap(d[2], 514, 388, 680, { size: 18, lh: 24 });
      }
    },
    {
      title: 'Kontrol infeksi standar: sebelum, selama, sesudah', dur: 18,
      caps: [
        'Prinsip: standard precautions untuk semua pasien, termasuk HIV. Darah, saliva, dan cairan tubuh dianggap infeksius. Perawatan tidak boleh ditolak atau ditunda, dan risiko tertular lewat tusukan jarum sangat rendah (±0,3%).',
        'Sebelum tindakan: instrumen kritis dan semikritis disterilkan di autoklaf, pasang barrier sekali pakai, air dental unit ≤ 500 CFU/mL (bedah pakai irigasi steril), sharps container dekat, karpul anestesi sekali pakai.',
        'Operator: vaksin hepatitis B 3 dosis dan anti-HBs terkonfirmasi, kuku pendek, hand hygiene, APD lengkap (masker, kacamata pelindung atau face shield, gown, sarung tangan; bedah pakai double gloving). Selama tindakan: dental dam dan HVE (penyedot kuat).',
        'Sesudah: jangan recapping dua tangan (pakai one-handed scoop), flushing saluran air 20–30 detik, handpiece diautoklaf, ganti barrier, disinfeksi permukaan, sterilisasi dengan indikator dan tes spora mingguan, lepas APD lalu hand hygiene.'
      ],
      ask: 'Berapa lama flushing saluran air dental unit antar-pasien?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const B = [
          ['Prinsip', C.ok, ['Standard precautions untuk SEMUA', 'Darah, saliva, cairan tubuh = infeksius', 'Tidak boleh menolak atau menunda', 'Tusukan jarum ±0,3%']],
          ['Sebelum', '#60A5FA', ['Instrumen steril (autoklaf)', 'Barrier sekali pakai', 'Air dental unit ≤ 500 CFU/mL', 'Bedah: irigasi steril', 'Sharps container dekat', 'Karpul sekali pakai']],
          ['Operator & selama', C.warn, ['Vaksin hep B 3 dosis + anti-HBs', 'Hand hygiene, kuku pendek', 'Masker, face shield, gown, sarung tangan', 'Bedah: double gloving', 'Dental dam + HVE', 'Satu spuit satu pasien']],
          ['Sesudah', C.rose, ['Tanpa recapping 2 tangan', 'Flushing 20–30 detik', 'Handpiece diautoklaf', 'Ganti barrier, disinfeksi', 'Tes spora mingguan', 'Lepas APD → hand hygiene']]
        ];
        B.forEach((b, i) => {
          const on = i === k; const X = 70 + i * 290;
          panel(X, 140, 270, 360, { fill: on ? '#2A1A24' : C.panel, stroke: on ? b[1] : C.border });
          alpha(on ? 1 : 0.4, () => {
            circle(X + 30, 172, 15, b[1]); text(String(i + 1), X + 30, 178, { size: 14, weight: 800, align: 'center', color: '#0F172A' });
            text(b[0], X + 54, 178, { size: 17, weight: 700, color: b[1] });
            let y = 202; b[2].forEach(l => { y += wrap('• ' + l, X + 18, y, 236, { size: 14, lh: 18 }) + 12; });
          });
          if (i < 3) arrow(X + 272, 320, X + 288, 320, { color: C.maroon2 });
        });
      }
    },
    {
      title: 'Coba sendiri: tertusuk jarum, apa yang dilakukan?', dur: 6, interactive: true,
      caps: 'Geser waktu sejak paparan. Lihat langkah yang harus sudah atau sedang dikerjakan. PEP = obat ARV setelah paparan untuk mencegah infeksi. Indikasi: tusukan jarum, luka alat tercemar, percikan darah ke mata/mulut, kulit tidak utuh.',
      init(S) {},
      draw(G, p, t, S) {
        const h = ui.slider('h', 90, 156, 700, 0, 96, 0.25, { step: 0.25, label: 'Waktu sejak paparan', fmt: v => v < 1 ? Math.round(v * 60) + ' menit' : (v % 1 ? v.toFixed(1) : v) + ' jam', bands: [[0, 24, C.ok], [24, 72, C.warn], [72, 96, C.bad]] });
        const ST = [
          [0, 0.25, '0–15 menit', 'Cuci luka', 'Bilas mata/mukosa 10–15 menit; jangan diperas atau digosok'],
          [0.25, 2, '1–2 jam', 'Lapor dan nilai', 'Jenis paparan, status sumber; tes sumber (Ag/Ab gen-4, HBsAg, anti-HCV)'],
          [2, 24, 'Ideal ≤ 24 jam', 'Mulai PEP', 'Konsultasi dokter; tes HIV dasar; nilai risiko HBV/HCV'],
          [24, 72, 'Batas ≤ 72 jam', 'PEP paling terlambat', '2 obat ARV (paparan ringan) atau 3 obat (paparan berat), 28 hari'],
          [72, 999, 'Tindak lanjut', 'Tes ulang HIV', 'Bulan ke-3, 6, dan 12; pantau kepatuhan dan efek samping']
        ];
        ST.forEach((s, i) => { const done = h >= s[1] && i < 4; const now = h >= s[0] && h < s[1]; const X = 70 + i * 232; panel(X, 236, 220, 200, { fill: now ? '#2A1A24' : C.panel, stroke: now ? C.maroon2 : done ? C.ok : C.border }); text(s[2], X + 16, 266, { size: 15, weight: 700, color: now ? C.rose : done ? C.ok : C.sub }); text(s[3], X + 16, 294, { size: 17, weight: 700 }); wrap(s[4], X + 16, 310, 190, { size: 13, lh: 17, color: C.sub }); if (done) text('✓', X + 196, 266, { size: 18, weight: 800, color: C.ok, align: 'right' }); });
        const msg = h > 72 ? 'Lewat 72 jam: PEP tidak lagi dimulai; tetap tes dan konseling.' : h > 24 ? 'Masih boleh mulai PEP, tapi sudah lewat waktu ideal. Segera!' : 'Waktu ideal. Kerjakan langkah berurutan.';
        panel(70, 452, 1150, 50, { fill: h > 72 ? '#3B0D0D' : h > 24 ? '#3B2A12' : '#052E1A', stroke: h > 72 ? C.bad : h > 24 ? C.warn : C.ok });
        text(msg, 645, 483, { size: 16, weight: 700, align: 'center' });
        text('Risiko ±0,3% per tusukan', 1200, 140, { size: 13, color: C.sub, align: 'right' });
      }
    },
    {
      title: 'PrEP: ARV sebelum paparan', dur: 16,
      caps: [
        'PrEP (pre-exposure prophylaxis) = ARV untuk orang HIV-negatif yang berisiko tinggi, supaya tidak terinfeksi sebelum ada paparan. PEP kebalikannya: ARV setelah paparan, ideal ≤ 24 jam, paling lambat 72 jam, selama 28 hari.',
        'Tiga jenis PrEP: TDF/FTC 1 tablet tiap hari (seks dan jarum suntik bersama); TAF/FTC 1 tablet tiap hari (seks, tapi tidak untuk seks vaginal reseptif); cabotegravir suntik IM 600 mg, ulang 1 bulan, lalu tiap 2 bulan.',
        'Sebelum mulai: pastikan tes HIV negatif, cek kreatinin (creatinine clearance), dan kolesterol serta trigliserida untuk TAF/FTC. Tenofovir bisa mengganggu ginjal (gagal ginjal akut, sindrom Fanconi); suntikan bisa nyeri dan bengkak.',
        'Kekurangan: butuh kepatuhan dan pemantauan rutin, dan perlindungan PrEP oral berkurang 7–10 hari setelah dihentikan. TDF/FTC umumnya aman saat hamil dan menyusui.'
      ],
      ask: 'Apa beda PrEP dan PEP?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 220);
        // timeline
        const Y = 170;
        line(110, Y, 1170, Y, C.border, 4);
        const ex = 640; circle(ex, Y, 13 + (k === 0 ? 3 * pulse : 0), rgba(C.bad, 0.28)); circle(ex, Y, 11, C.bad);
        text('paparan', ex, Y - 22, { size: 14, weight: 700, color: C.bad, align: 'center' });
        alpha(k === 0 ? 1 : 0.6, () => {
          const pw = 480 * (k === 0 ? seg(lp, 0.05, 0.5) : 1);
          rr(610 - pw, Y - 14, pw, 28, 14); ctx.fillStyle = rgba('#34D399', 0.35); ctx.fill();
          text('PrEP: sebelum, untuk orang HIV-negatif berisiko', 370, Y + 40, { size: 14, weight: 700, color: C.ok, align: 'center' });
          rr(670, Y - 14, pw, 28, 14); ctx.fillStyle = rgba('#FBBF24', 0.3); ctx.fill();
          text('PEP: sesudah, ≤ 24 jam ideal, maks 72 jam, 28 hari', 910, Y + 40, { size: 14, weight: 700, color: C.warn, align: 'center' });
        });
        const T = [['TDF/FTC', 'TDF 300 mg + FTC 200 mg', '1 tablet tiap hari', 'Seks dan jarum suntik bersama'], ['TAF/FTC', 'TAF 25 mg + FTC 200 mg', '1 tablet tiap hari', 'Seks; tidak untuk seks vaginal reseptif'], ['Cabotegravir', 'Suntik IM 600 mg', 'Awal, 1 bulan, lalu tiap 2 bulan', 'Seks']];
        alpha(k >= 1 ? 1 : 0.3, () => T.forEach((r, i) => {
          const X = 70 + i * 250; const on = k === 1;
          const lift = on ? (1 - seg(lp, i * 0.1, i * 0.1 + 0.22)) * 12 : 0;
          panel(X, 236 + lift, 236, 264, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border });
          text(r[0], X + 16, 268 + lift, { size: 17, weight: 700, color: C.rose });
          let y = 284 + lift;
          [r[1], r[2]].forEach(l => { y += wrap(l, X + 16, y, 206, { size: 14, lh: 18 }) + 10; });
          text('Untuk mencegah', X + 16, y + 20, { size: 12, color: C.sub });
          wrap(r[3], X + 16, y + 28, 206, { size: 14, lh: 18, color: C.ok });
        }));
        alpha(k >= 2 ? 1 : 0.3, () => {
          const on = k >= 2; const lift = on ? (1 - seg(lp, 0, 0.25)) * 10 : 0;
          panel(830, 236 + lift, 390, 264, { fill: on ? '#2A1A24' : C.panel, stroke: on ? (k === 3 ? C.warn : C.maroon2) : C.border });
          const L = k === 3 ? ['Kekurangan', ['Butuh kepatuhan', 'Pemeriksaan dan pemantauan rutin', 'Oral: perlindungan turun 7–10 hari setelah berhenti', 'TDF/FTC umumnya aman saat hamil/menyusui']] : ['Cek sebelum & efek samping', ['Tes HIV harus negatif', 'Kreatinin (creatinine clearance)', 'Kolesterol + trigliserida (TAF/FTC)', 'Tenofovir: ginjal (AKI, sindrom Fanconi)', 'Suntik: nyeri, merah, bengkak']];
          text(L[0], 850, 268 + lift, { size: 17, weight: 700, color: k === 3 ? C.warn : C.rose });
          let y = 286 + lift;
          L[1].forEach((l, j) => {
            const ba = on ? seg(lp, j * 0.1, j * 0.1 + 0.2) : 1;
            alpha(ba, () => { y += wrap('• ' + l, 850, y, 350, { size: 14, lh: 18 }) + 10; });
          });
        });
      }
    },
    {
      title: 'Etika, stigma, dan rujukan', dur: 15,
      caps: [
        'Contoh stigma: menolak merawat karena HIV, memperlakukan berbeda atau mengisolasi tanpa perlu, membuka status tanpa izin, bahasa menghakimi. Akibatnya pasien takut, menghindari perawatan, terlambat diagnosis.',
        'Hak pasien: perlakuan setara, kerahasiaan, informed consent, martabat. Kewajiban dokter gigi: tanpa diskriminasi, jaga rahasia, standard precautions untuk SEMUA pasien, kompeten, merujuk bila perlu.',
        'Rujukan: dokter HIV/penyakit dalam (status, ARV, kestabilan), Sp.PM (lesi tak biasa, biopsi), bedah mulut (pencabutan kompleks), hematolog (sitopenia), apoteker (interaksi obat), ahli gizi. HIV saja bukan alasan merujuk atau menolak.'
      ],
      ask: 'Apakah status HIV saja merupakan alasan untuk merujuk atau menolak pasien?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const lp = (p * 3) % 1;
        if (k === 0) {
          const S = ['Menolak merawat karena HIV', 'Perlakuan berbeda, isolasi tak perlu', 'Membuka status tanpa izin', 'Bahasa menghakimi'];
          S.forEach((s, i) => {
            const a = seg(lp, i * 0.1, i * 0.1 + 0.25);
            alpha(a, () => {
              panel(70 + (1 - a) * -18, 140 + i * 66, 520, 56, { fill: '#3B0D0D', stroke: C.bad });
              text('✗  ' + s, 90 + (1 - a) * -18, 174 + i * 66, { size: 16 });
            });
          });
          arrow(594, 267, 636, 267, { p: seg(lp, 0.35, 0.65), color: C.bad, lw: 2.5 });
          alpha(seg(lp, 0.45, 0.7), () => {
            panel(640, 140, 580, 254, { fill: C.panel });
            text('Dampak pada pasien', 664, 178, { size: 17, weight: 700, color: C.rose });
            ['Takut dan cemas ke dokter gigi', 'Menghindari perawatan', 'Terlambat diagnosis', 'Kualitas hidup turun'].forEach((l, i) => {
              circle(674, 220 + i * 44, 5, C.maroon2); text(l, 690, 226 + i * 44, { size: 16 });
            });
          });
        }
        if (k === 1) {
          [['Hak pasien', ['Perlakuan setara', 'Kerahasiaan', 'Informed consent', 'Martabat; menolak setelah penjelasan']], ['Kewajiban dokter gigi', ['Tanpa diskriminasi', 'Jaga kerahasiaan', 'Standard precautions untuk SEMUA', 'Kompeten; merujuk bila perlu']]].forEach((b, i) => {
            const X = 70 + i * 585; const a = seg(lp, i * 0.15, i * 0.15 + 0.3);
            alpha(a, () => {
              panel(X, 140 + (1 - a) * 14, 565, 330, { fill: i ? '#2A1A24' : C.panel, stroke: i ? C.maroon2 : C.border });
              text(b[0], X + 24, 180 + (1 - a) * 14, { size: 19, weight: 700, color: C.rose });
              b[1].forEach((l, j) => {
                const ba = seg(lp, 0.15 + j * 0.12, 0.32 + j * 0.12);
                alpha(ba, () => { text('✓', X + 30, 232 + j * 56, { size: 17, color: C.ok, weight: 800 }); text(l, X + 56, 232 + j * 56, { size: 17 }); });
              });
            });
          });
        }
        if (k === 2) {
          const R = [['Dokter HIV / penyakit dalam', 'Status, CD4, viral load, ARV, kestabilan'], ['Spesialis penyakit mulut', 'Lesi tak biasa/menetap; biopsi'], ['Bedah mulut & maksilofasial', 'Pencabutan kompleks, bedah luas'], ['Hematolog', 'Anemia, trombositopenia, neutropenia'], ['Apoteker', 'Interaksi ARV dengan obat gigi'], ['Ahli gizi', 'BB turun, sulit makan']];
          R.forEach((r, i) => {
            const a = seg(lp, i * 0.08, i * 0.08 + 0.22);
            const X = 70 + (i % 2) * 585, Y = 140 + Math.floor(i / 2) * 100 + (1 - a) * 12;
            alpha(a, () => { panel(X, Y, 565, 88, { fill: C.panel }); text(r[0], X + 20, Y + 34, { size: 16, weight: 700, color: C.rose }); text(r[1], X + 20, Y + 62, { size: 14 }); });
          });
          alpha(seg(lp, 0.55, 0.8), () => pill('HIV saja bukan indikasi merujuk atau menolak', 645, 472, { align: 'center', size: 14, fill: '#3B2A12', stroke: C.warn, color: C.warn }));
        }
      }
    },
    {
      title: 'Kasus SK 11: gusi bengkak di belakang gigi', dur: 16,
      caps: [
        'Pasien HIV, rutin minum ARV, CD4+ 520 sel/mm³. Keluhan gusi bengkak berulang di belakang gigi bawah kanan, disertai bau mulut.',
        'Pemeriksaan: gigi 48 erupsi sebagian dengan operkulum (gusi penutup gigi) meradang, sisa akar 26, karies dentin 35, kalkulus supragingiva.',
        'Diagnosis kerja: perikoronitis berulang gigi 48, radang operkulum karena plak dan sisa makanan tertahan di bawahnya. DD: limfoma dan kista paradental; juga abses periodontal, periapikal, gingiva, dan perikoronal.',
        'Prognosis dental baik, tapi perikoronitis kambuh bila 48 tidak ditangani definitif. Prognosis sistemik relatif baik: CD4+ 520 (stadium 1 CDC), patuh ARV; tetap nilai viral load dan lab lain.'
      ],
      ask: 'Apa diagnosis kerja pasien SK 11, dan stadium CDC 2014-nya?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        // lower right posterior teeth
        const base = 360;
        for (let i = 0; i < 3; i++) tooth(140 + i * 110, base + 40, 96, 150, {});
        tooth(470, base + 95, 96, 150, {});
        rr(80, base + 40, 480, 140, 30); ctx.fillStyle = '#E58A9A'; ctx.fill();
        const infl = 0.6 + 0.4 * Math.sin(tt * 3);
        ctx.beginPath(); ctx.ellipse(470, base + 34, 62, 26, 0, Math.PI, Math.PI * 2); ctx.fillStyle = mix('#E58A9A', '#DC2626', seg(p, 0.25, 0.4) * infl); ctx.fill();
        text('operkulum meradang', 470, base - 20, { size: 13, color: C.rose, align: 'center' });
        text('48', 470, base + 150, { size: 18, weight: 800, align: 'center', color: '#7F1D1D' });
        text('47', 360, base + 150, { size: 16, align: 'center', color: '#7F1D1D' }); text('46', 250, base + 150, { size: 16, align: 'center', color: '#7F1D1D' });
        alpha(seg(p, 0, 0.1), () => { pill('HIV · ARV patuh · CD4+ 520', 80, 170, { size: 13 }); text('bau mulut, bengkak berulang', 80, 210, { size: 14, color: C.sub }); });
        const R = [['Temuan', '48 erupsi sebagian, operkulum meradang · radiks 26 · karies dentin 35 · kalkulus', 0.25], ['Diagnosis kerja', 'Perikoronitis berulang gigi 48', 0.5], ['DD', 'Limfoma · kista paradental · abses periodontal, periapikal, gingiva, perikoronal', 0.55], ['Prognosis', 'Dental baik (kambuh bila 48 tak ditangani definitif). Sistemik relatif baik: stadium 1 CDC', 0.75]];
        R.forEach((r, i) => alpha(seg(p, r[2], r[2] + 0.1), () => { panel(640, 140 + i * 92, 580, 82, { fill: i === 1 ? '#2A1A24' : C.panel, stroke: i === 1 ? C.maroon2 : C.border }); text(r[0], 660, 168 + i * 92, { size: 16, weight: 700, color: C.rose }); wrap(r[1], 660, 180 + i * 92, 540, { size: 14, lh: 18 }); }));
      }
    },
    {
      title: 'Tatalaksana pasien SK 11', dur: 15,
      caps: [
        'Penilaian awal: anamnesis, status HIV dan ARV, lab (CD4+, viral load, darah lengkap), foto panoramik. Lalu atasi gigi 48: irigasi salin hangat di bawah operkulum, debridemen, instruksi kebersihan mulut.',
        'Definitif: cabut 48 atau operkulektomi; analgesik; antibiotik hanya bila infeksi menyebar. Lalu radiks 26, tambal 35, scaling. Rujuk Sp.BMM untuk cabut 48 (di luar kompetensi dokter gigi umum) dan Sp.PD untuk evaluasi sistemik.',
        'Keamanan: standard precautions dan APD, tanpa instrumen khusus; cek interaksi ARV bila meresepkan. Jangan beri antibiotik rutin atau mengubah ARV. HIV stabil bukan alasan menolak, menunda, atau menyuruh pindah dokter gigi.'
      ],
      ask: 'Kapan antibiotik diberikan pada perikoronitis pasien ini?',
      draw(G, p) {
        const S = [['Penilaian awal', 'Anamnesis, status HIV/ARV, lab (CD4+, viral load, darah lengkap), panoramik'], ['Gigi 48', 'Irigasi salin hangat, debridemen, instruksi OH'], ['Definitif', 'Cabut atau operkulektomi; analgesik; antibiotik bila menyebar'], ['Masalah lain', 'Radiks 26, tambal 35, scaling'], ['Rujukan', 'Sp.BMM untuk cabut 48; Sp.PD untuk evaluasi sistemik']];
        const k = Math.min(4, Math.floor(seg(p, 0, 0.66) * 5 * 0.999));
        S.forEach((s, i) => { const on = i <= k; const X = 70 + i * 232; alpha(on ? 1 : 0.3, () => { panel(X, 140, 214, 170, { fill: i === k ? '#2A1A24' : C.panel, stroke: i === k ? C.maroon2 : C.border }); circle(X + 30, 172, 16, C.maroon2); text(String(i + 1), X + 30, 178, { size: 15, weight: 800, align: 'center' }); text(s[0], X + 56, 178, { size: 15, weight: 700, color: C.rose }); wrap(s[1], X + 16, 204, 186, { size: 14, lh: 19 }); if (i < 4) arrow(X + 214, 225, X + 230, 225, { color: C.maroon2 }); }); });
        alpha(seg(p, 0.66, 0.76), () => {
          panel(70, 330, 560, 170, { fill: C.panel, stroke: C.ok }); text('Keamanan & edukasi', 90, 362, { size: 16, weight: 700, color: C.ok }); ['Standard precautions, APD, tanpa alat khusus', 'Cek interaksi ARV bila resep obat', 'Kebersihan mulut, kontrol berkala; patuh ARV'].forEach((l, i) => text('✓ ' + l, 90, 398 + i * 32, { size: 15 }));
          panel(660, 330, 560, 170, { fill: '#3B0D0D', stroke: C.bad }); text('Yang dihindari', 680, 362, { size: 16, weight: 700, color: C.bad }); ['Antibiotik rutin tanpa indikasi', 'Menghentikan atau mengubah ARV', 'Menolak/menunda karena HIV stabil'].forEach((l, i) => text('✗ ' + l, 680, 398 + i * 32, { size: 15 }));
        });
      }
    }
  ],
  quiz: [
    { q: 'ARV yang menyebabkan bercak coklat-hitam di mukosa adalah…', o: ['Ritonavir', 'Zidovudin', 'Nevirapin', 'Dolutegravir', 'Tenofovir'], a: 1, ex: ['Ritonavir (PI) efeknya perubahan rasa dan kesemutan, bukan pigmentasi.', 'Zidovudin: bercak coklat-hitam mukosa yang tidak berbahaya; juga anemia dan neutropenia.', 'Nevirapin terkait ruam + ulser mulut (SJS/EM) yang jarang, bukan pigmentasi.', 'Dolutegravir di materi dibahas soal jarak minum dengan antasida/kalsium/besi, bukan pigmentasi.', 'Tenofovir di materi terkait risiko ginjal bila digabung NSAID, bukan pigmentasi.'] },
    { q: 'Midazolam dihindari pada pasien yang memakai protease inhibitor karena…', o: ['PI mempercepat pembuangan midazolam', 'PI menghambat CYP3A4 sehingga midazolam menumpuk', 'Midazolam merusak ginjal', 'Midazolam menurunkan CD4', 'Tidak ada alasan'], a: 1, ex: ['Kebalikannya: PI menghambat CYP3A4, jadi midazolam justru menumpuk.', 'PI menghambat CYP3A4, midazolam menumpuk sehingga sedasi dalam dan gangguan napas; pilih N₂O atau konsul dokter.', 'Masalah midazolam dengan PI bukan ginjal, tapi sedasi dalam karena obat menumpuk.', 'Midazolam tidak menurunkan CD4; masalahnya interaksi dengan PI.', 'Ada alasannya: interaksi PI bikin midazolam menumpuk.'] },
    { q: 'Pengganti klaritromisin yang lebih aman pada pasien ARV adalah…', o: ['Eritromisin', 'Amoksisilin atau azitromisin', 'Ketokonazol', 'Pethidin', 'Steroid dosis tinggi'], a: 1, ex: ['Eritromisin masalahnya sama: kadarnya naik dengan PI dan turun dengan efavirenz.', 'Amoksisilin atau azitromisin jadi pilihan lebih aman di tabel interaksi ARV, karena klaritromisin naik dengan PI.', 'Ketokonazol antijamur yang juga naik dengan PI; penggantinya flukonazol atau nistatin.', 'Pethidin opioid yang justru dihindari; bukan antibiotik.', 'Steroid dosis tinggi malah menumpuk dengan ritonavir dan menekan adrenal; bukan antibiotik.'] },
    { q: 'Batas waktu PEP setelah tertusuk jarum adalah…', o: ['Ideal ≤ 24 jam, paling lambat 72 jam, diminum 28 hari', 'Kapan saja dalam sebulan', 'Ideal 1 minggu', 'Hanya bila sumber positif setelah 1 bulan', 'Tidak perlu PEP'], a: 0, ex: ['PEP ideal ≤24 jam, paling lambat 72 jam; ARV 2 atau 3 obat (sesuai berat paparan) diminum 28 hari.', 'Batasnya 72 jam, bukan sebulan; lewat dari itu sudah terlambat.', 'Seminggu sudah lewat batas 72 jam.', 'Jangan tunggu sebulan; status sumber dites saat 1–2 jam pertama, PEP ideal ≤24 jam.', 'Tusukan jarum termasuk indikasi PEP, bersama luka alat tercemar dan percikan darah ke mata/mulut.'] },
    { q: 'Langkah pertama setelah tertusuk jarum adalah…', o: ['Memeras luka kuat-kuat', 'Cuci luka; bilas mata/mukosa 10–15 menit tanpa diperas atau digosok', 'Langsung tes HIV 3 bulan kemudian', 'Diam saja', 'Mengisap luka'], a: 1, ex: ['Luka jangan diperas atau digosok, cukup dicuci.', '0–15 menit: cuci luka; bilas mata/mukosa 10–15 menit, tanpa diperas atau digosok.', 'Tes ulang HIV (bulan ke-3, 6, 12) itu tindak lanjut terakhir, bukan langkah pertama.', 'Tidak boleh diam: setelah cuci luka harus lapor dan nilai dalam 1–2 jam.', 'Mengisap luka tidak ada di urutan materi; langkah pertama cuci luka tanpa diperas.'] },
    { q: 'Flushing saluran air dental unit antar-pasien dilakukan minimal…', o: ['5 detik', '20–30 detik', '5 menit', 'Hanya akhir hari', 'Tidak perlu'], a: 1, ex: ['5 detik terlalu singkat; standarnya minimal 20–30 detik.', 'Benar: flushing air dan udara 20–30 detik antar-pasien di semua saluran yang masuk mulut.', '5 menit tidak disebut; yang diminta 20–30 detik tiap ganti pasien.', 'Flushing dilakukan antar-pasien, bukan hanya di akhir hari.', 'Flushing wajib supaya saluran yang masuk mulut tetap bersih.'] },
    { q: 'PrEP berbeda dari PEP karena PrEP…', o: ['Diberikan setelah tertusuk jarum', 'Diberikan pada orang HIV-negatif berisiko tinggi sebelum paparan', 'Hanya untuk pasien AIDS', 'Pengganti vaksin hepatitis B', 'Diminum 28 hari saja'], a: 1, ex: ['ARV setelah tertusuk jarum itu PEP, bukan PrEP.', 'Benar: PrEP dipakai orang HIV-negatif berisiko tinggi untuk mencegah infeksi sebelum paparan.', 'PrEP justru untuk orang yang belum terinfeksi; tes HIV harus negatif dulu.', 'PrEP adalah ARV untuk HIV, tidak ada hubungannya dengan vaksin hepatitis B.', '28 hari itu lama PEP; PrEP oral diminum 1 tablet tiap hari.'] },
    { q: 'Diagnosis kerja pasien SK 11 adalah…', o: ['Abses periapikal 48', 'Perikoronitis berulang gigi 48', 'Kandidiasis', 'NUG', 'Sarkoma Kaposi'], a: 1, ex: ['Abses periapikal cuma DD; butuh gigi nonvital, perkusi +, radiolusen.', 'Perikoronitis berulang 48: gigi erupsi sebagian, operkulum meradang, gusi bengkak berulang, bau mulut.', 'Kandidiasis butuh plak putih/bercak merah, tidak ada pada pasien SK 11.', 'NUG butuh nekrosis papila yang nyeri dan bau, tidak ada pada pasien ini.', 'Sarkoma Kaposi berupa lesi ungu-merah, tidak ditemukan pada pasien.'] },
    { q: 'Pada pasien SK 11, antibiotik diberikan bila…', o: ['Selalu karena HIV', 'Infeksi menyebar', 'CD4 520', 'Sebelum scaling', 'Pasien minta'], a: 1, ex: ['Antibiotik rutin tanpa indikasi justru termasuk yang dihindari.', 'Antibiotik diberikan bila infeksi menyebar, bersama cabut/operkulektomi dan analgesik.', 'CD4+ 520 = imun relatif baik, bukan alasan antibiotik.', 'Scaling bukan indikasi antibiotik; profilaksis tidak rutin karena HIV saja.', 'Permintaan pasien bukan indikasi; antibiotik hanya bila ada indikasi klinis.'] }
  ]
});
