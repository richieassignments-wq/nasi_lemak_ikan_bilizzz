const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lin, lerp, clamp, rbc, cellBlob, mouth, rgba, mix, rr } = G;

function node(x, y, label, sub, a, col) {
  alpha(a, () => {
    panel(x - 80, y - 26, 160, 52, { fill: col || C.panel, r: 12 });
    text(label, x, y - 2, { size: 15, weight: 700, align: 'center', color: C.text });
    if (sub) text(sub, x, y + 16, { size: 12, align: 'center', color: C.sub });
  });
}
function card(x, y, w, h, title, body, a, accent) {
  alpha(a, () => {
    panel(x, y, w, h, { fill: C.panel });
    ctx.fillStyle = accent || C.maroon2; rr(x, y, 6, h, 3); ctx.fill();
    text(title, x + 20, y + 30, { size: 17, weight: 700, color: C.rose });
    wrap(body, x + 20, y + 44, w - 36, { size: 14, lh: 19, color: C.text });
  });
}

defineModule({
  code: 'SK7-A', sk: 7, skName: 'Kelainan darah',
  title: 'Anemia: dari sumsum tulang sampai ukuran sel',
  scenes: [
    {
      title: 'Hematopoiesis: semua berawal dari sel punca', dur: 12,
      caps: [
        'Hematopoiesis artinya proses pembentukan sel darah. Semuanya terjadi di sumsum tulang, berawal dari satu jenis sel: sel punca (stem cell).',
        'Sel punca bercabang. Salah satu cabangnya adalah progenitor MEP (megakariosit–eritrosit progenitor), "nenek moyang" bersama eritrosit dan trombosit.',
        'Dari MEP lahir eritrosit (sel darah merah) dan megakariosit. Megakariosit pecah menjadi keping-keping kecil: trombosit.',
        'Ginjal mengirim hormon eritropoietin (EPO). EPO adalah sinyal utama yang menyuruh sumsum membuat lebih banyak eritrosit.'
      ],
      ask: 'Hormon apa yang menjadi sinyal utama pembentukan eritrosit, dan dari mana asalnya?',
      draw(G, p) {
        const y0 = 330;
        // bone marrow background
        alpha(seg(p, 0, 0.08), () => { panel(60, 140, 760, 380, { fill: 'rgba(127,29,29,0.12)', stroke: rgba(C.maroon2, 0.4), shadow: false }); text('Sumsum tulang', 80, 168, { size: 14, weight: 700, color: C.rose }); });
        const a1 = seg(p, 0.02, 0.15);
        alpha(a1, () => { cellBlob(150, y0, 34 * a1, '#64748B', '#334155', { phase: performance.now() / 700 }); text('Sel punca', 150, y0 + 60, { size: 15, weight: 700, align: 'center' }); });
        ui.tip(150, y0 - 46, 'Sel punca hematopoietik: sel induk yang bisa memperbanyak diri dan berdiferensiasi menjadi semua jenis sel darah.');
        const a2 = seg(p, 0.25, 0.4);
        arrow(190, y0 - 10, 300, y0 - 110, { p: a2, color: C.sub });
        arrow(190, y0 + 10, 300, y0 + 110, { p: a2, color: C.sub });
        node(380, y0 - 120, 'Progenitor MEP', 'megakariosit–eritrosit', a2, '#2A1A24');
        node(380, y0 + 120, 'Jalur lain', 'leukosit (sel darah putih)', a2 * 0.8);
        ui.tip(470, y0 - 140, 'MEP = progenitor megakariosit–eritrosit. Satu "induk" yang menurunkan eritrosit dan trombosit.');
        const a3 = seg(p, 0.5, 0.68);
        arrow(460, y0 - 130, 560, y0 - 190, { p: a3, color: C.maroon2 });
        arrow(460, y0 - 110, 560, y0 - 60, { p: a3, color: C.maroon2 });
        alpha(a3, () => {
          for (let i = 0; i < 4; i++) rbc(600 + i * 34, y0 - 190 + Math.sin(performance.now() / 500 + i) * 3, 14);
          text('Eritrosit', 650, y0 - 158, { size: 14, weight: 700, align: 'center' });
          cellBlob(600, y0 - 60, 26, '#6B4A6E', '#4C1D3D', { nr: 0.5, wob: 0.12 });
          text('Megakariosit', 600, y0 - 20, { size: 13, align: 'center', color: C.sub });
          arrow(632, y0 - 60, 690, y0 - 60, { color: C.sub });
          for (let i = 0; i < 6; i++) circle(712 + (i % 3) * 16, y0 - 70 + Math.floor(i / 3) * 18, 5, '#C4B5FD');
          text('Trombosit', 728, y0 - 20, { size: 13, weight: 700, align: 'center' });
        });
        const a4 = seg(p, 0.75, 0.9);
        alpha(a4, () => {
          panel(900, 200, 300, 120, { fill: C.panel });
          ellipse(950, 260, 24, 36, 0.3, '#9F3A45');
          text('Ginjal', 950, 312, { size: 13, align: 'center', color: C.sub });
          text('EPO', 1060, 250, { size: 28, weight: 800, color: C.rose });
          text('eritropoietin', 1060, 274, { size: 13, color: C.sub });
          arrow(900, 270, 700, y0 - 210, { p: a4, color: C.rose, dash: [6, 6] });
        });
        ui.tip(1176, 224, 'EPO (eritropoietin): hormon dari ginjal, sitokin utama pembentuk sel darah merah. Ini sebabnya penyakit ginjal kronis bisa bikin anemia (nanti di SK 9).');
      }
    },
    {
      title: 'Umur eritrosit sekitar 120 hari', dur: 10,
      caps: [
        'Eritrosit tidak hidup selamanya. Begitu keluar dari sumsum, ia beredar di pembuluh darah membawa oksigen.',
        'Sekitar 120 hari kemudian eritrosit sudah tua dan kaku.',
        'Eritrosit tua disingkirkan di limpa dan sistem fagosit mononuklear (sel-sel "pemakan" seperti makrofag).'
      ],
      ask: 'Berapa umur rata-rata eritrosit dan di mana eritrosit tua disingkirkan?',
      draw(G, p) {
        const x0 = 120, x1 = 960, y = 330;
        line(x0, y, x1, y, C.border, 4);
        for (let d = 0; d <= 120; d += 30) { const x = lerp(x0, x1, d / 120); line(x, y - 10, x, y + 10, C.sub, 2); text(d + ' hari', x, y + 34, { size: 14, align: 'center', color: C.sub }); }
        const k = seg(p, 0.05, 0.75); const cx = lerp(x0, x1, k);
        rbc(cx, y - 50, 26, { color: mix('#C2414B', '#6B4A4E', k) });
        text(k < 0.95 ? 'beredar membawa O₂' : 'tua, kaku', cx, y - 92, { size: 14, align: 'center', color: C.rose });
        alpha(seg(p, 0.7, 0.85), () => {
          ellipse(1090, y - 20, 70, 44, -0.3, '#5B2333', C.maroon2, 2);
          text('Limpa', 1090, y - 16, { size: 16, weight: 700, align: 'center' });
          text('+ sistem fagosit mononuklear', 1090, y + 50, { size: 13, align: 'center', color: C.sub });
        });
        const k2 = seg(p, 0.82, 0.98);
        if (k2 > 0) { alpha(1 - k2 * 0.9, () => rbc(lerp(x1, 1080, k2), y - 50 + 30 * k2, 26 * (1 - k2 * 0.5), { color: '#6B4A4E' })); }
        ui.tip(1150, y - 60, 'Limpa menyaring darah dan menghancurkan eritrosit tua. Pada anemia hemolitik, penghancuran ini terjadi terlalu dini.');
      }
    },
    {
      title: 'Anemia: Hb turun, oksigen kurang', dur: 10,
      caps: [
        'Anemia artinya kadar hemoglobin (Hb, protein pengangkut oksigen di eritrosit) di bawah normal. Akibatnya jaringan kekurangan oksigen.',
        'Tubuh kompensasi: jantung berdebar (palpitasi), napas lebih cepat. Pasien merasa lelah, lemas, pusing.',
        'Gejala umum anemia: lelah, lemas, pusing, palpitasi, sesak napas, kesemutan jari, nyeri tulang.'
      ],
      ask: 'Sebutkan tiga gejala umum anemia.',
      draw(G, p) {
        function tube(x, lvl, lab, col) {
          panel(x - 40, 150, 80, 300, { fill: '#0F172A', r: 30 });
          const h = 270 * lvl; rr(x - 32, 440 - h, 64, h, 24); ctx.fillStyle = col; ctx.fill();
          text(lab, x, 480, { size: 15, weight: 700, align: 'center' });
          for (let i = 0; i < Math.round(lvl * 14); i++) rbc(x - 16 + (i % 2) * 32, 420 - Math.floor(i / 2) * 36, 11, { alpha: 0.8 });
        }
        const a = seg(p, 0, 0.2), b = seg(p, 0.1, 0.35);
        alpha(a, () => tube(200, 0.9, 'Hb normal', '#7F1D1D'));
        alpha(b, () => tube(360, 0.9 - 0.45 * b, 'Hb rendah', '#4C1D24'));
        const syms = ['Lelah', 'Lemas', 'Pusing', 'Palpitasi', 'Sesak napas', 'Kesemutan jari', 'Nyeri tulang'];
        syms.forEach((s, i) => {
          const ai = seg(p, 0.35 + i * 0.07, 0.45 + i * 0.07);
          alpha(ai, () => { const col = i % 2 ? 640 : 900; const row = Math.floor(i / 2);
            panel(col + (1 - ai) * 30, 160 + row * 80, 220, 58, { fill: C.panel });
            circle(col + 30, 189 + row * 80, 8, C.maroon2);
            text(s, col + 50, 195 + row * 80, { size: 17, weight: 600 }); });
        });
        ui.tip(360, 140, 'Hemoglobin (Hb): protein berisi besi di dalam eritrosit yang mengikat oksigen.');
      }
    },
    {
      title: 'Cara cepat membedakan anemia: ukuran sel (MCV)', dur: 13,
      caps: [
        'MCV (mean corpuscular volume) = rata-rata ukuran eritrosit, satuannya fL (femtoliter). Langkah pertama pada anemia: lihat MCV.',
        'Mikrositik (< 80 fL): sel kecil. Penyebab: defisiensi besi, thalassemia, penyakit kronis.',
        'Normositik (80–100 fL): ukuran normal tapi jumlah kurang. Penyebab: perdarahan akut, aplastik, hemolitik, CKD.',
        'Makrositik (> 100 fL): sel besar. Penyebab: defisiensi vitamin B12 dan folat, MDS, alkohol. Setelah tahu kelompoknya, baru cari penyebab spesifik.'
      ],
      ask: 'Defisiensi besi termasuk anemia kelompok MCV apa, dan berapa batas angkanya?',
      draw(G, p) {
        const cols = [
          { x: 250, r: 26, lab: 'Mikrositik', mcv: '< 80 fL', cause: 'Defisiensi besi, thalassemia, penyakit kronis', oral: 'Mukosa pucat, glositis atrofik, angular cheilitis' },
          { x: 640, r: 38, lab: 'Normositik', mcv: '80–100 fL', cause: 'Perdarahan akut, aplastik, hemolitik, CKD', oral: 'Pucat, petekie, ulser (aplastik)' },
          { x: 1030, r: 52, lab: 'Makrositik', mcv: '> 100 fL', cause: 'Defisiensi B12 dan folat, MDS, alkohol', oral: 'Lidah merah licin, nyeri terbakar, ulser' }
        ];
        cols.forEach((c, i) => {
          const a = seg(p, 0.2 + i * 0.25, 0.35 + i * 0.25);
          alpha(Math.max(a, 0.15), () => {
            panel(c.x - 180, 140, 360, 390, { fill: a > 0.5 ? C.panel : 'rgba(30,41,59,0.5)' });
            rbc(c.x, 230, c.r * (0.6 + 0.4 * a));
            text(c.lab, c.x, 320, { size: 22, weight: 700, align: 'center', color: C.rose });
            text('MCV ' + c.mcv, c.x, 348, { size: 17, weight: 600, align: 'center' });
            text('Penyebab utama', c.x - 160, 384, { size: 12, weight: 700, color: C.sub });
            wrap(c.cause, c.x - 160, 392, 320, { size: 15, lh: 20 });
            text('Tanda di mulut', c.x - 160, 452, { size: 12, weight: 700, color: C.sub });
            wrap(c.oral, c.x - 160, 460, 320, { size: 15, lh: 20 });
          });
        });
        ui.tip(640, 180, 'MCV: volume rata-rata satu eritrosit. Normal 80–100 fL.');
      }
    },
    {
      title: 'Coba sendiri: geser MCV', dur: 4, interactive: true,
      caps: 'Geser slider MCV. Perhatikan ukuran eritrosit, kelompok anemianya, dan tanda di mulut yang perlu dicari. Ingat: MCV hanya menentukan kelompok, penyebab pastinya tetap dicari (besi, B12/folat, hemolisis, sumsum tulang).',
      draw(G) {
        const v = ui.slider('mcv', 120, 160, 1040, 60, 120, 88, { step: 1, label: 'MCV (fL)', fmt: v => v + ' fL', bands: [[60, 80, C.warn], [80, 100, C.ok], [100, 120, C.bad]] });
        text('< 80 mikrositik', 120, 222, { size: 13, color: C.sub }); text('80–100 normositik', 640, 222, { size: 13, color: C.sub, align: 'center' }); text('> 100 makrositik', 1160, 222, { size: 13, color: C.sub, align: 'right' });
        const grp = v < 80 ? 0 : v <= 100 ? 1 : 2;
        const info = [
          ['Mikrositik', 'Defisiensi besi, thalassemia, penyakit kronis', 'Mukosa pucat, glositis atrofik, angular cheilitis', C.warn],
          ['Normositik', 'Perdarahan akut, aplastik, hemolitik, CKD', 'Pucat, petekie, ulser (aplastik)', C.ok],
          ['Makrositik', 'Defisiensi B12 dan folat, MDS, alkohol', 'Lidah merah licin, nyeri terbakar, ulser', C.bad]][grp];
        const r = 14 + (v - 60) * 0.75;
        const bob = Math.sin(performance.now() / 600) * 4;
        panel(120, 250, 300, 280, { fill: C.panel, stroke: info[3] });
        circle(270, 380, 14 + 28 * 0.75, null, rgba(C.text, 0.25), 1);
        rbc(270, 380 + bob, r);
        text('lingkaran tipis = ukuran normal', 270, 515, { size: 12, color: C.dim, align: 'center' });
        panel(450, 250, 710, 280, { fill: C.panel, stroke: info[3] });
        text(info[0], 480, 296, { size: 30, weight: 700, color: info[3] });
        text('Penyebab utama', 480, 340, { size: 13, weight: 700, color: C.sub });
        wrap(info[1], 480, 350, 650, { size: 18, lh: 24 });
        text('Tanda yang dicari di mulut', 480, 420, { size: 13, weight: 700, color: C.sub });
        wrap(info[2], 480, 430, 650, { size: 18, lh: 24 });
        text('Langkah berikut: cari penyebab spesifik (ferritin, besi, B12, folat).', 480, 506, { size: 14, color: C.rose });
      }
    },
    {
      title: 'Jenis-jenis anemia yang khusus', dur: 16,
      caps: [
        'Thalassemia: kelainan genetik rantai globin. Sumsum bekerja ekstra keras sampai tulang wajah melebar: chipmunk facies, maksila protrusi, akar pendek runcing, lamina dura tipis.',
        'Sickle cell: asam glutamat diganti valin di posisi 6 rantai β-globin. Saat oksigen rendah, HbS berpolimer, sel jadi sabit, menyumbat pembuluh (vaso-oklusi), lalu jaringan iskemia.',
        'G6PD: kekurangan enzim (X-linked, lebih sering laki-laki). Pencetus oksidatif memicu hemolisis. Dokter gigi hindari metilen biru, sulfonamid, aspirin, kloramfenikol, prilokain.',
        'Anemia aplastik: sumsum gagal membuat SEMUA sel (pansitopenia), jadi anemia + infeksi + perdarahan (petekie, gusi berdarah spontan).'
      ],
      ask: 'Asam amino apa yang diganti pada sickle cell, dan obat apa saja yang dihindari dokter gigi pada G6PD?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const tabs = ['Thalassemia', 'Sickle cell', 'G6PD', 'Aplastik'];
        tabs.forEach((tb, i) => pill(tb, 60 + i * 160, 140, { fill: i === k ? C.maroon : C.panel, stroke: C.border, size: 14 }));
        const lp = (p * 4) % 1;
        if (k === 0) {
          // face silhouettes: normal vs chipmunk
          [[330, 0], [700, 1]].forEach(([x, ch]) => {
            const e = ch ? seg(lp, 0.1, 0.6) : 0;
            ellipse(x, 340, 110 + e * 18, 140, 0, '#3B4A5E');
            ellipse(x - 70 - e * 10, 360, 30 + e * 22, 26 + e * 14, 0, '#46586E');
            ellipse(x + 70 + e * 10, 360, 30 + e * 22, 26 + e * 14, 0, '#46586E');
            ctx.beginPath(); ctx.ellipse(x, 400 - e * 4, 50, 18 + e * 8, 0, 0, Math.PI); ctx.fillStyle = '#7A2E3A'; ctx.fill();
            text(ch ? 'Chipmunk facies' : 'Normal', x, 520, { size: 16, weight: 700, align: 'center', color: ch ? C.rose : C.sub });
          });
          ui.tip(780, 360, 'Maksila melebar karena ruang sumsum tulang membesar (sumsum bekerja ekstra untuk membuat sel darah).');
          card(880, 190, 340, 300, 'Oral & kraniofasial', 'Chipmunk facies, maksila protrusi, palatum tinggi, skeletal kelas II, akar pendek runcing, taurodontisme, lamina dura tipis, risiko karies naik.', 1);
        } else if (k === 1) {
          const steps = ['Mutasi β-globin', 'HbS polimerisasi', 'Sel sabit', 'Vaso-oklusi', 'Iskemia'];
          steps.forEach((s, i) => { const a = seg(lp, i * 0.15, i * 0.15 + 0.15); alpha(Math.max(0.15, a), () => { panel(60 + i * 236, 190, 200, 70, { fill: a > 0.5 ? '#2A1A24' : C.panel }); text(s, 160 + i * 236, 232, { size: 16, weight: 700, align: 'center' }); }); if (i < 4) arrow(262 + i * 236, 225, 294 + i * 236, 225, { p: a, color: C.maroon2 }); });
          text('Glutamat → valin di posisi 6', 160, 282, { size: 13, align: 'center', color: C.sub });
          text('saat deoksigenasi / pH turun', 396, 282, { size: 13, align: 'center', color: C.sub });
          // vessel with sickle cells
          ctx.fillStyle = '#2B1218'; rr(100, 330, 1080, 120, 60); ctx.fill();
          const now = performance.now() / 1000;
          for (let i = 0; i < 14; i++) { const x = 140 + ((i * 90 + now * 60 * (1 - seg(lp, 0.6, 0.9))) % 1000); const sick = i % 3 !== 0 && lp > 0.3; rbc(Math.min(x, 1120), 390 + Math.sin(i) * 20, 18, { sickle: sick, color: '#C2414B' }); }
          text('Sel sabit kaku menyumbat pembuluh kecil → nyeri, nekrosis organ', 640, 490, { size: 15, align: 'center', color: C.rose });
        } else if (k === 2) {
          rbc(260, 300, 50); const h = seg(lp, 0.3, 0.6);
          alpha(seg(lp, 0.1, 0.3), () => { arrow(450, 300, 330, 300, { color: C.warn, lw: 3 }); text('Pencetus oksidatif', 470, 290, { size: 16, weight: 700, color: C.warn }); text('kacang fava, infeksi, dapson, metilen biru, primakuin, nitrofurantoin', 470, 314, { size: 13, color: C.sub }); });
          if (h > 0) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; circle(260 + Math.cos(a) * 60 * h, 300 + Math.sin(a) * 60 * h, 6 * (1 - h * 0.5), '#C2414B'); }
          card(120, 400, 1040, 110, 'Dokter gigi pada pasien G6PD', 'Hindari metilen biru; waspadai dapson dan nitrofurantoin; hindari sulfonamid, aspirin, kloramfenikol, prilokain. Genetik X-linked (gen G6PD di Xq28), lebih sering pada laki-laki.', seg(lp, 0.5, 0.7));
        } else {
          const cells = [['Eritrosit', '#C2414B', 'anemia: pucat, lemah'], ['Leukosit', '#94A3B8', 'infeksi'], ['Trombosit', '#C4B5FD', 'petekie, gusi berdarah']];
          cells.forEach((c, i) => {
            const x = 260 + i * 380; const n = Math.round(12 * (1 - seg(lp, 0.2, 0.6) * 0.8));
            panel(x - 150, 180, 300, 200, { fill: C.panel });
            for (let j = 0; j < n; j++) circle(x - 110 + (j % 6) * 44, 230 + Math.floor(j / 6) * 50, 12, c[1]);
            text(c[0] + ' turun', x, 410, { size: 18, weight: 700, align: 'center' });
            text('→ ' + c[2], x, 436, { size: 15, align: 'center', color: C.rose });
          });
          text('Pansitopenia = semua jenis sel darah berkurang', 640, 490, { size: 17, weight: 600, align: 'center', color: C.text });
        }
      }
    },
    {
      title: 'Tanda anemia di rongga mulut', dur: 12,
      caps: [
        'Angular cheilitis (sudut mulut pecah-pecah) adalah tanda oral anemia tersering, sekitar 58%.',
        'Glositis (lidah radang, papila hilang sehingga licin) sekitar 42%. Pada defisiensi B12/folat lidah merah menyala dan terasa terbakar.',
        'Mukosa pucat sekitar 33%, kandidiasis sekitar 25%.',
        'Sariawan berulang dan burning mouth (rasa terbakar) sekitar 8%.'
      ],
      ask: 'Apa tanda oral anemia yang paling sering ditemukan?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const pale = k >= 2 ? 1 : 0;
        const P = mouth(380, 340, 1.05, { tongue: k === 1 ? '#E0505F' : '#C9636E', mucosa: pale ? '#9C6A72' : '#7A2E3A', gingiva: pale ? '#D8A8AE' : '#D07C84' });
        const t = performance.now() / 300;
        const ring = (pt, on) => { if (on) circle(pt[0], pt[1], 26 + Math.sin(t) * 3, null, C.rose, 3); };
        ring(P.corner, k === 0); ring(P.cornerR, k === 0); ring(P.tongue, k === 1); ring(P.buccal, k === 2); ring(P.palate, k === 3);
        if (k === 2) for (let i = 0; i < 6; i++) circle(P.tongue[0] - 60 + i * 20, P.tongue[1] - 10 + (i % 2) * 14, 5, '#F5F5F4');
        if (k === 0) { line(P.corner[0] - 4, P.corner[1] - 6, P.corner[0] + 10, P.corner[1] + 2, '#3B0F17', 3); line(P.cornerR[0] + 4, P.cornerR[1] - 6, P.cornerR[0] - 10, P.cornerR[1] + 2, '#3B0F17', 3); }
        const bars = [['Angular cheilitis', 58], ['Glositis', 42], ['Mukosa pucat', 33], ['Kandidiasis', 25], ['Sariawan berulang / burning mouth', 8]];
        text('Frekuensi tanda oral anemia', 720, 160, { size: 15, weight: 700, color: C.sub });
        bars.forEach((b, i) => {
          const on = [0, 1, 2, 2, 3][i] <= k;
          const y = 190 + i * 64; const w = 440 * b[1] / 60 * seg(p, i * 0.12, i * 0.12 + 0.2);
          text(b[0], 720, y + 12, { size: 15, weight: 600, color: on ? C.text : C.dim });
          rr(720, y + 22, 440, 14, 7); ctx.fillStyle = C.panel; ctx.fill();
          rr(720, y + 22, w, 14, 7); ctx.fillStyle = on ? C.maroon2 : C.border; ctx.fill();
          text(b[1] + '%', 720 + w + 8, y + 34, { size: 14, weight: 700, color: on ? C.rose : C.dim });
        });
        ui.tip(P.corner[0], P.corner[1] - 40, 'Angular cheilitis: fisura/retakan meradang di sudut mulut.');
        ui.tip(P.tongue[0] + 40, P.tongue[1] - 30, 'Glositis atrofik: papila lidah hilang sehingga lidah tampak licin dan merah.');
      }
    },
    {
      title: 'Hubungannya ke praktik dokter gigi', dur: 10,
      caps: [
        'Hb < 11 g/dL atau SpO₂ < 91%: tunda perawatan rutin. Jaringan pasien sedang kekurangan oksigen.',
        'Hb < 10 g/dL: hanya perawatan paliatif (meredakan keluhan).',
        'Defisiensi B12: hindari N₂O (nitrous oxide), karena N₂O mengganggu kerja vitamin B12. Anemia aplastik: konsul medis karena risiko perdarahan dan infeksi.'
      ],
      ask: 'Pada Hb berapa perawatan rutin ditunda, dan pada Hb berapa hanya paliatif?',
      draw(G, p) {
        const items = [
          ['Hb < 11 g/dL atau SpO₂ < 91%', 'Tunda perawatan rutin', C.warn],
          ['Hb < 10 g/dL', 'Hanya paliatif', C.bad],
          ['Defisiensi B12', 'Hindari N₂O', C.warn],
          ['Anemia aplastik', 'Konsul medis: risiko perdarahan & infeksi', C.bad]
        ];
        items.forEach((it, i) => {
          const a = seg(p, i * 0.2, i * 0.2 + 0.2);
          alpha(a, () => {
            const x = 80 + (i % 2) * 570, y = 150 + Math.floor(i / 2) * 190;
            panel(x + (1 - a) * 30, y, 540, 160, { fill: C.panel });
            circle(x + 44, y + 50, 16, it[2]);
            text(it[0], x + 76, y + 58, { size: 20, weight: 700 });
            text('→ ' + it[1], x + 76, y + 104, { size: 19, color: C.rose, weight: 600 });
          });
        });
      }
    }
  ],
  quiz: [
    { q: 'Hormon apa yang menjadi sinyal utama pembentukan eritrosit?', o: ['Trombopoietin dari hati', 'Eritropoietin (EPO) dari ginjal', 'Insulin dari pankreas', 'Kortisol dari adrenal', 'Tiroksin dari tiroid'], a: 1, ex: ['Trombopoietin mengatur trombosit, bukan eritrosit.', 'EPO dari ginjal adalah sitokin utama eritrosit; itu sebabnya CKD sering disertai anemia.', 'Insulin mengatur glukosa, bukan produksi sel darah.', 'Kortisol hormon stres, bukan sinyal utama eritropoiesis.', 'Tiroksin mengatur metabolisme, bukan sinyal utama eritrosit.'] },
    { q: 'Umur rata-rata eritrosit dan tempat eritrosit tua disingkirkan adalah…', o: ['7 hari, di hati', '30 hari, di ginjal', '±120 hari, di limpa dan sistem fagosit mononuklear', '1 tahun, di sumsum tulang', '±120 hari, di paru'], a: 2, ex: ['7 hari lebih mirip umur trombosit (±1 minggu).', 'Ginjal membuat EPO, bukan tempat utama penghancuran eritrosit.', 'Eritrosit hidup ±120 hari lalu disingkirkan di limpa dan sistem fagosit mononuklear.', 'Umurnya jauh lebih pendek dan sumsum adalah tempat pembuatan.', 'Umurnya benar tapi paru bukan tempat penghancuran.'] },
    { q: 'Anemia defisiensi besi termasuk kelompok MCV apa?', o: ['Makrositik (> 100 fL)', 'Normositik (80–100 fL)', 'Mikrositik (< 80 fL)', 'Tidak bisa dikelompokkan dengan MCV', 'Normositik hiperkromik'], a: 2, ex: ['Makrositik khas defisiensi B12/folat, MDS, alkohol.', 'Normositik khas perdarahan akut, aplastik, hemolitik, CKD.', 'Defisiensi besi, thalassemia, penyakit kronis = mikrositik < 80 fL.', 'Justru MCV adalah langkah pertama mengelompokkan anemia.', 'Istilah ini tidak dipakai di materi dan bukan kelompok defisiensi besi.'] },
    { q: 'Tanda oral anemia yang paling sering ditemukan adalah…', o: ['Kandidiasis', 'Burning mouth', 'Mukosa pucat', 'Angular cheilitis', 'Glositis'], a: 3, ex: ['Kandidiasis sekitar 25%.', 'Burning mouth/sariawan berulang sekitar 8%.', 'Mukosa pucat sekitar 33%.', 'Angular cheilitis tersering, sekitar 58%.', 'Glositis kedua tersering, sekitar 42%.'] },
    { q: 'Pada sickle cell disease, mutasi β-globin mengganti…', o: ['Valin menjadi glutamat di posisi 6', 'Asam glutamat menjadi valin di posisi 6', 'Lisin menjadi glutamat di posisi 26', 'Glisin menjadi alanin', 'Tidak ada asam amino yang berubah'], a: 1, ex: ['Arahnya terbalik.', 'Glutamat diganti valin di posisi 6, menghasilkan HbS yang berpolimer saat deoksigenasi.', 'Bukan mutasi sickle cell.', 'Bukan mutasi sickle cell.', 'Sickle cell justru disebabkan satu perubahan asam amino.'] },
    { q: 'Obat yang harus dihindari dokter gigi pada pasien defisiensi G6PD adalah…', o: ['Parasetamol dan amoksisilin', 'Lidokain dan artikain', 'Metilen biru, sulfonamid, aspirin, kloramfenikol, prilokain', 'Klorheksidin dan fluoride', 'Nistatin'], a: 2, ex: ['Tidak disebut sebagai pencetus hemolisis G6PD di materi.', 'Prilokain yang dihindari, bukan lidokain/artikain.', 'Obat-obat ini adalah pencetus oksidatif yang bisa memicu hemolisis.', 'Bukan pencetus oksidatif.', 'Antijamur topikal ini bukan pencetus.'] },
    { q: 'Pasien anemia dengan Hb 9,5 g/dL datang untuk scaling rutin. Sikap yang tepat?', o: ['Lanjutkan scaling seperti biasa', 'Tunda rutin; hanya perawatan paliatif', 'Berikan N₂O agar pasien tenang', 'Scaling boleh asal pakai anestesi', 'Rujuk ke Sp.BM untuk bedah'], a: 1, ex: ['Hb < 11 saja sudah alasan menunda rutin.', 'Hb < 10 g/dL: hanya paliatif.', 'N₂O justru dihindari pada defisiensi B12 dan tidak menyelesaikan masalah Hb.', 'Anestesi tidak mengubah risiko akibat Hb rendah.', 'Tidak ada indikasi bedah.'] }
  ]
});
