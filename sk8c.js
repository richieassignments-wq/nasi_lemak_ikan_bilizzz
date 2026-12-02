const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, person, mouth } = G;

function virus(x, y, r, hc, nc, o) {
  o = o || {}; const t = performance.now() / 1000;
  alpha(o.alpha == null ? 1 : o.alpha, () => {
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2 + (o.spin ? t * 0.3 : 0); const isH = i % 2 === 0;
      const x1 = x + Math.cos(a) * r, y1 = y + Math.sin(a) * r, x2 = x + Math.cos(a) * (r + r * 0.32), y2 = y + Math.sin(a) * (r + r * 0.32);
      line(x1, y1, x2, y2, isH ? hc : nc, 3);
      if (isH) circle(x2, y2, r * 0.09, hc); else { ctx.save(); ctx.translate(x2, y2); ctx.rotate(a); ctx.fillStyle = nc; ctx.fillRect(-r * 0.07, -r * 0.07, r * 0.14, r * 0.14); ctx.restore(); }
    }
    circle(x, y, r, '#1E293B', '#94A3B8', 2);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ellipse(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.16, r * 0.07, a, o.seg && o.seg[i] ? o.seg[i] : '#F59E0B'); }
  });
}

defineModule({
  code: 'SK8-C', sk: 8, skName: 'Penyakit pernapasan',
  title: 'Influenza: kenapa vaksinnya diulang tiap tahun?',
  scenes: [
    {
      title: 'Anatomi virus influenza', dur: 11,
      caps: [
        'Virus influenza punya dua jenis "duri" di permukaannya: H (hemaglutinin) untuk menempel ke sel, dan N (neuraminidase) untuk melepaskan virus baru dari sel.',
        'Di dalamnya ada genom yang terbagi menjadi beberapa segmen RNA (8 segmen). Ini penting untuk memahami shift nanti.',
        'Tipe A punya banyak subtipe H dan N (misal H1N1, H3N2), menginfeksi hewan dan manusia, menyebabkan wabah musiman dan pandemi. B hanya manusia, musiman. C ringan dan jarang. D terutama ternak.'
      ],
      ask: 'Apa fungsi hemaglutinin (H) dan neuraminidase (N)?',
      draw(G, p) {
        virus(330, 320, 120, '#38BDF8', '#F472B6', { spin: true });
        alpha(seg(p, 0.05, 0.2), () => { arrow(500, 190, 440, 230, { color: '#38BDF8' }); text('H: menempel ke sel', 506, 186, { size: 16, weight: 700, color: '#38BDF8' }); arrow(500, 460, 440, 420, { color: '#F472B6' }); text('N: melepas virus baru', 506, 470, { size: 16, weight: 700, color: '#F472B6' }); });
        alpha(seg(p, 0.35, 0.5), () => { text('8 segmen RNA', 330, 500, { size: 14, weight: 700, align: 'center', color: C.warn }); });
        const T = [['A', 'Banyak subtipe H & N; hewan + manusia; musiman dan pandemi'], ['B', 'Hanya manusia; musiman'], ['C', 'Ringan; jarang'], ['D', 'Terutama hewan ternak']];
        T.forEach((x, i) => { const a = seg(p, 0.66 + i * 0.06, 0.76 + i * 0.06); alpha(a, () => { panel(800, 150 + i * 86, 420, 74, { fill: i === 0 ? '#2A1A24' : C.panel, stroke: i === 0 ? C.maroon2 : C.border }); text(x[0], 826, 198 + i * 86, { size: 30, weight: 800, color: C.rose }); wrap(x[1], 866, 166 + i * 86, 340, { size: 14, lh: 19 }); }); });
      }
    },
    {
      title: 'Antigenic drift: berubah sedikit demi sedikit', dur: 13,
      caps: [
        'Saat virus memperbanyak diri, terjadi mutasi kecil pada gen H dan N. Bentuk durinya berubah sedikit.',
        'Antibodi dari infeksi atau vaksin tahun lalu jadi kurang pas menempel. Virus bisa lolos dan menyebabkan wabah musiman.',
        'Inilah alasan vaksin influenza diberikan setiap tahun: komposisinya disesuaikan dengan strain yang beredar.'
      ],
      ask: 'Mengapa vaksin influenza perlu diulang tiap tahun?',
      draw(G, p) {
        const yrs = 4; const k = seg(p, 0.05, 0.7);
        for (let i = 0; i < yrs; i++) { const c = mix('#38BDF8', '#A78BFA', i / (yrs - 1)); const a = seg(k, i / yrs, (i + 0.5) / yrs); virus(170 + i * 250, 260, 60, c, '#F472B6', { alpha: Math.max(0.15, a) }); text('Tahun ' + (i + 1), 170 + i * 250, 370, { size: 14, align: 'center', color: C.sub, alpha: Math.max(0.15, a) }); if (i < yrs - 1) arrow(250 + i * 250, 260, 330 + i * 250, 260, { p: seg(k, (i + 0.4) / yrs, (i + 0.9) / yrs), color: C.dim }); }
        const ab = seg(p, 0.45, 0.8);
        alpha(ab, () => {
          // antibody Y shape fitting poorly
          ctx.save(); ctx.translate(920, 450); ctx.strokeStyle = C.ok; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(0, 0); ctx.lineTo(-20, -26); ctx.moveTo(0, 0); ctx.lineTo(20, -26); ctx.stroke(); ctx.restore();
          text('antibodi tahun 1 kurang pas', 920, 510, { size: 14, align: 'center', color: C.ok });
          ctx.save(); ctx.translate(170, 450); ctx.strokeStyle = C.ok; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(0, 0); ctx.lineTo(-20, -26); ctx.moveTo(0, 0); ctx.lineTo(20, -26); ctx.stroke(); ctx.restore();
          text('pas sempurna', 170, 510, { size: 14, align: 'center', color: C.ok });
        });
        alpha(seg(p, 0.8, 0.95), () => pill('→ vaksin tahunan', 1230, 150, { align: 'right', size: 15 }));
      }
    },
    {
      title: 'Antigenic shift: tukar segmen, lahir subtipe baru', dur: 15,
      caps: [
        'Shift hanya terjadi pada influenza A karena tipe A menginfeksi hewan dan manusia.',
        'Bila satu sel (misalnya pada babi) terinfeksi dua virus sekaligus, misalnya virus unggas dan virus manusia, segmen RNA mereka bisa tercampur (reassortment).',
        'Lahir virus dengan kombinasi H/N yang benar-benar baru. Hampir tidak ada orang yang punya kekebalan, sehingga bisa menjadi pandemi.'
      ],
      ask: 'Apa beda antigenic drift dan shift dari segi dampaknya?',
      draw(G, p) {
        const segB = Array(8).fill('#22C55E'), segH = Array(8).fill('#F59E0B');
        const m = seg(p, 0.3, 0.6);
        const v1x = lerp(200, 560, m), v2x = lerp(1080, 720, m);
        virus(v1x, 230, 55, '#22C55E', '#22C55E', { seg: segB, alpha: 1 - seg(p, 0.6, 0.7) }); text('virus unggas', 200, 320, { size: 14, align: 'center', color: '#22C55E', alpha: 1 - m });
        virus(v2x, 230, 55, '#38BDF8', '#F472B6', { seg: segH, alpha: 1 - seg(p, 0.6, 0.7) }); text('virus manusia', 1080, 320, { size: 14, align: 'center', color: '#38BDF8', alpha: 1 - m });
        alpha(seg(p, 0.25, 0.4), () => { ellipse(640, 300, 170, 110, 0, rgba('#F9A8D4', 0.08), '#F9A8D4', 2); text('sel inang (mis. babi)', 640, 430, { size: 14, align: 'center', color: '#F9A8D4' }); });
        const nb = seg(p, 0.65, 0.85);
        const mixSeg = [0, 1, 2, 3, 4, 5, 6, 7].map(i => i % 3 === 0 ? '#22C55E' : '#F59E0B');
        virus(640, lerp(300, 300, nb), 60 * nb + 0.1, '#22C55E', '#F472B6', { seg: mixSeg, alpha: nb, spin: true });
        alpha(nb, () => text('subtipe baru (H unggas + N manusia)', 640, 480, { size: 16, weight: 700, align: 'center', color: C.rose }));
        alpha(seg(p, 0.85, 1), () => { panel(880, 360, 340, 120, { fill: '#2A1A24', stroke: C.maroon2 }); wrap('Tidak ada yang kebal → berpotensi pandemi.', 900, 380, 300, { size: 17, lh: 23, weight: 700, color: C.rose }); });
      }
    },
    {
      title: 'Coba sendiri: drift atau shift?', dur: 4, interactive: true,
      caps: 'Pilih peristiwa di kiri. Lihat jenis perubahan, seberapa banyak orang yang masih kebal, dan dampaknya.',
      init(S) { S.m = 'd'; },
      draw(G, p, t, S) {
        if (ui.button('d', 70, 150, 300, 50, 'Mutasi kecil H/N tiap musim', { active: S.m === 'd', size: 13 })) S.m = 'd';
        if (ui.button('s', 70, 214, 300, 50, 'Dua virus A bertukar segmen', { active: S.m === 's', size: 13 })) S.m = 's';
        const imm = S.m === 'd' ? 0.6 : 0.03;
        const now = performance.now() / 1000;
        for (let i = 0; i < 60; i++) { const x = 460 + (i % 12) * 60, y = 170 + Math.floor(i / 12) * 66; const kebal = (i * 37 % 60) / 60 < imm; person(x, y + 10, 0.55, { color: kebal ? C.ok : C.bad }); }
        text('Hijau = masih kebal · merah = rentan', 460, 500, { size: 14, color: C.sub });
        panel(70, 290, 340, 210, { fill: C.panel, stroke: S.m === 'd' ? C.warn : C.bad });
        text(S.m === 'd' ? 'Antigenic DRIFT' : 'Antigenic SHIFT', 90, 326, { size: 20, weight: 800, color: S.m === 'd' ? C.warn : C.bad });
        wrap(S.m === 'd' ? 'Tipe A dan B. Perubahan kecil, sebagian orang masih kebal. Dampak: wabah musiman. Solusi: vaksin tahunan.' : 'Hanya tipe A. Kombinasi H/N baru. Hampir semua rentan. Dampak: pandemi.', 90, 344, 300, { size: 15, lh: 21 });
      }
    },
    {
      title: 'Penularan dan perjalanan penyakit', dur: 14,
      caps: [
        'Penularan lewat droplet dan aerosol saat batuk, bersin, bicara, juga kontak permukaan lalu menyentuh mata, hidung, mulut.',
        'Inkubasi 1–4 hari (rata-rata ±2 hari). Menular mulai ±1 hari sebelum gejala sampai ±5–7 hari sesudahnya. Anak dan imunitas rendah menular lebih lama.',
        'Gejala mendadak: demam tinggi, menggigil, mialgia, sakit kepala, lemas, batuk kering, nyeri tenggorok. Oral: eritema palatum lunak, petekie, xerostomia.',
        'Komplikasi: pneumonia virus atau bakteri sekunder, eksaserbasi asma dan obstruksi pulmonary disease (PPOK), miokarditis, ensefalitis (jarang), sindrom Reye pada anak yang diberi aspirin.'
      ],
      ask: 'Kapan pasien influenza mulai dan berhenti menular?',
      draw(G, p) {
        const x0 = 100, w = 1080, y = 250; const day = d => x0 + (d + 3) / 13 * w;
        line(x0, y, x0 + w, y, C.sub, 2);
        for (let d = -3; d <= 10; d++) { line(day(d), y - 5, day(d), y + 5, C.sub, 1.5); text(d === 0 ? 'paparan' : String(d), day(d), y + 24, { size: 12, align: 'center', color: C.dim }); }
        const a1 = seg(p, 0.25, 0.4), a2 = seg(p, 0.3, 0.45);
        alpha(a1, () => { rr(day(0), y - 50, day(2) - day(0), 26, 6); ctx.fillStyle = rgba(C.sub, 0.4); ctx.fill(); text('inkubasi ±2 hari (1–4)', day(1), y - 58, { size: 13, align: 'center', color: C.sub }); });
        alpha(a2, () => { rr(day(1), y - 98, day(9) - day(1), 26, 6); ctx.fillStyle = rgba(C.bad, 0.4); ctx.fill(); text('menular: ±1 hari sebelum gejala → ±5–7 hari sesudahnya', day(5), y - 106, { size: 13, align: 'center', color: C.bad }); rr(day(2), y + 34, day(8) - day(2), 26, 6); ctx.fillStyle = rgba(C.warn, 0.4); ctx.fill(); text('bergejala', day(5), y + 52, { size: 13, align: 'center', color: '#1E293B', weight: 700 }); });
        const P = mouth(250, 400, 0.6, {});
        alpha(seg(p, 0.5, 0.65), () => { ellipse(P.palate[0], P.palate[1] + 10, 50, 14, 0, rgba('#DC2626', 0.5)); for (let i = 0; i < 6; i++) circle(P.palate[0] - 30 + i * 12, P.palate[1] + 6 + (i % 2) * 6, 2.5, '#7F1D1D'); text('eritema palatum lunak, petekie', 250, 500, { size: 13, align: 'center', color: C.rose }); });
        const comp = ['Pneumonia virus / bakteri sekunder', 'Eksaserbasi asma dan obstruksi pulmonary disease (PPOK)', 'Miokarditis; ensefalitis (jarang)', 'Sindrom Reye: anak + aspirin'];
        comp.forEach((c, i) => alpha(seg(p, 0.75 + i * 0.05, 0.85 + i * 0.05), () => { panel(480, 322 + i * 46, 740, 38, { fill: i === 3 ? '#2A1A24' : C.panel, stroke: i === 3 ? C.maroon2 : C.border, r: 8, shadow: false }); text(c, 500, 347 + i * 46, { size: 15 }); }));
      }
    },
    {
      title: 'Diagnosis, terapi, dan praktik gigi', dur: 12,
      caps: [
        'Diagnosis klinis; bisa dikonfirmasi tes antigen cepat atau RT-PCR.',
        'Oseltamivir (inhibitor neuraminidase) dimulai < 48 jam, diprioritaskan untuk rawat inap, kasus berat, dan risiko tinggi. Suportif: istirahat, cairan, parasetamol.',
        'Pencegahan: vaksin tahunan, cuci tangan, etika batuk, masker. Di klinik gigi: tunda elektif bila pasien demam atau batuk; staf yang sakit tidak bertugas.'
      ],
      ask: 'Oseltamivir bekerja menghambat apa, dan kapan harus dimulai?',
      draw(G, p) {
        virus(260, 320, 80, '#38BDF8', '#F472B6', { spin: true });
        const b = seg(p, 0.35, 0.55);
        alpha(b, () => { for (let i = 0; i < 16; i += 2) { const a = (i + 1) / 16 * Math.PI * 2; const x = 260 + Math.cos(a) * 112, y = 320 + Math.sin(a) * 112; circle(x, y, 10, rgba(C.ok, 0.6), C.ok, 2); } text('oseltamivir memblok N', 260, 470, { size: 15, weight: 700, align: 'center', color: C.ok }); text('→ virus baru tidak bisa lepas dari sel', 260, 494, { size: 13, align: 'center', color: C.sub }); });
        const L = [['Diagnosis', 'Klinis; tes antigen cepat atau RT-PCR', 0], ['Antivirus', 'Oseltamivir < 48 jam; prioritas rawat inap, berat, risiko tinggi', 0.33], ['Suportif', 'Istirahat, cairan, parasetamol', 0.4], ['Pencegahan', 'Vaksin tahunan, cuci tangan, etika batuk, masker', 0.66], ['Klinik gigi', 'Tunda elektif bila demam/batuk; staf sakit tidak bertugas', 0.72]];
        L.forEach((l, i) => alpha(seg(p, l[2], l[2] + 0.12), () => { panel(500, 140 + i * 72, 720, 62, { fill: i === 4 ? '#2A1A24' : C.panel, stroke: i === 4 ? C.maroon2 : C.border }); text(l[0], 520, 177 + i * 72, { size: 16, weight: 700, color: C.rose }); text(l[1], 660, 177 + i * 72, { size: 14 }); }));
      }
    }
  ],
  quiz: [
    { q: 'Antigenic shift hanya terjadi pada influenza tipe…', o: ['A', 'B', 'C', 'D', 'Semua tipe'], a: 0, ex: ['Shift = tukar segmen gen antarvirus beda spesies; cuma bisa di tipe A yang menginfeksi hewan dan manusia.', 'Tipe B cuma menginfeksi manusia, jadi hanya mengalami drift, tidak shift.', 'Tipe C ringan dan jarang; materi menyebut shift hanya terjadi pada tipe A.', 'Tipe D terutama hewan ternak; shift di materi hanya pada tipe A.', 'Tidak semua tipe; shift khusus influenza A.'] },
    { q: 'Mengapa vaksin influenza diberikan setiap tahun?', o: ['Karena vaksin rusak setelah setahun', 'Karena antigenic drift mengubah H dan N sedikit demi sedikit', 'Karena virus menjadi bakteri', 'Karena dosis pertama selalu gagal', 'Karena hanya untuk anak'], a: 1, ex: ['Alasannya bukan vaksin rusak; drift mengubah H dan N sedikit demi sedikit tiap musim.', 'Drift = mutasi kecil bertahap pada gen H dan N, jadi vaksin diperbarui tiap tahun.', 'Virus tidak bisa jadi bakteri; yang berubah antigen H dan N lewat drift.', 'Bukan karena dosis pertama gagal; antigen virus yang berubah tiap musim.', 'Vaksin tahunan bukan cuma untuk anak; termasuk pencegahan umum di materi.'] },
    { q: 'Inkubasi influenza rata-rata…', o: ['±2 hari (1–4 hari)', '2 minggu', '1 bulan', '6 jam', '5 tahun'], a: 0, ex: ['Inkubasi influenza 1–4 hari, rata-rata ±2 hari.', '2 minggu terlalu lama; inkubasi influenza cuma 1–4 hari.', '1 bulan terlalu lama; inkubasi influenza 1–4 hari.', '6 jam terlalu singkat; paling cepat 1 hari.', '5 tahun jelas tidak; inkubasi influenza dalam hitungan hari (1–4 hari).'] },
    { q: 'Oseltamivir bekerja dengan menghambat…', o: ['Hemaglutinin', 'Neuraminidase', 'Reverse transcriptase', 'DNA girase', 'Dinding sel'], a: 1, ex: ['Hemaglutinin (H) menempel ke reseptor sel; bukan target oseltamivir.', 'Oseltamivir inhibitor neuraminidase: virus baru tidak bisa lepas dari sel; mulai <48 jam.', 'Reverse transcriptase target NRTI/NNRTI pada HIV, bukan oseltamivir.', 'DNA girase bukan target oseltamivir; oseltamivir menghambat neuraminidase virus.', 'Dinding sel tidak dimiliki virus influenza; oseltamivir bekerja pada neuraminidase.'] },
    { q: 'Komplikasi influenza pada anak yang diberi aspirin adalah…', o: ['Sindrom Reye', 'Hemofilia', 'Kandidiasis', 'Sindrom Stevens-Johnson', 'Diabetes'], a: 0, ex: ['Sindrom Reye muncul pada anak dengan influenza yang diberi aspirin.', 'Hemofilia kelainan faktor pembekuan bawaan (VIII/IX), bukan komplikasi influenza.', 'Kandidiasis tidak disebut sebagai komplikasi influenza di materi.', 'SJS tidak disebut sebagai komplikasi influenza; komplikasi pada anak + aspirin adalah sindrom Reye.', 'Diabetes bukan komplikasi influenza di materi.'] },
    { q: 'Tanda oral influenza adalah…', o: ['Ulkus kronis tidak nyeri', 'Eritema palatum lunak, petekie, xerostomia', 'Hiperplasia gingiva', 'Lupus vulgaris', 'Leukoplakia berbulu'], a: 1, ex: ['Ulkus kronis tidak nyeri itu ciri ulkus TB, bukan influenza.', 'Tanda oral influenza: eritema palatum lunak, petekie, xerostomia.', 'Hiperplasia gingiva tidak disebut untuk influenza; itu terkait obat seperti fenitoin.', 'Lupus vulgaris bentuk TB kulit (nodul "jeli apel" di wajah).', 'Leukoplakia berbulu (OHL) terkait HIV dan EBV, bukan influenza.'] }
  ]
});
