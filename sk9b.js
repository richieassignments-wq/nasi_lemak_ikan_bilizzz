const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix } = G;

function kidneyFlow(x, y, mode, a, t) {
  // heart -> artery -> kidney -> ureter -> bladder
  const hx = x, kx = x + 330, bx = x + 640;
  // heart
  circle(hx, y, 40, '#9F1239'); text('jantung / volume darah', hx, y + 70, { size: 13, align: 'center', color: C.sub });
  // artery
  const flowW = mode === 'pre' ? lerp(14, 4, a) : 14;
  ctx.strokeStyle = '#DC2626'; ctx.lineWidth = flowW; ctx.beginPath(); ctx.moveTo(hx + 40, y); ctx.lineTo(kx - 70, y); ctx.stroke();
  for (let i = 0; i < 6; i++) { const ph = (t * (mode === 'pre' ? lerp(0.5, 0.12, a) : 0.5) + i / 6) % 1; circle(lerp(hx + 40, kx - 70, ph), y, 4, '#FCA5A5'); }
  // kidney
  ctx.save(); ctx.translate(kx, y); ctx.beginPath(); ctx.ellipse(0, 0, 70, 100, 0, 0, Math.PI * 2); ctx.fillStyle = mode === 'intra' ? mix('#7F1D3A', '#3F3F46', a) : '#7F1D3A'; ctx.fill(); ctx.restore();
  if (mode === 'intra') for (let i = 0; i < Math.round(a * 8); i++) { line(kx - 40 + (i * 13) % 70, y - 60 + (i * 29) % 110, kx - 30 + (i * 13) % 70, y - 50 + (i * 29) % 110, C.bad, 3); }
  text('ginjal', kx, y + 125, { size: 13, align: 'center', color: C.sub });
  // ureter
  ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(kx + 60, y + 40); ctx.lineTo(bx - 60, y + 40); ctx.stroke();
  if (mode === 'post') { circle(lerp(kx + 60, bx - 60, 0.55), y + 40, 16 * a, '#A8A29E', '#57534E', 2); }
  const uf = mode === 'none' ? 0.5 : mode === 'pre' ? lerp(0.5, 0.15, a) : mode === 'intra' ? lerp(0.5, 0.15, a) : 0.5;
  const stop = mode === 'post' ? lerp(1, 0.5, a) : 1;
  for (let i = 0; i < 5; i++) { const ph = ((t * uf + i / 5) % 1) * stop; circle(lerp(kx + 60, bx - 60, ph), y + 40, 4, '#FEF3C7'); }
  // bladder
  ctx.beginPath(); ctx.ellipse(bx, y + 40, 50, 44, 0, 0, Math.PI * 2); ctx.fillStyle = rgba('#FDE68A', mode === 'none' ? 0.5 : lerp(0.5, 0.1, a)); ctx.fill(); ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 2; ctx.stroke();
  text('kandung kemih', bx, y + 110, { size: 13, align: 'center', color: C.sub });
}

const AKI = {
  pre: { name: 'Prerenal', share: 'struktur ginjal masih utuh', mech: 'Hipoperfusi ginjal; struktur masih utuh.', cause: 'Hipovolemia (diare, muntah, perdarahan), syok septik, gagal jantung, sirosis; obat: diuretik, ACEi/ARB, NSAID, kontras.', urine: 'Sedikit, pekat, natrium rendah.', tx: 'Atasi penyebab, ekspansi volume bila responsif, hentikan obat pemicu. Reversibel bila cepat.' },
  intra: { name: 'Intrarenal', share: 'ATN > 75% kasus intrarenal', mech: 'Kerusakan jaringan ginjal sendiri.', cause: 'ATN (iskemia lama, nefrotoksin; pulih 10–14 hari), nefritis interstisial (obat, infeksi; eosinofil urin), glomerulonefritis (eritrosit dismorfik, silinder eritrosit), vaskular.', urine: 'Tergantung jenis; silinder eritrosit pada GN.', tx: 'Hentikan nefrotoksin/obat pemicu, tangani penyebab.' },
  post: { name: 'Postrenal', share: '< 5%', mech: 'Sumbatan aliran urin setelah ginjal.', cause: 'BPH, batu, tumor, striktur uretra, kandung kemih neurogenik.', urine: 'Anuria bila total; poliuria bila parsial.', tx: 'Hilangkan sumbatan (kateter, dll). Paling jarang, tapi paling mudah diobati.' }
};

defineModule({
  code: 'SK9-B', sk: 9, skName: 'Ginjal',
  title: 'AKI dan sindrom glomerulus',
  scenes: [
    {
      title: 'AKI: ginjal mogok mendadak', dur: 10,
      caps: [
        'Acute kidney injury (AKI) = penurunan fungsi ginjal mendadak: kreatinin naik, urin turun. Terjadi dalam hari sampai minggu dan bisa pulih.',
        'Terjadi pada 10–15% pasien rawat inap dan > 50% pasien ICU.',
        'Ada tiga jenis berdasarkan lokasi masalah: sebelum ginjal (prerenal), di dalam ginjal (intrarenal), atau setelah ginjal (postrenal).'
      ],
      ask: 'Sebutkan tiga jenis AKI berdasarkan lokasinya.',
      draw(G, p) {
        const t = performance.now() / 1000;
        kidneyFlow(200, 300, 'none', 0, t);
        alpha(seg(p, 0.66, 0.8), () => { pill('PRERENAL', 365, 210, { align: 'center', size: 14 }); pill('INTRARENAL', 530, 160, { align: 'center', size: 14 }); pill('POSTRENAL', 740, 400, { align: 'center', size: 14 }); });
        alpha(seg(p, 0.3, 0.45), () => { panel(940, 150, 280, 150, { fill: C.panel }); text('10–15%', 960, 194, { size: 28, weight: 800, color: C.rose }); text('pasien rawat inap', 960, 218, { size: 14, color: C.sub }); text('> 50%', 960, 262, { size: 28, weight: 800, color: C.rose }); text('pasien ICU', 960, 286, { size: 14, color: C.sub }); });
      }
    },
    {
      title: 'Coba sendiri: di mana masalahnya?', dur: 4, interactive: true,
      caps: 'Pilih jenis AKI, lalu geser tingkat keparahannya. Lihat aliran darah, kondisi ginjal, dan aliran urin. Kotak kanan merangkum penyebab, urin, dan terapinya.',
      init(S) { S.m = 'pre'; },
      draw(G, p, t, S) {
        ['pre', 'intra', 'post'].forEach((m, i) => { if (ui.button(m, 70 + i * 170, 140, 160, 42, AKI[m].name, { active: S.m === m, size: 14 })) S.m = m; });
        const a = ui.slider('sev', 600, 150, 260, 0, 1, 0.8, { step: 0.01, label: 'Keparahan', fmt: v => Math.round(v * 100) + '%' });
        kidneyFlow(110, 300, S.m, a, performance.now() / 1000);
        const k = AKI[S.m];
        panel(900, 140, 320, 370, { fill: C.panel, stroke: C.maroon2 });
        text(k.name, 920, 174, { size: 20, weight: 800, color: C.rose }); text(k.share, 920, 196, { size: 12, color: C.sub });
        let y = 212; [['Mekanisme', k.mech], ['Penyebab', k.cause], ['Urin', k.urine], ['Terapi', k.tx]].forEach(r => { text(r[0], 920, y + 14, { size: 12, weight: 700, color: C.warn }); y += 18 + wrap(r[1], 920, y + 18, 284, { size: 12, lh: 15 }) + 4; });
      }
    },
    {
      title: 'AKI dan CKD: beda waktu, beda nasib', dur: 12,
      caps: [
        'AKI terjadi mendadak dan bisa pulih bila penyebab cepat diatasi.',
        'CKD (chronic kidney disease) adalah penurunan fungsi perlahan, irreversibel, progresif. Penyebab utama: diabetes dan hipertensi.',
        'Tahap akhir CKD = ESRD (end stage renal disease): GFR < 15 mL/menit, indikasi dialisis atau transplantasi.'
      ],
      ask: 'Apa dua penyebab utama CKD?',
      draw(G, p) {
        const x0 = 100, w = 1000, y0 = 200, h = 260;
        line(x0, y0 + h, x0 + w, y0 + h, C.sub, 1.5); line(x0, y0, x0, y0 + h, C.sub, 1.5); text('GFR', x0 - 10, y0 - 10, { size: 13, color: C.sub }); text('waktu →', x0 + w, y0 + h + 22, { size: 13, color: C.sub, align: 'right' });
        const gy = v => y0 + h - v / 120 * h;
        line(x0, gy(15), x0 + w, gy(15), rgba(C.bad, 0.6), 1.5, [5, 5]); text('ESRD < 15', x0 + w - 4, gy(15) - 6, { size: 12, color: C.bad, align: 'right' });
        const a1 = seg(p, 0.05, 0.35);
        ctx.beginPath(); for (let i = 0; i <= 100 * a1; i++) { const u = i / 100; let v = 100; if (u > 0.2 && u < 0.35) v = 100 - 60 * Math.sin((u - 0.2) / 0.15 * Math.PI / 2); else if (u >= 0.35) v = 40 + 55 * (1 - Math.exp(-(u - 0.35) * 8)); const X = x0 + u * w; i ? ctx.lineTo(X, gy(v)) : ctx.moveTo(X, gy(v)); } ctx.strokeStyle = C.warn; ctx.lineWidth = 3; ctx.stroke();
        alpha(a1, () => text('AKI: jatuh mendadak, lalu pulih', x0 + 0.42 * w, gy(80), { size: 14, weight: 700, color: C.warn }));
        const a2 = seg(p, 0.35, 0.8);
        ctx.beginPath(); for (let i = 0; i <= 100 * a2; i++) { const u = i / 100; const v = 110 - 100 * Math.pow(u, 1.3); const X = x0 + u * w; i ? ctx.lineTo(X, gy(v)) : ctx.moveTo(X, gy(v)); } ctx.strokeStyle = C.bad; ctx.lineWidth = 3; ctx.stroke();
        alpha(a2, () => text('CKD: turun perlahan, tidak kembali', x0 + 0.55 * w, gy(48), { size: 14, weight: 700, color: C.bad }));
        alpha(seg(p, 0.4, 0.55), () => pill('Penyebab utama CKD: diabetes, hipertensi', 1220, 150, { align: 'right', size: 13 }));
      }
    },
    {
      title: 'Nefritik vs nefrotik', dur: 15,
      caps: [
        'Dua pola kerusakan glomerulus. Nefritik: glomerulus meradang dan "bocor darah". Hematuria, hipertensi, oliguria, edema, proteinuria < 3,5 g/hari.',
        'Penyebab nefritik: GN pasca-streptokokus, IgA, lupus. Terapi: batasi garam dan cairan, diuretik, kontrol tekanan darah. Curiga RPGN: rujuk nefrolog, biopsi.',
        'Nefrotik: saringan glomerulus "bocor protein" besar-besaran. Proteinuria > 3,5 g/hari, hipoalbuminemia, edema menyeluruh, hiperlipidemia.',
        'Primer: minimal change, FSGS, membranous. Sekunder: DM, lupus, mieloma, NSAID. Terapi: ACEi/ARB, statin, diet rendah natrium, steroid.'
      ],
      ask: 'Berapa batas proteinuria yang membedakan nefrotik dari nefritik?',
      draw(G, p) {
        const t = performance.now() / 1000;
        const sieve = (cx, label, kind, a) => {
          panel(cx - 260, 140, 520, 360, { fill: C.panel, stroke: kind === 'nefritik' ? '#F87171' : '#FBBF24' });
          text(label, cx, 174, { size: 20, weight: 800, align: 'center', color: kind === 'nefritik' ? '#F87171' : '#FBBF24' });
          ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const gap = kind === 'nefrotik' ? 6 + 8 * a : 6; line(cx - 200 + i * 50, 290, cx - 200 + i * 50 + 50 - gap, 290, '#94A3B8', 4); }
          for (let i = 0; i < 14; i++) { const ph = (t * 0.4 + i / 14) % 1; const isRBC = i % 3 === 0; const pass = kind === 'nefritik' ? isRBC && a > 0.2 : !isRBC && a > 0.2; const yy = pass ? 200 + ph * 180 : 200 + Math.min(ph, 0.45) * 180; const xx = cx - 190 + (i * 31) % 380; if (isRBC) circle(xx, yy, 7, '#DC2626'); else circle(xx, yy, 4, '#FDE68A'); }
          text('saringan glomerulus', cx + 240, 312, { size: 12, color: C.sub, align: 'right' });
        };
        const k = p < 0.5 ? 0 : 1;
        sieve(355, 'NEFRITIK', 'nefritik', seg(p, 0.05, 0.2));
        sieve(925, 'NEFROTIK', 'nefrotik', seg(p, 0.5, 0.65));
        const A = ['Hematuria, hipertensi', 'Oliguria, edema', 'Protein < 3,5 g/hari', 'GN pasca-strep, IgA, lupus'];
        const B = ['Protein > 3,5 g/hari', 'Hipoalbuminemia', 'Edema menyeluruh', 'Hiperlipidemia'];
        A.forEach((s, i) => alpha(seg(p, 0.1 + i * 0.05, 0.2 + i * 0.05), () => text('• ' + s, 120 + (i % 2) * 240, 420 + Math.floor(i / 2) * 32, { size: 14 })));
        B.forEach((s, i) => alpha(seg(p, 0.55 + i * 0.05, 0.65 + i * 0.05), () => text('• ' + s, 690 + (i % 2) * 240, 420 + Math.floor(i / 2) * 32, { size: 14 })));
        text('● eritrosit   ● protein', 640, 520, { size: 12, align: 'center', color: C.sub });
      }
    },
    {
      title: 'Penyakit ginjal lain', dur: 14,
      caps: [
        'Pielonefritis: infeksi bakteri ginjal (E. coli tersering, asenden). Demam, menggigil, nyeri pinggang. Antibiotik 10–14 hari; obstruktif butuh drainase darurat.',
        'ADPKD: ginjal besar (> 15 cm) penuh kista, autosomal dominan (PKD1, PKD2), gagal ginjal ±50% di usia 70. ACEi/ARB, rendah garam, banyak minum, tolvaptan bila progresi cepat.',
        'Nefrosklerosis hipertensi: fibrosis arteriol → iskemia, atrofi tubulus. SLE/skleroderma melibatkan ginjal ±2/3; ±25% SLE berakhir ESRD. Diabetes: hampir separuh pasien baru ESRD.',
        'Nefropati toksik: obat, kontras, herbal, logam berat; risiko lebih tinggi pada usia ekstrem, dehidrasi, sepsis, DM.'
      ],
      ask: 'Apa bakteri tersering penyebab pielonefritis dan bagaimana jalurnya?',
      draw(G, p) {
        const D = [['Pielonefritis', 'E. coli, asenden; demam, nyeri pinggang; antibiotik 10–14 hari'], ['ADPKD', 'Ginjal > 15 cm penuh kista; PKD1/PKD2; gagal ±50% di 70 th'], ['Hipertensi & jaringan ikat', 'Nefrosklerosis; SLE/skleroderma ±2/3 terlibat; ±25% SLE → ESRD'], ['Metabolik & toksik', 'DM ≈ separuh ESRD baru; obat, kontras, herbal, logam berat']];
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        D.forEach((d, i) => { const on = i === k; const X = 70 + i * 290; panel(X, 150, 270, 200, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); alpha(on ? 1 : 0.45, () => { text(d[0], X + 18, 186, { size: 17, weight: 700, color: C.rose }); wrap(d[1], X + 18, 202, 236, { size: 14, lh: 19 }); }); });
        const cx = 640, cy = 440;
        if (k === 1) { ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.ellipse(0, 0, 110, 60, 0, 0, Math.PI * 2); ctx.fillStyle = '#7F1D3A'; ctx.fill(); for (let i = 0; i < 12; i++) circle(Math.cos(i * 2.3) * 70 * ((i % 4) / 4 + 0.3), Math.sin(i * 2.3) * 36 * ((i % 4) / 4 + 0.3), 10 + (i % 3) * 5, rgba('#BAE6FD', 0.6), '#7DD3FC', 1.5); ctx.restore(); }
        else if (k >= 2) { panel(340, 380, 600, 110, { fill: C.panel, stroke: C.maroon2 }); wrap(k === 2 ? 'Nefrosklerosis hipertensi: fibrosis dan sklerosis arteriol → iskemia, atrofi tubulus, destruksi glomerulus (benigna dan maligna). Nefritis lupus: kompleks imun di membran basal.' : 'Nefropati diabetik berjalan dalam 5 tahap. Risiko nefropati toksik naik pada usia ekstrem, dehidrasi, sepsis, DM; tanda awal hipotensi, lalu gagal multiorgan.', 360, 398, 560, { size: 15, lh: 21 }); }
        else if (k === 0) { const t = performance.now() / 1000; ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.ellipse(0, -10, 50, 50, 0, 0, Math.PI * 2); ctx.fillStyle = '#7F1D3A'; ctx.fill(); ctx.restore(); line(cx, cy + 40, cx, cy + 80, '#FDE68A', 6); for (let i = 0; i < 5; i++) { const ph = (t * 0.4 + i / 5) % 1; ellipse(cx + Math.sin(i) * 4, cy + 80 - ph * 110, 6, 3, Math.PI / 2, '#22C55E'); } text('bakteri naik (asenden)', cx + 80, cy + 60, { size: 13, color: '#22C55E' }); }
      }
    }
  ],
  quiz: [
    { q: 'AKI prerenal terjadi karena…', o: ['Sumbatan batu di ureter', 'Hipoperfusi ginjal dengan struktur masih utuh', 'Kista ginjal herediter', 'Infeksi E. coli asenden', 'Proteinuria > 3,5 g/hari'], a: 1, ex: ['Sumbatan batu di saluran kemih termasuk AKI postrenal, bukan prerenal.', 'Prerenal: hipoperfusi ginjal dengan struktur masih utuh, misalnya hipovolemia, syok septik, gagal jantung, obat.', 'Kista ginjal herediter itu ADPKD (autosomal dominan PKD1/PKD2), bukan AKI prerenal.', 'Infeksi E. coli asenden itu pielonefritis, bukan mekanisme AKI prerenal.', 'Proteinuria >3,5 g/hari ciri sindrom nefrotik, bukan AKI prerenal.'] },
    { q: 'Penyebab tersering AKI intrarenal adalah…', o: ['ATN', 'BPH', 'Hipovolemia', 'Batu ginjal', 'Minimal change'], a: 0, ex: ['ATN >75% kasus intrarenal; penyebabnya iskemia lama atau nefrotoksin, pulih 10–14 hari.', 'BPH menyumbat aliran urin, jadi masuk AKI postrenal.', 'Hipovolemia bikin ginjal kurang darah dengan struktur masih utuh, jadi itu prerenal.', 'Batu ginjal menyumbat aliran urin, jadi masuk AKI postrenal.', 'Minimal change itu penyebab primer sindrom nefrotik, bukan penyebab tersering AKI intrarenal.'] },
    { q: 'AKI yang paling jarang tetapi paling mudah diobati adalah…', o: ['Prerenal', 'Intrarenal', 'Postrenal', 'CKD stadium 5', 'Nefritis lupus'], a: 2, ex: ['Prerenal bukan yang paling jarang; postrenal yang paling jarang (<5%).', 'Intrarenal (dengan ATN >75%) bukan yang paling jarang, dan pemulihannya butuh waktu 10–14 hari.', 'Postrenal <5% kasus, tapi paling mudah diobati: tinggal hilangkan sumbatannya (misalnya kateter).', 'CKD stadium 5 bukan AKI; CKD menurun perlahan, irreversibel, dan progresif.', 'Nefritis lupus bukan pembagian jenis AKI (prerenal, intrarenal, postrenal).'] },
    { q: 'Ciri sindrom nefrotik adalah…', o: ['Hematuria dan hipertensi dengan protein < 3,5 g', 'Proteinuria > 3,5 g/hari, hipoalbuminemia, edema, hiperlipidemia', 'Anuria karena batu', 'Poliuria karena DM', 'Nyeri pinggang dan demam'], a: 1, ex: ['Hematuria, hipertensi, dan proteinuria <3,5 g/hari itu ciri sindrom nefritik.', 'Nefrotik: proteinuria >3,5 g/hari, hipoalbuminemia, edema menyeluruh, hiperlipidemia.', 'Anuria karena batu itu AKI postrenal dengan sumbatan total, bukan nefrotik.', 'Poliuria karena DM bukan ciri nefrotik; DM masuk sebagai penyebab sekunder nefrotik, bukan gejalanya.', 'Nyeri pinggang dan demam ciri pielonefritis (infeksi bakteri ginjal).'] },
    { q: 'Dua penyebab utama CKD adalah…', o: ['Asma dan TB', 'Diabetes dan hipertensi', 'Influenza dan COVID-19', 'Anemia dan leukemia', 'Batu dan BPH'], a: 1, ex: ['Asma dan TB bukan penyebab CKD di materi; penyebab utamanya diabetes dan hipertensi.', 'Diabetes dan hipertensi penyebab utama CKD; pasien SK 9 punya riwayat hipertensi 25 tahun.', 'Influenza dan COVID-19 tidak disebut sebagai penyebab CKD di materi.', 'Anemia justru komplikasi CKD (EPO turun), bukan penyebabnya; leukemia tidak disebut.', 'Batu dan BPH penyebab AKI postrenal, bukan penyebab utama CKD.'] },
    { q: 'ESRD didefinisikan sebagai GFR…', o: ['< 15 mL/menit', '< 60', '90–120', '> 120', '< 100'], a: 0, ex: ['ESRD: GFR <15 mL/menit, tahap akhir CKD dan indikasi dialisis atau transplantasi.', 'GFR 10–60 masih gagal ginjal sedang, belum tahap akhir.', 'GFR 90–120 itu nilai normal.', 'GFR >120 di atas kisaran normal, jelas bukan gagal ginjal tahap akhir.', 'Batas 100 masih dalam kisaran normal (90–120), bukan definisi ESRD.'] }
  ]
});
