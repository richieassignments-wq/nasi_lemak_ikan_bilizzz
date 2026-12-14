const { C, ctx, ui, text, wrap, wrapLines, measure, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, tooth, person } = G;

const kOf = (p, n) => Math.min(n - 1, Math.floor(p * n * 0.999));
const kpOf = (p, n) => clamp(p * n - kOf(p, n), 0, 1);
const HOT = '#2A1A24';

/* pil yang mengalir (wrap) di dalam lebar tertentu; return tinggi */
function pillFlow(list, x, y, w, o) {
  o = o || {}; const size = o.size || 13, ph = size + 12, gap = 8;
  let cx = x, cy = y;
  list.forEach(s => {
    const pw = measure(s, size, 600) + 22;
    if (cx + pw > x + w && cx > x) { cx = x; cy += ph + gap; }
    pill(s, cx, cy, { size, fill: o.fill || '#3B0D0D', stroke: o.stroke || C.bad });
    cx += pw + gap;
  });
  return cy - y + ph;
}
function bullets(list, x, y, w, o) {
  o = o || {}; let yy = y;
  list.forEach(l => { yy += wrap('• ' + l, x, yy, w, { size: o.size || 15, lh: o.lh || 20, color: o.color }) + (o.gap == null ? 8 : o.gap); });
  return yy - y;
}

/* ---------- data ARV (tabel interaksi) ---------- */
const ARV = [
  ['PI', 'Atazanavir', 'Eritema multiforme (lesi kulit-mukosa berbentuk sasaran tembak), bengkak, ulser', 'Batu ginjal, interval QT memanjang, lipodistrofi (lemak tubuh berpindah), dislipidemia', ['Klaritromisin', 'Kolkisin', 'Midazolam', 'Parasetamol', 'Posakonazol', 'Vorikonazol']],
  ['PI', 'Darunavir', 'Eritema multiforme, bengkak, mulut kering', 'Perubahan EKG, neuropati, lipodistrofi, dislipidemia', ['Karbamazepin', 'Siklosporin', 'Klaritromisin', 'Kolkisin', 'Flutikason', 'Itrakonazol', 'Ketokonazol', 'Midazolam']],
  ['PI', 'Indinavir', 'Keilitis (radang bibir), lipomatosis parotis (timbunan lemak di parotis), mulut kering, gangguan rasa', 'Batu ginjal (40%), esofagitis, hemolisis, lipodistrofi', ['Karbamazepin', 'Klaritromisin', 'Kolkisin', 'Ketokonazol', 'Itrakonazol', 'Midazolam']],
  ['PI', 'Nelfinavir', 'Lipomatosis parotis, mulut kering', 'Mual, diare, dislipidemia, lipodistrofi', ['Karbamazepin', 'Kolkisin', 'Siklosporin', 'Desipramin', 'Ketokonazol', 'Midazolam', 'Takrolimus']],
  ['NRTI', 'Abakavir', 'Eritema multiforme, ulser', 'Asidosis laktat, ruam berat yang mengancam nyawa (perlu skrining HLA-B*5701)', []],
  ['NRTI', 'Didanosin', 'Eritema multiforme, mulut kering, lipoatrofi wajah (lemak pipi menipis)', 'Pankreatitis, gangguan fungsi hati, neuropati perifer', ['Siprofloksasin', 'Gansiklovir', 'Itrakonazol', 'Ketokonazol']],
  ['NRTI', 'Lamivudin', 'Mulut kering', 'Mual, diare, pankreatitis, neuropati', []],
  ['NRTI', 'Tenofovir', 'Lipoatrofi wajah', 'Kerusakan tubulus ginjal, hipofosfatemia (fosfat darah rendah)', ['NSAID', 'Asiklovir', 'Gansiklovir', 'Vankomisin', 'Siklosporin']],
  ['NRTI', 'Zidovudin', 'Eritema multiforme, hiperpigmentasi, reaksi obat likenoid (mirip liken planus), lipoatrofi wajah', 'Mual, diare, mielotoksisitas (sumsum tulang tertekan), asidosis laktat, miopati', ['Flukonazol', 'Gansiklovir']],
  ['NNRTI', 'Efavirenz', 'Eritema multiforme, bengkak, burning mouth (mulut terasa terbakar)', 'Mengganggu enzim hati pemetabolisme obat, lipodistrofi, reaksi neuropsikiatri', ['Buprenorfin', 'Karbamazepin', 'Itrakonazol', 'Ketokonazol', 'Midazolam', 'Prednisolon', 'Vorikonazol']],
  ['NNRTI', 'Nevirapin', 'Eritema multiforme, ulser, bengkak, gangguan rasa, reaksi likenoid, mulut kering, burning mouth', 'Menginduksi enzim hati, gangguan fungsi hati, lipodistrofi', ['Flukonazol', 'Ketokonazol']],
  ['NNRTI', 'Rilpivirin', 'Bengkak', 'Gangguan hati, lipodistrofi, depresi berat dan pikiran bunuh diri', ['Ketokonazol']],
  ['Entry inhibitor', 'Enfuvirtid', 'Gangguan rasa, xerostomia (mulut kering)', 'Pneumonia bakteri, ruam, demam, mual. Menghambat fusi HIV-1 dengan sel CD4; harus disuntik', []],
  ['Entry inhibitor', 'Maraviroc', 'Tidak tercantum di tabel', 'Toksisitas hati', []]
];
const DENTAL = ['Midazolam', 'Klaritromisin', 'Ketokonazol', 'Itrakonazol', 'Flukonazol', 'Parasetamol', 'NSAID', 'Karbamazepin', 'Prednisolon', 'Asiklovir'];

/* ---------- kasus kewenangan ---------- */
const CASES = [
  ['Pasien HIV, rutin minum ARV, kondisi stabil. Butuh scaling dan tambalan.', 0, 'Perawatan rutin adalah wewenang dokter gigi umum. Prosedurnya sama dengan pasien lain, plus standard precautions.'],
  ['Pasien AIDS datang dengan sakit gigi hebat yang perlu ditangani darurat.', 0, 'Pasien AIDS yang butuh perawatan darurat tidak boleh ditolak. Tangani dengan standard precautions.'],
  ['Pasien menolak tes HIV, padahal butuh tambalan.', 0, 'Pasien berhak menolak tes HIV. Perawatan tetap jalan: anggap pembawa potensial dan pakai kewaspadaan standar.'],
  ['Dari riwayat dan temuan klinis, pasien berisiko tinggi HIV, tapi belum pernah dites.', 1, 'Rujuk untuk tes HIV dan evaluasi medis. Dokter gigi umum boleh skrining awal pakai tes saliva (OraQuick Advance) dan konseling risiko.'],
  ['Ditemukan lesi mukosa mencurigakan yang tidak jelas penyebabnya.', 1, 'Dokter gigi umum membuat diagnosis awal, lalu merujuk ke dokter gigi spesialis (penyakit mulut) untuk evaluasi lanjut atau biopsi.'],
  ['Pasien HIV butuh pencabutan kompleks dan bedah yang luas.', 1, 'Melebihi kompetensi dokter gigi umum: rujuk ke bedah mulut dan maksilofasial. Alasannya kompetensi, bukan status HIV.'],
  ['Hasil lab: trombosit dan neutrofil sangat rendah, padahal akan dilakukan tindakan invasif.', 1, 'Kelainan darah bermakna sebelum tindakan invasif: konsultasi atau rujuk ke hematolog/dokter yang merawat dulu.'],
  ['Dokter gigi ingin merujuk pasien hanya karena pasiennya HIV positif.', 0, 'Tidak bisa. Tidak ada alasan medis menolak pasien HIV; rujukan hanya sah karena keterbatasan kompetensi atau fasilitas.']
];

/* ---------- skenario kegawatdaruratan ---------- */
const PREV = [
  ['Evaluasi sistem imun', 'CD4+, viral load, infeksi oportunistik'],
  ['Lab sebelum invasif', 'Darah lengkap: leukosit (neutropenia), trombosit (trombositopenia)'],
  ['Cegah infeksi', 'AB profilaksis bila CD4+ < 200 atau neutrofil < 500; hilangkan sumber infeksi'],
  ['Cegah interaksi obat', 'Cek ART; hindari aspirin bila trombositopenia; konsul dokter'],
  ['Konsultasi pra-bedah', 'Terutama HIV bergejala atau lab abnormal'],
  ['Kontrol infeksi', 'Standard precautions; tertusuk jarum → PEP segera, pantau']
];
const EMG = [
  ['Pasien HIV akan dicabut giginya. Belum ada hasil lab sama sekali.', 0,
    ['Cek CD4+, viral load, dan darah lengkap (leukosit, trombosit) dulu', 'Langsung cabut, status HIV tidak perlu dinilai', 'Tolak pasien karena HIV', 'Beri aspirin sebelum tindakan'],
    'Sebelum tindakan invasif: nilai imun (CD4+, viral load, infeksi oportunistik) dan darah lengkap untuk risiko infeksi dan perdarahan.', [0, 1]],
  ['CD4+ pasien 150 sel/µL, akan dilakukan tindakan invasif.', 2,
    ['Hentikan ARV dulu sebelum tindakan', 'Tidak perlu apa-apa, lanjut saja', 'Antibiotik profilaksis dan konsultasi dengan dokter yang merawat', 'Tunda perawatan selamanya'],
    'CD4+ < 200 sel/µL (atau neutrofil < 500) adalah indikasi antibiotik profilaksis. Konsultasi dokter, dan jangan pernah mengubah ARV sendiri.', [2, 4]],
  ['Pasien trombositopenia (trombosit rendah) datang dengan nyeri gigi.', 1,
    ['Beri aspirin dosis tinggi untuk nyerinya', 'Hindari aspirin; tentukan tindakan khusus bersama dokter', 'Langsung bedah luas tanpa cek lab', 'Abaikan hasil lab'],
    'Aspirin menambah risiko perdarahan saat trombositopenia. Kelainan hematologis butuh konsultasi dan rencana tindakan khusus.', [3, 4]],
  ['Pasien HIV batuk, dicurigai infeksi paru, mau scaling hari ini.', 3,
    ['Scaling tetap jalan seperti biasa', 'Beri antibiotik lalu langsung scaling', 'Rujuk karena status HIV-nya', 'Tunda perawatan sampai infeksi paru teratasi'],
    'Pastikan pasien tidak sedang infeksi paru; kalau ada, tunda perawatan sampai infeksinya teratasi.', [0]],
  ['Operator tertusuk jarum bekas pasien HIV, 2 jam yang lalu.', 0,
    ['Nilai paparan, mulai PEP secepatnya (ideal ≤ 24 jam), minum 28 hari', 'Tunggu dulu, tes HIV 3 bulan lagi', 'PEP baru boleh dimulai setelah 72 jam', 'PEP cukup diminum 3 hari'],
    'PEP sesegera mungkin: ideal ≤ 24 jam, maksimal 72 jam, efektivitas turun bila telat. Diminum 28 hari.', [5]],
  ['Sebelum memulai PEP pada operator tadi, apa yang harus dinilai?', 2,
    ['Tidak perlu apa-apa, langsung minum', 'Cukup golongan darah operator', 'Status HIV operator, jenis cairan, jalur dan keparahan paparan, status sumber, riwayat dan obat', 'Tunggu pasien sumber bergejala'],
    'Sebelum PEP: status HIV yang terpapar, jenis cairan, jalur, keparahan paparan, status HIV sumber, anamnesis, dan obat yang sedang diminum.', [5]],
  ['Operator sudah minum PEP, lalu mual dan diare.', 1,
    ['Langsung hentikan PEP', 'Efek samping PEP yang mungkin: tetap patuh 28 hari dan kontrol', 'Ganti PEP dengan PrEP', 'Tandanya sudah tertular HIV'],
    'Mual, diare, pusing, sakit kepala, dan ruam memang efek samping PEP. Kepatuhan 28 hari dan pemeriksaan lanjutan tetap perlu.', [5]]
];

defineModule({
  code: 'SK11-F', sk: 11, skName: 'Imunodefisiensi (HIV)',
  title: 'Tatalaksana HIV: KIE, ART, rujukan, bedah, dan darurat',
  scenes: [
    /* 1 */
    {
      title: 'Tujuan tatalaksana dan KIE pasien HIV', dur: 22,
      caps: [
        'HIV tidak bisa disembuhkan, jadi tatalaksana punya 4 tujuan: kurangi morbiditas (kesakitan) dan perpanjang hidup, pulihkan fungsi imun (CD4), tekan viral load serendah mungkin, dan cegah penularan.',
        'Tiga komponen: ART (pengobatan inti menekan HIV), profilaksis infeksi oportunistik (cegah PCP, toksoplasmosis, TB), dan tatalaksana komplikasi (anemia, neuropati, gangguan kulit/mukosa).',
        'KIE (komunikasi, informasi, edukasi) dimulai dari anamnesis di tempat tenang dan privat, suasana jujur-terbuka. Pasien bisa tidak jujur karena stigma. Yang berisiko tinggi: rujuk tes HIV dan evaluasi medis.',
        'Edukasi: perawatan gigi tetap aman (standard precautions), mulut sehat menurunkan risiko infeksi oportunistik. Jelaskan kaitan HIV dengan kandidiasis, periodontitis berat, xerostomia (mulut kering). Patuh ART = luka sembuh lebih baik.',
        'Rencana perawatan bertahap: infeksi akut dulu, lalu kebersihan mulut, periodontal, baru restorasi/elektif. Tambah edukasi gizi dan hubungkan ke layanan PDP (Perawatan, Dukungan, Pengobatan) HIV di puskesmas/RS.'
      ],
      ask: 'Bagaimana urutan rencana perawatan gigi bertahap pada pasien HIV?',
      draw(G, p) {
        const k = kOf(p, 5), kp = kpOf(p, 5), tt = performance.now() / 1000;
        if (k === 0) {
          const T = [['Morbiditas turun', 'kualitas + lama hidup naik'], ['Fungsi imun pulih', 'CD4 naik dan stabil'], ['Viral load ditekan', 'maksimal dan tahan lama'], ['Cegah penularan', 'ke orang lain']];
          T.forEach((g, i) => {
            const X = 70 + i * 292, a = seg(kp, i * 0.15, i * 0.15 + 0.25);
            alpha(a, () => {
              panel(X, 130, 270, 360, { fill: C.panel, stroke: C.maroon2 });
              text(g[0], X + 135, 170, { size: 18, weight: 700, color: C.rose, align: 'center' });
              text(g[1], X + 135, 196, { size: 14, color: C.sub, align: 'center' });
              const cx = X + 135, cy = 340;
              if (i === 0) { const h = lerp(150, 50, seg(kp, 0.3, 0.8)); rr(cx - 30, 440 - h, 60, h, 8); ctx.fillStyle = C.bad; ctx.fill(); arrow(cx + 60, 300, cx + 60, 400, { color: C.ok, lw: 3 }); }
              if (i === 1) { const h = lerp(40, 170, seg(kp, 0.3, 0.8)); rr(cx - 30, 440 - h, 60, h, 8); ctx.fillStyle = '#60A5FA'; ctx.fill(); text('CD4', cx, 460, { size: 14, color: '#60A5FA', align: 'center', weight: 700 }); }
              if (i === 2) { const h = lerp(170, 6, seg(kp, 0.3, 0.8)); rr(cx - 30, 440 - h, 60, h, 6); ctx.fillStyle = C.warn; ctx.fill(); line(cx - 60, 420, cx + 60, 420, C.ok, 2, [5, 4]); text('batas deteksi', cx, 466, { size: 13, color: C.ok, align: 'center' }); }
              if (i === 3) { person(cx - 60, cy + 40, 0.9, { color: '#94A3B8' }); person(cx + 60, cy + 40, 0.9, { color: '#94A3B8' }); arrow(cx - 30, cy, cx + 30, cy, { color: C.bad, lw: 3 }); const b = seg(kp, 0.4, 0.7); alpha(b, () => { line(cx - 18, cy - 18, cx + 18, cy + 18, C.ok, 5); line(cx + 18, cy - 18, cx - 18, cy + 18, C.ok, 5); }); }
            });
          });
        }
        if (k === 1) {
          alpha(seg(kp, 0, 0.2), () => { rr(240, 130, 800, 60, 14); ctx.fillStyle = C.maroon; ctx.fill(); text('Pasien HIV: dokter ahli penyakit infeksi dan ART', 640, 168, { size: 19, weight: 700, align: 'center' }); });
          const P = [['ART', 'Inti: menekan HIV', ['Supresi virus optimal', 'Pulihkan imun', 'Cegah resistensi', 'Toksisitas minimal']], ['Profilaksis IO', 'Cegah infeksi oportunistik', ['PCP (pneumonia)', 'Toksoplasmosis', 'TB, dll']], ['Komplikasi', 'Terkait HIV', ['Anemia', 'Neuropati', 'Kulit/mukosa', 'Koinfeksi']]];
          P.forEach((c, i) => {
            const X = 270 + i * 270, a = seg(kp, 0.15 + i * 0.2, 0.35 + i * 0.2);
            alpha(a, () => {
              rr(X, 200, 200, 290, 10); ctx.fillStyle = i === 0 ? HOT : C.panel; ctx.fill(); ctx.strokeStyle = i === 0 ? C.maroon2 : C.border; ctx.lineWidth = 2; ctx.stroke();
              text(c[0], X + 100, 238, { size: 22, weight: 800, color: C.rose, align: 'center' });
              text(c[1], X + 100, 264, { size: 13, color: C.sub, align: 'center' });
              c[2].forEach((l, j) => text('• ' + l, X + 18, 304 + j * 30, { size: 15 }));
            });
          });
        }
        if (k === 2) {
          panel(70, 130, 560, 360, { fill: C.panel });
          text('Ruang tertutup, privat', 350, 166, { size: 16, weight: 700, color: C.rose, align: 'center' });
          rr(560, 200, 50, 260, 4); ctx.fillStyle = '#334155'; ctx.fill(); circle(570, 330, 5, C.warn);
          person(200, 400, 1.4, { color: '#60A5FA' }); person(440, 400, 1.4, { color: '#94A3B8' });
          text('Dokter gigi', 200, 460, { size: 14, color: '#60A5FA', align: 'center' }); text('Pasien', 440, 460, { size: 14, color: C.sub, align: 'center' });
          const b = 0.5 + 0.5 * Math.sin(tt * 2);
          alpha(seg(kp, 0.1, 0.3), () => { panel(150, 200, 170, 54, { fill: '#0F172A', stroke: '#60A5FA', r: 12 }); text('tenang, terbuka', 235, 232, { size: 14, align: 'center' }); });
          alpha(seg(kp, 0.3, 0.5) * (0.6 + 0.4 * b), () => { panel(370, 200, 160, 54, { fill: '#0F172A', stroke: C.warn, r: 12 }); text('takut stigma...', 450, 232, { size: 14, align: 'center', color: C.warn }); });
          alpha(seg(kp, 0.45, 0.65), () => { panel(670, 130, 550, 160, { fill: C.panel, stroke: C.warn }); text('Pasien mungkin tidak jujur', 690, 166, { size: 17, weight: 700, color: C.warn }); bullets(['Karena stigma atau khawatir privasi', 'Gali riwayat semaksimal mungkin dengan memahami hal itu', 'Tanyakan faktor risiko: kebiasaan seksual, obat intravena'], 690, 186, 510, { size: 15 }); });
          alpha(seg(kp, 0.65, 0.85), () => { panel(670, 310, 550, 180, { fill: HOT, stroke: C.maroon2 }); text('Berisiko tinggi dari riwayat/klinis?', 690, 346, { size: 17, weight: 700, color: C.rose }); bullets(['Rujuk untuk pemeriksaan HIV dan evaluasi medis', 'Dokter gigi boleh skrining dengan saliva, atau rujuk periksa serum', 'Konseling pencegahan positif: tidak tertular, tidak menularkan, hidup lebih berkualitas'], 690, 366, 510, { size: 15 }); });
        }
        if (k === 3) {
          person(640, 360, 1.6, { color: '#94A3B8' }); text('Pasien', 640, 430, { size: 15, color: C.sub, align: 'center' });
          const B = [[70, 130, 'Perawatan gigi tetap aman', 'Semua tindakan pakai standard precautions; minta pasien jujur soal kesehatannya'], [850, 130, 'HIV dan mulut', 'Kandidiasis, gingivitis/periodontitis lebih parah, xerostomia, risiko infeksi'], [70, 340, 'Mulut sehat', 'Menurunkan risiko infeksi oportunistik'], [850, 340, 'Patuh ART', 'Imun stabil → luka sembuh lebih baik, infeksi mulut lebih jarang, perawatan lebih aman']];
          B.forEach((b, i) => alpha(seg(kp, i * 0.18, i * 0.18 + 0.2), () => {
            panel(b[0], b[1], 360, 150, { fill: C.panel, stroke: C.maroon2 });
            text(b[2], b[0] + 20, b[1] + 34, { size: 17, weight: 700, color: C.rose });
            wrap(b[3], b[0] + 20, b[1] + 50, 320, { size: 15, lh: 20 });
            arrow(b[0] < 640 ? b[0] + 366 : b[0] - 6, b[1] + 75, b[0] < 640 ? 580 : 700, 320, { color: C.maroon2, lw: 2 });
          }));
        }
        if (k === 4) {
          const S = [['1', 'Infeksi akut', '#F87171'], ['2', 'Kebersihan mulut', '#FBBF24'], ['3', 'Periodontal', '#60A5FA'], ['4', 'Restorasi / elektif', '#34D399']];
          S.forEach((s, i) => {
            const X = 90 + i * 190, Y = 440 - (i + 1) * 70;
            alpha(seg(kp, i * 0.12, i * 0.12 + 0.15), () => { rr(X, Y, 180, 440 - Y + 40, 8); ctx.fillStyle = rgba(s[2], 0.25); ctx.fill(); ctx.strokeStyle = s[2]; ctx.lineWidth = 2; ctx.stroke(); text(s[0], X + 20, Y + 30, { size: 20, weight: 800, color: s[2] }); wrap(s[1], X + 44, Y + 14, 130, { size: 15, lh: 19, weight: 700 }); });
          });
          const st = Math.min(3, Math.floor(seg(kp, 0.1, 0.65) * 4 * 0.999));
          person(180 + st * 190, 440 - (st + 1) * 70 - 2, 0.6, { color: C.rose });
          alpha(seg(kp, 0.55, 0.75), () => {
            panel(880, 130, 340, 170, { fill: C.panel }); text('Jelaskan juga', 900, 162, { size: 16, weight: 700, color: C.warn }); bullets(['Temuan klinis (jamur, ulser, karies, periodontitis)', 'Risiko dan manfaat, terutama CD4 rendah atau viral load tinggi'], 900, 178, 300, { size: 14, lh: 18 });
            panel(880, 316, 340, 174, { fill: HOT, stroke: C.maroon2 }); text('Lengkapi', 900, 348, { size: 16, weight: 700, color: C.rose }); bullets(['Edukasi kebersihan mulut', 'Edukasi gizi dan pola makan', 'Hubungkan ke layanan PDP HIV/AIDS di puskesmas/RS terdekat'], 900, 364, 300, { size: 14, lh: 18 });
          });
        }
      }
    },
    /* 2 */
    {
      title: 'Coba sendiri: kapan ART dimulai?', dur: 6, interactive: true,
      caps: 'Geser CD4+ dan viral load, lalu klik kondisi pasien. HAART = minimal 3 obat ARV aktif (kini dianggap sama dengan ART). Target: viral load di bawah batas deteksi pada bulan ke-4 sampai ke-6.',
      ask: 'Pada jumlah CD4+ berapa ART sangat direkomendasikan?',
      init(S) { S.aids = false; S.fall = false; S.t0 = performance.now(); },
      draw(G, p, t, S) {
        const cd4 = ui.slider('cd4', 80, 118, 470, 0, 1000, 500, { step: 10, label: 'CD4+ (sel/µL)', fmt: v => Math.round(v), bands: [[0, 200, C.bad], [200, 350, C.warn], [350, 1000, C.ok]] });
        const vl = ui.slider('vl', 80, 178, 470, 0, 150000, 20000, { step: 1000, label: 'Viral load (copy/mL)', fmt: v => Math.round(v).toLocaleString('id-ID'), bands: [[0, 55000, C.ok], [55000, 150000, C.warn]] });
        text('200', 80 + 470 * 0.2, 162, { size: 11, color: C.bad, align: 'center' }); text('350', 80 + 470 * 0.35, 162, { size: 11, color: C.warn, align: 'center' });
        text('55.000', 80 + 470 * 55 / 150, 222, { size: 11, color: C.warn, align: 'center' });
        if (ui.button('aids', 80, 240, 228, 42, 'Sudah AIDS', { active: S.aids, size: 14 })) S.aids = !S.aids;
        if (ui.button('fall', 322, 240, 228, 42, 'CD4 turun cepat', { active: S.fall, size: 14 })) S.fall = !S.fall;
        let lv, head, body, col;
        if (cd4 < 200 || S.aids) { lv = 3; head = 'ART SANGAT direkomendasikan'; body = 'CD4+ di bawah 200/µL atau sudah AIDS. Kemoprofilaksis infeksi oportunistik juga diatur dokter.'; col = C.bad; }
        else if (cd4 < 350 || vl > 55000) { lv = 2; head = 'ART direkomendasikan'; body = 'CD4+ kurang dari 350 sel/µL atau RNA HIV plasma lebih dari 55.000 copy/mL.'; col = C.warn; }
        else if (S.fall) { lv = 1; head = 'Umumnya ART dimulai'; body = 'Pasien tanpa gejala, tetapi CD4 turun cepat (atau viral load tinggi).'; col = '#F97316'; }
        else { lv = 0; head = 'Umumnya dipantau dulu'; body = 'Tanpa gejala, CD4 stabil, viral load rendah: dipantau tanpa pengobatan.'; col = C.ok; }
        panel(80, 300, 470, 120, { fill: rgba(col, 0.14), stroke: col, lw: 2 });
        text(head, 100, 336, { size: 20, weight: 800, color: col });
        wrap(body, 100, 352, 430, { size: 15, lh: 20 });
        for (let i = 0; i < 4; i++) circle(100 + i * 22, 440, 7, i <= lv ? col : C.border);
        text('tingkat urgensi', 194, 445, { size: 12, color: C.sub });
        panel(80, 462, 470, 40, { fill: C.panel });
        text('Gejala, AIDS, CD4 < 200 → paling mendesak', 100, 488, { size: 13, color: C.sub });
        // grafik respons ART
        const X0 = 640, Y0 = 130, Wc = 580, Hc = 230;
        panel(X0 - 20, Y0 - 14, Wc + 40, Hc + 60, { fill: C.panel });
        text('Kalau ART dimulai dan diminum teratur', X0, Y0 + 10, { size: 15, weight: 700, color: C.rose });
        const gx = X0 + 30, gy = Y0 + 30, gw = Wc - 50, gh = Hc - 40;
        line(gx, gy + gh, gx + gw, gy + gh, C.border, 2); line(gx, gy, gx, gy + gh, C.border, 2);
        const det = gy + gh - 22; line(gx, det, gx + gw, det, C.ok, 1.5, [6, 4]); text('batas deteksi', gx + gw, det - 6, { size: 12, color: C.ok, align: 'right' });
        rr(gx + gw * 4 / 8, gy, gw * 2 / 8, gh, 4); ctx.fillStyle = rgba('#34D399', 0.1); ctx.fill();
        text('bulan 4–6', gx + gw * 5 / 8, gy + 16, { size: 12, color: C.ok, align: 'center' });
        for (let m = 0; m <= 8; m += 2) text(String(m), gx + gw * m / 8, gy + gh + 16, { size: 11, color: C.dim, align: 'center' });
        const lp = ((performance.now() - S.t0) / 7000) % 1.2; const pr = clamp(lp, 0, 1);
        const vlY = m => { const f = clamp(m / 5, 0, 1); return lerp(gy + 14, det + 12, 1 - Math.pow(1 - f, 2)); };
        const cdY = m => lerp(gy + gh - 30, gy + 60, clamp(m / 8, 0, 1) * 0.9);
        ctx.save(); ctx.lineWidth = 3;
        [[vlY, C.warn], [cdY, '#60A5FA']].forEach(c => { ctx.beginPath(); for (let i = 0; i <= 60 * pr; i++) { const m = i / 60 * 8; const x = gx + gw * m / 8, y = c[0](m); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = c[1]; ctx.stroke(); });
        ctx.restore();
        text('viral load', gx + 8, gy + 10, { size: 12, color: C.warn }); text('CD4', gx + gw - 30, gy + 50, { size: 12, color: '#60A5FA' });
        panel(X0 - 20, 394, Wc + 40, 108, { fill: HOT, stroke: C.maroon2 });
        text('Kemoprofilaksis', X0, 420, { size: 15, weight: 700, color: C.rose });
        wrap('Saat CD4+ turun sampai tingkat tertentu: cegah PCP (pneumonia Pneumocystis), TB, toksoplasmosis. Vaksin tertentu diberikan sebelum CD4+ turun di bawah 200/µL.', X0, 430, Wc, { size: 14, lh: 19 });
      }
    },
    /* 3 */
    {
      title: 'Coba sendiri: ARV pasien vs obat di praktik gigi', dur: 6, interactive: true,
      caps: 'Klik ARV yang diminum pasien. Lihat efeknya di mulut-wajah dan obat yang perlu hati-hati bila diresepkan bersamaan (kotak bawah menyala merah). Mekanisme CYP3A4 sudah dibahas di modul SK11-C.',
      ask: 'Obat apa yang perlu diwaspadai pada pasien yang minum zidovudin?',
      init(S) { if (S.arv == null) S.arv = 8; },
      draw(G, p, t, S) {
        const groups = ['PI', 'NRTI', 'NNRTI', 'Entry inhibitor'];
        let y = 112;
        groups.forEach(g => {
          text(g, 70, y + 14, { size: 13, weight: 700, color: C.rose });
          const items = ARV.map((a, i) => [a, i]).filter(r => r[0][0] === g);
          const bw = Math.min(124, (520 - (items.length - 1) * 6) / items.length);
          items.forEach((r, j) => { if (ui.button('a' + r[1], 70 + j * (bw + 6), y + 22, bw, 34, r[0][1], { active: S.arv === r[1], size: 13 })) S.arv = r[1]; });
          y += 70;
        });
        const a = ARV[S.arv];
        text('Obat yang sering dipakai di praktik gigi', 70, 408, { size: 13, weight: 700, color: C.sub });
        DENTAL.forEach((d, i) => {
          const X = 70 + (i % 5) * 106, Y = 420 + Math.floor(i / 5) * 40, hitd = a[4].includes(d);
          rr(X, Y, 100, 32, 8); ctx.fillStyle = hitd ? rgba('#F87171', 0.35) : C.panel; ctx.fill(); ctx.strokeStyle = hitd ? C.bad : C.border; ctx.lineWidth = hitd ? 2 : 1; ctx.stroke();
          text(d, X + 50, Y + 21, { size: 12, weight: 600, align: 'center', color: hitd ? C.text : C.dim });
        });
        panel(620, 112, 610, 392, { fill: C.panel, stroke: C.maroon2 });
        text(a[1], 644, 152, { size: 26, weight: 800, color: C.rose });
        pill(a[0], 1206, 132, { align: 'right', size: 13, fill: '#1E293B', stroke: C.border });
        text('Efek di mulut-wajah', 644, 186, { size: 14, weight: 700, color: C.warn });
        let yy = 196 + wrap(a[2], 644, 196, 560, { size: 16, lh: 21 });
        text('Efek utama lain', 644, yy + 20, { size: 14, weight: 700, color: C.sub });
        yy = yy + 30 + wrap(a[3], 644, yy + 30, 560, { size: 14, lh: 19, color: C.sub });
        text('Hati-hati bila diberikan bersama', 644, yy + 22, { size: 14, weight: 700, color: C.bad });
        if (a[1] === 'Tenofovir') {
          wrap('Tabel NRTI: tidak ada interaksi bermakna. Tapi tabel nukleotida: NSAID, asiklovir, gansiklovir memengaruhi metabolisme tenofovir; vankomisin, NSAID, siklosporin menambah risiko penyakit ginjal.', 644, yy + 34, 560, { size: 14, lh: 19 });
        } else if (a[4].length) pillFlow(a[4], 644, yy + 34, 560, { size: 13 });
        else { pill('Tidak ada interaksi bermakna', 644, yy + 34, { size: 13, fill: rgba('#34D399', 0.2), stroke: C.ok }); }
      }
    },
    /* 4 */
    {
      title: 'Transmisi antar pasien dan tenaga kesehatan', dur: 20,
      caps: [
        'Di klinik, HIV bisa berpindah antar-pasien atau dari pasien ke tenaga kesehatan lewat darah. Jalur 1, alat tajam: jarum suntik dan jarum anestesi bekas, scalpel, bur, jarum jahit, kawat ortodonti/archbar, instrumen periodontal tajam.',
        'Jalur 2, instrumen terkontaminasi: sonde, pinset, tang cabut, scaler dan kuret, instrumen endodontik. Kalau tidak disterilkan, darah pasien sebelumnya terbawa ke pasien berikutnya.',
        'Jalur 3, permukaan klinik yang kena darah: gagang dental unit, baki instrumen, meja tindakan, pegangan lampu dental.',
        'Kalau sudah kena (misal tertusuk jarum): PEP secepat mungkin, jumlah obat sesuai keparahan paparan dan status HIV sumber. Kombinasi tenofovir + emtrisitabin atau zidovudin + lamivudin, 4 minggu.'
      ],
      ask: 'Kombinasi obat PEP apa yang direkomendasikan, dan berapa lama?',
      draw(G, p) {
        const k = kOf(p, 4), kp = kpOf(p, 4), tt = performance.now() / 1000;
        const COLS = [['Alat tajam', ['Jarum suntik, jarum anestesi bekas', 'Scalpel (pisau bedah)', 'Bur gigi', 'Jarum jahit (sutur)', 'Kawat ortodonti / archbar', 'Instrumen periodontal tajam']], ['Instrumen terkontaminasi', ['Sonde dan pinset', 'Tang ekstraksi', 'Scaler dan kuret', 'Instrumen endodontik']], ['Permukaan klinik', ['Gagang dental unit', 'Baki instrumen', 'Meja tindakan', 'Pegangan lampu dental']]];
        person(120, 330, 1.2, { color: '#F87171' }); text('Pasien A', 120, 380, { size: 14, color: C.bad, align: 'center', weight: 700 }); text('(sumber)', 120, 400, { size: 12, color: C.sub, align: 'center' });
        person(1100, 270, 1.0, { color: '#94A3B8' }); text('Pasien B', 1100, 316, { size: 13, color: C.sub, align: 'center' });
        person(1100, 430, 1.0, { color: '#60A5FA' }); text('Nakes', 1100, 476, { size: 13, color: '#60A5FA', align: 'center' });
        COLS.forEach((c, i) => {
          const X = 200 + i * 270, on = i === k && k < 3;
          alpha(k === 3 ? 0.18 : on ? 1 : 0.4, () => {
            panel(X, 130, 250, 360, { fill: on ? HOT : C.panel, stroke: on ? C.maroon2 : C.border });
            text((i + 1) + '. ' + c[0], X + 16, 162, { size: 16, weight: 700, color: C.rose });
            bullets(c[1], X + 16, 184, 220, { size: 14, lh: 18, gap: 10 });
          });
        });
        if (k < 3) {
          const X = 200 + k * 270 + 125;
          for (let d = 0; d < 4; d++) {
            const f = (tt * 0.35 + d / 4) % 1;
            let x, y;
            if (f < 0.5) { const g = f / 0.5; x = lerp(150, X, g); y = lerp(300, 470, g) - Math.sin(g * Math.PI) * 40; }
            else { const g = (f - 0.5) / 0.5; const ty = d % 2 ? 250 : 410; x = lerp(X, 1070, g); y = lerp(470, ty, g) - Math.sin(g * Math.PI) * 40; }
            alpha(0.45, () => ellipse(x, y, 6, 8, 0, '#DC2626', '#FCA5A5', 1));
          }
        }
        if (k === 3) {
          panel(200, 130, 790, 360, { fill: HOT, stroke: C.maroon2 });
          text('Tertusuk jarum? → PEP (profilaksis pascapajanan)', 224, 166, { size: 19, weight: 800, color: C.rose });
          const ph = seg(kp, 0, 0.3);
          // syringe
          ctx.save(); ctx.translate(320, 250); ctx.rotate(-0.5);
          rr(-60, -10, 100, 20, 4); ctx.fillStyle = '#CBD5E1'; ctx.fill(); line(40, 0, 80, 0, '#E2E8F0', 2); ctx.restore();
          alpha(0.5 + 0.5 * Math.sin(tt * 4), () => circle(368, 222, 7, '#DC2626'));
          text('secepat mungkin', 320, 320, { size: 15, weight: 700, color: C.warn, align: 'center' });
          alpha(ph, () => {
            [['Tenofovir', 'Emtrisitabin'], ['Zidovudin', 'Lamivudin']].forEach((r, i) => {
              const Y = 210 + i * 80; pill(r[0], 470, Y, { size: 15, fill: C.maroon }); text('+', 600, Y + 21, { size: 20, weight: 800, align: 'center' }); pill(r[1], 620, Y, { size: 15, fill: C.maroon });
              if (i === 0) text('atau', 540, Y + 62, { size: 14, color: C.sub });
            });
          });
          alpha(seg(kp, 0.3, 0.6), () => {
            const X0 = 240, Y0 = 380, Wt = 700, f = seg(kp, 0.35, 0.95);
            rr(X0, Y0, Wt, 16, 8); ctx.fillStyle = C.border; ctx.fill(); rr(X0, Y0, Wt * f, 16, 8); ctx.fillStyle = C.ok; ctx.fill();
            for (let w = 0; w <= 4; w++) text(w ? 'minggu ' + w : 'mulai', X0 + Wt * w / 4, Y0 + 38, { size: 12, color: C.sub, align: 'center' });
            text('Selama 4 minggu: konsultasi ahli, pantau kepatuhan, efek samping, dan serokonversi (mulai terbentuk antibodi HIV)', 224, 462, { size: 14, color: C.text });
          });
        }
      }
    },
    /* 5 */
    {
      title: 'Coba sendiri: ditangani dokter gigi umum atau dirujuk?', dur: 6, interactive: true,
      caps: 'Baca kasusnya, lalu pilih: ditangani dokter gigi umum, atau dirujuk. Ingat: dokter gigi umum berkompeten merawat pasien HIV, dan sering jadi yang pertama mengenali manifestasi oral HIV.',
      ask: 'Kapan penolakan atau rujukan pasien HIV dapat diterima?',
      init(S) { S.ci = 0; S.ans = null; S.score = S.score || {}; },
      draw(G, p, t, S) {
        const c = CASES[S.ci];
        panel(70, 112, 700, 150, { fill: C.panel, stroke: C.maroon2 });
        text('Kasus ' + (S.ci + 1) + ' / ' + CASES.length, 92, 144, { size: 14, weight: 700, color: C.rose });
        wrap(c[0], 92, 160, 656, { size: 20, lh: 27, weight: 600 });
        const L = ['Ditangani dokter gigi umum', 'Dirujuk'];
        L.forEach((l, i) => {
          const chosen = S.ans === i, right = c[1] === i;
          const fill = S.ans == null ? null : right ? rgba('#34D399', 0.25) : chosen ? rgba('#F87171', 0.3) : null;
          if (ui.button('c' + i, 70 + i * 360, 278, 340, 56, l, { size: 17, fill, stroke: S.ans != null && right ? C.ok : null }) && S.ans == null) { S.ans = i; S.score[S.ci] = i === c[1]; }
        });
        if (S.ans != null) {
          const ok = S.ans === c[1];
          panel(70, 350, 700, 152, { fill: ok ? '#052E1A' : '#3B0D0D', stroke: ok ? C.ok : C.bad });
          text(ok ? 'Tepat!' : 'Kurang tepat. Jawabannya: ' + L[c[1]].toLowerCase(), 92, 382, { size: 17, weight: 800, color: ok ? C.ok : C.bad });
          wrap(c[2], 92, 396, 500, { size: 15, lh: 20 });
          if (ui.button('nx', 612, 448, 140, 40, S.ci < CASES.length - 1 ? 'Kasus berikutnya' : 'Ulangi dari awal', { size: 13, fill: C.maroon })) { S.ci = (S.ci + 1) % CASES.length; S.ans = null; if (S.ci === 0) S.score = {}; }
        } else {
          panel(70, 350, 700, 152, { fill: 'rgba(30,41,59,0.5)', shadow: false });
          wrap('Pilih salah satu tombol di atas. Penjelasan muncul di sini.', 92, 410, 656, { size: 15, color: C.dim });
        }
        panel(800, 112, 420, 390, { fill: HOT, stroke: C.maroon2 });
        text('Pegangan kewenangan', 820, 146, { size: 17, weight: 700, color: C.rose });
        bullets(['Status HIV saja bukan alasan menolak atau merujuk', 'Rujuk hanya karena keterbatasan kompetensi atau fasilitas', 'Rujukan disepakati, sesuai kondisi pasien, dan disetujui pasien', 'Perawatan darurat dan rutin tidak boleh ditolak', 'Pasien boleh menolak tes HIV; tetap dirawat dengan standard precautions', 'Dokter gigi yang terinfeksi HIV: beri tahu pasien dan minta persetujuan, atau tidak melakukan tindakan invasif'], 820, 164, 380, { size: 14, lh: 18, gap: 9 });
        CASES.forEach((_, i) => { const v = S.score[i]; circle(840 + i * 26, 482, 8, v == null ? C.panel : v ? C.ok : C.bad, i === S.ci ? C.rose : C.border, 1.5); });
      }
    },
    /* 6 */
    {
      title: 'Konsep rujukan: PITC, VCT, dan Three C', dur: 24,
      caps: [
        'PITC (Provider-Initiated Testing and Counselling): tes dan konseling HIV yang direkomendasikan tenaga kesehatan sebagai bagian layanan standar. VCT (Voluntary Counselling and Testing): klien sendiri yang datang mencari tes.',
        'Tujuannya membantu keputusan klinis. Pada pasien bergejala: bagian dari manajemen klinis. Pada pasien tanpa gejala: menemukan infeksi HIV yang belum terdeteksi. Keduanya sukarela, tanpa paksaan.',
        'Three C. Consent: beri pre-test counselling (info layanan dan alasan tes) dulu, persetujuan diberikan pribadi, cukup lisan. Counselling dilakukan setelah tes. Hasil negatif: jelaskan window period (masa jendela, tes belum bisa mendeteksi).',
        'Negatif juga: anjurkan tes ulang bila ada paparan baru, jelaskan cara pencegahan. Positif: dukungan psikososial, cegah penularan, tawarkan tes untuk pasangan dan anak, bahas pengungkapan status, nilai risiko kekerasan/bunuh diri, atur kontrol.',
        'Confidentiality: hasil tes rahasia, hanya untuk tenaga kesehatan yang terlibat langsung dalam perawatan pasien. Konseling pascates dilakukan jauh dari pasien lain dan staf yang tidak terlibat.',
        'Rujukan minimal: beri tahu pasien siapa yang dihubungi, di mana, kapan, dan caranya. Rujukan terbaik: tenaga kesehatan menghubungi layanan rujukan langsung di depan pasien, membuat janji, dan mencatat kontaknya di berkas pasien.'
      ],
      ask: 'Apa saja isi prinsip "Three C" pada PITC dan VCT?',
      draw(G, p) {
        const k = kOf(p, 6), kp = kpOf(p, 6), tt = performance.now() / 1000;
        if (k <= 1) {
          [['PITC', 'Diprakarsai tenaga kesehatan', '#60A5FA'], ['VCT', 'Diprakarsai klien sendiri', C.ok]].forEach((r, i) => {
            const X = 70 + i * 585;
            panel(X, 120, 565, 240, { fill: C.panel, stroke: r[2] });
            text(r[0], X + 24, 158, { size: 24, weight: 800, color: r[2] }); text(r[1], X + 110, 156, { size: 15, color: C.sub });
            if (i === 0) {
              person(X + 120, 296, 1.1, { color: '#60A5FA' }); text('Nakes', X + 120, 345, { size: 13, align: 'center', color: '#60A5FA' });
              person(X + 440, 296, 1.1, { color: '#94A3B8' }); text('Pasien berkunjung', X + 440, 345, { size: 13, align: 'center', color: C.sub });
              const f = (tt * 0.4) % 1; arrow(X + 170, 270, X + 170 + 220 * f, 270, { color: '#60A5FA', lw: 3 });
              pill('"Mau sekalian tes HIV?"', X + 282, 196, { align: 'center', size: 14, fill: '#0F172A', stroke: '#60A5FA' });
            } else {
              const f = (tt * 0.25) % 1; person(X + 100 + 260 * f, 296, 1.1, { color: '#94A3B8' });
              rr(X + 420, 210, 120, 130, 6); ctx.fillStyle = '#334155'; ctx.fill(); text('Layanan', X + 480, 250, { size: 13, align: 'center', weight: 700 }); text('tes HIV', X + 480, 270, { size: 13, align: 'center', weight: 700 });
              text('klien aktif datang', X + 230, 345, { size: 13, align: 'center', color: C.sub });
            }
          });
          alpha(k === 1 ? seg(kp, 0, 0.2) : 0, () => {
            [['Pasien bergejala', 'Bagian tanggung jawab manajemen klinis'], ['Pasien tanpa gejala', 'Temukan infeksi HIV yang belum terdeteksi']].forEach((r, i) => { panel(70 + i * 585, 376, 565, 70, { fill: HOT, stroke: C.maroon2 }); text(r[0], 94 + i * 585, 404, { size: 16, weight: 700, color: C.rose }); text(r[1], 94 + i * 585, 430, { size: 15 }); });
            pill('Sukarela, tanpa kewajiban atau paksaan', 640, 460, { align: 'center', size: 15, fill: C.maroon });
          });
          if (k === 0) text('Tujuan: membantu pengambilan keputusan klinis', 640, 420, { size: 17, color: C.sub, align: 'center' });
        }
        if (k >= 2 && k <= 4) {
          const on = k === 2 ? [0, 1] : k === 3 ? [1] : [2];
          ['Consent', 'Counselling', 'Confidentiality'].forEach((c, i) => {
            const X = 250 + i * 390, a = on.includes(i);
            circle(X, 170, 52, a ? C.maroon : C.panel, a ? C.rose : C.border, 2);
            text('C', X, 182, { size: 34, weight: 800, align: 'center', color: a ? C.text : C.dim });
            text(c, X, 244, { size: 16, weight: 700, align: 'center', color: a ? C.rose : C.dim });
          });
          if (k === 2) {
            panel(70, 266, 560, 236, { fill: HOT, stroke: C.maroon2 }); text('Consent (persetujuan)', 90, 298, { size: 17, weight: 700, color: C.rose });
            bullets(['Pre-test counselling dulu: info layanan konseling dan alasan tes', 'Persetujuan diberikan secara pribadi', 'Cukup secara lisan (verbal)'], 90, 316, 520, { size: 15 });
            panel(660, 266, 560, 236, { fill: C.panel, stroke: C.ok }); text('Counselling: hasil NEGATIF', 680, 298, { size: 17, weight: 700, color: C.ok });
            bullets(['Dilakukan setelah tes', 'Jelaskan window period (masa jendela)'], 680, 316, 520, { size: 15 });
            const f = seg(kp, 0.3, 0.9); line(700, 440, 1180, 440, C.border, 3); rr(700, 432, 480 * 0.35, 16, 6); ctx.fillStyle = rgba('#FBBF24', 0.4); ctx.fill();
            circle(700 + 480 * f, 440, 8, C.rose); text('infeksi', 700, 470, { size: 12, color: C.sub }); text('masa jendela: tes bisa negatif palsu', 760, 424, { size: 12, color: C.warn });
          }
          if (k === 3) {
            panel(70, 266, 400, 236, { fill: C.panel, stroke: C.ok }); text('Hasil NEGATIF', 90, 298, { size: 17, weight: 700, color: C.ok });
            bullets(['Info window period', 'Tes ulang bila ada paparan baru', 'Jelaskan cara pencegahan HIV'], 90, 316, 360, { size: 15 });
            panel(490, 266, 730, 236, { fill: HOT, stroke: C.maroon2 }); text('Hasil POSITIF', 510, 298, { size: 17, weight: 700, color: C.rose });
            const L = ['Dukungan psikososial', 'Info pencegahan penularan', 'Tawarkan tes untuk pasangan dan anak', 'Bahas pengungkapan status HIV', 'Nilai risiko kekerasan atau bunuh diri', 'Atur kunjungan tindak lanjut'];
            L.forEach((l, i) => alpha(seg(kp, i * 0.1, i * 0.1 + 0.15), () => text('✓ ' + l, 510 + (i % 2) * 350, 340 + Math.floor(i / 2) * 50, { size: 15 })));
          }
          if (k === 4) {
            panel(70, 266, 1150, 236, { fill: HOT, stroke: C.maroon2 });
            // lemari arsip terkunci
            rr(110, 300, 140, 170, 8); ctx.fillStyle = '#334155'; ctx.fill(); line(110, 385, 250, 385, '#1E293B', 3);
            rr(160, 330, 40, 10, 3); ctx.fillStyle = '#94A3B8'; ctx.fill(); rr(160, 415, 40, 10, 3); ctx.fill();
            const lk = seg(kp, 0.1, 0.3); circle(180, 380, 16, C.warn); rr(168, 380, 24, 20, 3); ctx.fillStyle = C.warn; ctx.fill(); alpha(1 - lk, () => text('?', 180, 386, { size: 14, align: 'center', color: '#0F172A', weight: 800 }));
            text('Rekam medis + hasil tes HIV', 180, 490, { size: 12, color: C.sub, align: 'center' });
            bullets(['Penyedia layanan bertanggung jawab menjaga kerahasiaan hasil tes HIV', 'Rekam medis hanya untuk tenaga kesehatan yang terlibat langsung dalam perawatan berkelanjutan pasien (lisan maupun tertulis)', 'Konseling pascates dan obrolan soal status HIV: jauh dari pasien lain dan staf yang tidak terlibat'], 300, 300, 890, { size: 16, lh: 22, gap: 14 });
          }
        }
        if (k === 5) {
          panel(70, 120, 560, 380, { fill: C.panel, stroke: C.warn });
          text('Rujukan minimal', 94, 156, { size: 20, weight: 800, color: C.warn });
          rr(120, 190, 220, 270, 8); ctx.fillStyle = '#E2E8F0'; ctx.fill();
          ['Siapa dihubungi', 'Di mana', 'Kapan', 'Cara menghubungi'].forEach((l, i) => text('• ' + l, 136, 226 + i * 34, { size: 15, color: '#1E293B', weight: 600 }));
          wrap('Pasien diberi informasi, lalu mengurus sendiri.', 360, 260, 240, { size: 15, lh: 21, color: C.sub });
          panel(660, 120, 560, 380, { fill: HOT, stroke: C.ok });
          text('Rujukan terbaik', 684, 156, { size: 20, weight: 800, color: C.ok });
          person(740, 330, 1.1, { color: '#60A5FA' }); person(860, 330, 1.1, { color: '#94A3B8' });
          const ring = (tt * 2) % 1; alpha(1 - ring, () => circle(760, 250, 10 + ring * 22, null, C.ok, 2));
          rr(750, 244, 16, 26, 4); ctx.fillStyle = C.ok; ctx.fill();
          const steps = ['Menelepon layanan rujukan di depan pasien', 'Membuat janji temu', 'Mencatat kontak di berkas pasien'];
          steps.forEach((s, i) => alpha(seg(kp, 0.15 + i * 0.2, 0.3 + i * 0.2), () => { text('✓ ' + s, 684, 400 + i * 30, { size: 15 }); }));
          text('Nakes', 740, 356, { size: 12, color: '#60A5FA', align: 'center' }); text('Pasien', 860, 356, { size: 12, color: C.sub, align: 'center' });
        }
      }
    },
    /* 7 */
    {
      title: 'Manajemen bedah mulut pada pasien HIV', dur: 22,
      caps: [
        'Pasien HIV boleh menjalani semua jenis perawatan gigi, termasuk bedah mulut. Sebelum: nilai status imun dan sistemik; darah lengkap, trombosit, neutrofil bila perlu; konsul dokter bila tak terkontrol, belum terdiagnosis, atau ragu.',
        'Persiapan: scaling sebelum operasi untuk mencegah komplikasi pascaoperasi, kumur antimikroba, jamur mulut diatasi dulu. Pastikan tidak ada infeksi paru; kalau ada, tunda sampai sembuh.',
        'Saat tindakan: kontrol infeksi standar, isolasi (rubber dam), suction bersih, teknik atraumatik (tidak melukai jaringan berlebihan), hemostasis lokal baik. Antibiotik profilaksis tidak rutin, hanya bila CD4+ < 200 atau neutrofil < 500 sel/µL.',
        'Sesudah: penyembuhan bisa lambat, pantau infeksi dan perdarahan. Risiko alveolar osteitis (dry socket) dan infeksi lokal tidak lebih tinggi. Infeksi pascaoperasi: antibiotik biasa, cek interaksi ARV. Aspirin/NSAID memperparah perdarahan bila trombositopenia.',
        'Pada imunosupresi berat, tanda infeksi (radang, nanah) bisa samar. Kontrol: stadium 1 rutin berkala; stadium 2–3 lebih sering, kadang perlu profilaksis tambahan dan setting mirip rumah sakit. Pantau lesi mulut: tanda progresi atau gagal ART.'
      ],
      ask: 'Tindakan apa dilakukan sebelum operasi untuk mencegah komplikasi pascaoperasi?',
      draw(G, p) {
        const k = kOf(p, 5), kp = kpOf(p, 5), tt = performance.now() / 1000;
        const N = ['Sebelum', 'Persiapan', 'Saat', 'Sesudah', 'Kontrol'];
        line(600, 132, 1180, 132, C.border, 3);
        N.forEach((n, i) => { const x = 600 + i * 145; circle(x, 132, 11, i < k ? C.maroon : i === k ? C.maroon2 : C.panel, i <= k ? C.rose : C.border, 2); text(n, x, 162, { size: 13, weight: 700, align: 'center', color: i === k ? C.rose : C.sub }); });
        // tooth + gum
        panel(70, 120, 480, 380, { fill: C.panel });
        const lift = k === 2 ? seg(kp, 0.2, 0.8) * 140 : 0;
        const gone = k >= 3;
        rr(110, 340, 400, 140, 20); ctx.fillStyle = '#E58A9A'; ctx.fill();
        if (!gone) {
          if (lift > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(310, 360, 46, 70, 0, 0, Math.PI * 2); ctx.fillStyle = '#7F1D1D'; ctx.fill(); ctx.restore(); }
          tooth(310, 340 - lift, 90, 170, {});
          if (k === 2) { line(250, 300 - lift, 280, 270 - lift, '#94A3B8', 6); line(370, 300 - lift, 340, 270 - lift, '#94A3B8', 6); text('tang', 230, 290 - lift, { size: 12, color: C.sub, align: 'right' }); }
          if (k === 1) for (let i = 0; i < 8; i++) alpha(1 - seg(kp, 0.2 + i * 0.05, 0.4 + i * 0.05), () => circle(270 + i * 11, 336 + Math.sin(i) * 3, 5, '#CA8A04'));
          if (k === 1) text('kalkulus dibersihkan', 310, 230, { size: 13, color: C.warn, align: 'center' });
        } else {
          const heal = k === 3 ? seg(kp, 0.1, 0.9) * 0.5 : 0.5 + 0.2 * seg(kp, 0, 1);
          ellipse(310, 380, 44, 60, 0, mix('#7F1D1D', '#E58A9A', heal));
          text(k === 3 ? 'soket menyembuh (bisa lambat)' : 'tanda infeksi bisa samar', 310, 300, { size: 14, color: k === 3 ? C.warn : C.bad, align: 'center', weight: 700 });
          if (k === 4) alpha(0.2 + 0.15 * Math.sin(tt * 2), () => circle(310, 380, 80, rgba('#F87171', 0.4)));
        }
        if (k === 0) ['Darah lengkap', 'Trombosit', 'Neutrofil', 'Konsul dokter'].forEach((l, i) => alpha(seg(kp, i * 0.15, i * 0.15 + 0.2), () => pill(l, 90 + (i % 2) * 220, 150 + Math.floor(i / 2) * 44, { size: 14, fill: '#1E293B', stroke: '#60A5FA' })));
        const B = [
          ['Sebelum tindakan', ['Nilai status imun, kesehatan sistemik, risiko komplikasi', 'Darah lengkap, trombosit, neutrofil absolut bila perlu', 'Konsul dokter bila tidak terkontrol, belum terdiagnosis, ragu, atau imunosupresi/kelainan darah', 'Cek status kardiovaskular: beberapa ART menaikkan risiko penyakit jantung']],
          ['Persiapan', ['Scaling sebelum operasi → cegah komplikasi pascaoperasi', 'Kumur antimikroba', 'Jamur mulut diatasi dulu', 'Infeksi paru? Tunda sampai teratasi']],
          ['Saat tindakan', ['Protokol kontrol infeksi standar', 'Isolasi: rubber dam', 'Suction bersih, teknik atraumatik', 'Hemostasis lokal baik', 'Antibiotik profilaksis tidak rutin; perlu bila CD4+ < 200 atau neutrofil < 500 sel/µL']],
          ['Sesudah tindakan', ['Pantau infeksi, perdarahan, penyembuhan lambat', 'Risiko dry socket dan infeksi lokal tidak lebih tinggi', 'Infeksi pascaoperasi: antibiotik biasa, cek interaksi ARV', 'Aspirin/NSAID: hindari saat trombositopenia', 'Instruksi pasca tindakan dan kontrol']],
          ['Kontrol berkala', ['Imunosupresi berat: radang dan nanah bisa tidak tampak', 'Stadium 1: kontrol rutin berkala', 'Stadium 2–3: lebih sering, mungkin profilaksis tambahan, setting mirip RS', 'Lesi mulut = penanda progresi penyakit atau gagal ART']]
        ][k];
        panel(580, 190, 640, 310, { fill: HOT, stroke: C.maroon2 });
        text(B[0], 604, 224, { size: 19, weight: 800, color: C.rose });
        let y = 244;
        B[1].forEach((l, i) => { const a = seg(kp, i * 0.1, i * 0.1 + 0.15); alpha(a, () => wrap('• ' + l, 604, y, 590, { size: 16, lh: 21 })); y += wrapLines('• ' + l, 590, 16).length * 21 + 10; });
      }
    },
    /* 8 */
    {
      title: 'Coba sendiri: langkah kegawatdaruratan yang benar', dur: 6, interactive: true,
      caps: 'Pilih langkah yang tepat untuk tiap situasi. Kotak kiri menyala sesuai prinsip pencegahan yang dipakai. Menurut tabel manajemen dental, HIV sendiri tidak menimbulkan masalah khusus di kegawatdaruratan; kuncinya pencegahan.',
      ask: 'Apa saja yang dinilai sebelum memulai PEP?',
      init(S) { S.ei = 0; S.ep = null; S.es = S.es || {}; },
      draw(G, p, t, S) {
        const e = EMG[S.ei];
        text('Prinsip pencegahan', 70, 124, { size: 15, weight: 700, color: C.rose });
        PREV.forEach((r, i) => {
          const on = S.ep != null && e[4].includes(i), Y = 136 + i * 62;
          panel(70, Y, 400, 56, { fill: on ? HOT : C.panel, stroke: on ? C.maroon2 : C.border, shadow: false });
          circle(92, Y + 28, 11, on ? C.maroon2 : '#334155'); text(String(i + 1), 92, Y + 33, { size: 12, weight: 800, align: 'center' });
          text(r[0], 112, Y + 22, { size: 14, weight: 700, color: on ? C.rose : C.text });
          wrap(r[1], 112, Y + 30, 350, { size: 12, lh: 15, color: C.sub });
        });
        panel(500, 112, 720, 92, { fill: C.panel, stroke: C.maroon2 });
        text('Situasi ' + (S.ei + 1) + ' / ' + EMG.length, 520, 138, { size: 13, weight: 700, color: C.rose });
        wrap(e[0], 520, 150, 680, { size: 18, lh: 24, weight: 600 });
        e[2].forEach((o, i) => {
          const right = i === e[1], chosen = S.ep === i;
          const fill = S.ep == null ? null : right ? rgba('#34D399', 0.25) : chosen ? rgba('#F87171', 0.3) : null;
          if (ui.button('e' + i, 500 + (i % 2) * 365, 216 + Math.floor(i / 2) * 66, 355, 58, o, { size: 14, fill, stroke: S.ep != null && right ? C.ok : null }) && S.ep == null) { S.ep = i; S.es[S.ei] = right; }
        });
        if (S.ep != null) {
          const ok = S.ep === e[1];
          panel(500, 356, 720, 146, { fill: ok ? '#052E1A' : '#3B0D0D', stroke: ok ? C.ok : C.bad });
          text(ok ? 'Tepat!' : 'Belum tepat. Lihat jawaban yang hijau.', 520, 386, { size: 17, weight: 800, color: ok ? C.ok : C.bad });
          wrap(e[3], 520, 400, 520, { size: 15, lh: 20 });
          if (ui.button('enx', 1066, 450, 140, 40, S.ei < EMG.length - 1 ? 'Situasi berikutnya' : 'Ulangi dari awal', { size: 13, fill: C.maroon })) { S.ei = (S.ei + 1) % EMG.length; S.ep = null; if (S.ei === 0) S.es = {}; }
        } else {
          panel(500, 356, 720, 146, { fill: 'rgba(30,41,59,0.5)', shadow: false });
          wrap('Pilih salah satu jawaban. PrEP (ARV sebelum paparan) sudah dibahas di modul SK11-C.', 520, 420, 680, { size: 15, color: C.dim });
        }
        EMG.forEach((_, i) => { const v = S.es[i]; circle(1100 + i * 18 - 40, 130, 6, v == null ? C.panel : v ? C.ok : C.bad, i === S.ei ? C.rose : C.border, 1.5); });
      }
    }
  ],
  quiz: [
    { q: 'Urutan rencana perawatan gigi bertahap pada pasien HIV adalah…', o: ['Infeksi akut → kebersihan mulut → periodontal → restorasi/elektif', 'Restorasi → periodontal → infeksi akut → kebersihan mulut', 'Prosedur elektif dulu supaya pasien senang', 'Periodontal → restorasi → infeksi akut', 'Semua dikerjakan sekaligus di kunjungan pertama'], a: 0,
      ex: ['Benar: infeksi akut ditangani dulu, lalu kebersihan mulut, periodontal, baru restorasi atau elektif.', 'Terbalik: restorasi justru tahap terakhir setelah infeksi dan jaringan periodontal beres.', 'Elektif ditaruh paling akhir, setelah infeksi akut dan kebersihan mulut.', 'Infeksi akut harus didahulukan, bukan di akhir.', 'Rencananya bertahap, bukan sekaligus.'] },
    { q: 'Tiga komponen utama penatalaksanaan HIV adalah…', o: ['ART, profilaksis infeksi oportunistik, tatalaksana komplikasi', 'Antibiotik rutin, steroid, vitamin', 'Operasi, radioterapi, kemoterapi', 'PrEP, PEP, vaksin hepatitis B', 'Isolasi pasien, puasa, istirahat'], a: 0,
      ex: ['Benar: ART sebagai inti, profilaksis IO (PCP, TB, toksoplasmosis), dan tatalaksana komplikasi.', 'Antibiotik tidak rutin pada HIV; ini bukan komponen utama.', 'Ini terapi kanker, bukan komponen tatalaksana HIV.', 'PrEP dan PEP untuk pencegahan pada orang yang belum terinfeksi.', 'Isolasi pasien HIV tidak perlu; tidak ada di materi.'] },
    { q: 'Menurut materi, ART SANGAT direkomendasikan bila…', o: ['CD4+ < 200/µL atau sudah AIDS', 'CD4+ > 800/µL tanpa gejala', 'Viral load tidak terdeteksi', 'Pasien baru selesai scaling', 'Hanya bila ada sarkoma Kaposi'], a: 0,
      ex: ['Benar: CD4+ < 200/µL atau sudah menderita AIDS = sangat direkomendasikan.', 'CD4 tinggi, stabil, tanpa gejala umumnya cukup dipantau.', 'Viral load tak terdeteksi justru target ART, bukan pemicu mulai.', 'Scaling tidak ada hubungannya dengan indikasi ART.', 'Terlalu sempit; patokannya CD4+ < 200 atau AIDS apa pun penyebabnya.'] },
    { q: 'Pada pasien yang minum zidovudin, obat yang perlu diwaspadai adalah…', o: ['Flukonazol dan gansiklovir', 'Parasetamol saja', 'Midazolam dan klaritromisin', 'Tidak ada sama sekali', 'Ketokonazol dan buprenorfin'], a: 0,
      ex: ['Benar: tabel NRTI mencantumkan flukonazol dan gansiklovir untuk zidovudin.', 'Parasetamol tercantum untuk atazanavir (PI), bukan zidovudin.', 'Midazolam dan klaritromisin khas untuk PI dan sebagian NNRTI.', 'Ada: flukonazol dan gansiklovir.', 'Buprenorfin dan ketokonazol tercantum untuk efavirenz (NNRTI).'] },
    { q: 'Kombinasi PEP yang direkomendasikan setelah tertusuk jarum adalah…', o: ['Tenofovir + emtrisitabin atau zidovudin + lamivudin, 4 minggu', 'Amoksisilin 5 hari', 'Flukonazol 2 minggu', 'Cabotegravir suntik tiap 2 bulan', 'Cukup 1 tablet sekali minum'], a: 0,
      ex: ['Benar: dua pilihan kombinasi itu, diteruskan 4 minggu dengan konsultasi dan pemantauan.', 'Antibiotik tidak mencegah HIV.', 'Flukonazol adalah antijamur, bukan ARV.', 'Cabotegravir suntik adalah salah satu jenis PrEP, bukan PEP.', 'PEP diminum 4 minggu (28 hari), bukan sekali.'] },
    { q: 'Penolakan perawatan atau rujukan pasien HIV dapat diterima bila…', o: ['Ada keterbatasan kompetensi atau fasilitas, disepakati pasien', 'Pasien diketahui HIV positif', 'Pasien menolak tes HIV', 'Pasien AIDS datang dalam kondisi darurat', 'Dokter gigi takut tertular'], a: 0,
      ex: ['Benar: alasan sah hanya keterbatasan kompetensi/fasilitas; rujukan disepakati dan disetujui pasien.', 'Status HIV saja bukan alasan menolak atau merujuk.', 'Pasien berhak menolak tes; perawatan tetap dengan standard precautions.', 'Pasien AIDS yang darurat tidak boleh ditolak.', 'Tidak ada alasan medis atau ilmiah untuk menolak karena alasan pribadi.'] },
    { q: 'Prinsip "Three C" pada PITC dan VCT adalah…', o: ['Consent, Counselling, Confidentiality', 'CD4, Clearance, Culture', 'Cuci, Cabut, Cek', 'Care, Cure, Control', 'Contact, Consult, Close'], a: 0,
      ex: ['Benar: persetujuan, konseling, dan kerahasiaan.', 'Ini istilah lab, bukan prinsip tes HIV.', 'Bukan prinsip tes dan konseling HIV.', 'Bukan istilah di materi; HIV juga tidak bisa disembuhkan (cure).', 'Bukan prinsip Three C.'] },
    { q: 'Rujukan "terbaik" pada konsep rujukan berarti…', o: ['Nakes menghubungi layanan rujukan di depan pasien, membuat janji, mencatat kontak', 'Pasien diberi brosur lalu mengurus sendiri', 'Pasien disuruh cari layanan di internet', 'Hasil tes dikirim ke keluarga pasien', 'Pasien dirujuk tanpa persetujuan'], a: 0,
      ex: ['Benar: itu rujukan terbaik; yang minimal hanya memberi info siapa, di mana, kapan, caranya.', 'Itu lebih mirip rujukan minimal.', 'Tidak sesuai; nakes yang aktif menghubungkan.', 'Melanggar kerahasiaan (confidentiality).', 'Rujukan harus disetujui pasien.'] },
    { q: 'Sebelum operasi pada pasien HIV, tindakan untuk mencegah komplikasi pascaoperasi adalah…', o: ['Scaling', 'Menghentikan ARV', 'Antibiotik rutin untuk semua pasien HIV', 'Memberi aspirin', 'Menunda semua bedah selamanya'], a: 0,
      ex: ['Benar: scaling sebelum operasi mencegah komplikasi pascaoperasi.', 'ARV tidak boleh dihentikan oleh dokter gigi.', 'Antibiotik profilaksis tidak rutin; hanya bila neutropenia berat atau indikasi lain.', 'Aspirin memperparah perdarahan bila trombositopenia.', 'Pasien HIV boleh menjalani semua perawatan termasuk bedah mulut.'] },
    { q: 'Yang dinilai sebelum memulai PEP adalah…', o: ['Status HIV terpapar, jenis cairan, jalur dan keparahan paparan, status sumber, riwayat dan obat', 'Golongan darah saja', 'Jumlah gigi yang dicabut', 'Tidak perlu apa-apa, langsung minum', 'Menunggu sumber bergejala dulu'], a: 0,
      ex: ['Benar: itu semua dinilai sebelum PEP dimulai.', 'Golongan darah tidak menentukan PEP.', 'Tidak relevan dengan PEP.', 'Penilaian tetap perlu, tapi cepat karena PEP ideal ≤ 24 jam.', 'Menunggu membuang waktu; PEP maksimal 72 jam.'] }
  ]
});
